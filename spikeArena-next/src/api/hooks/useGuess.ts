import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { todayBrt } from "@/lib/daily";
import { FALLBACK_VALOGRID_POOL } from "@/api/hooks/useArena";
import type {
  GuessAttribute,
  GuessAttributeKey,
  GuessCandidate,
  GuessDailyResponse,
  GuessFreeDifficulty,
  GuessResultResponse,
  ValoGridPlayer,
} from "@/types/arena";

export type GuessGameId = "player" | "org";

export interface ResilientGuessDaily extends GuessDailyResponse {
  isFallback?: boolean;
}

// ── Offline player game ────────────────────────────────────────────────────
// Guess Org has no offline mode: the local catalog lacks org countries and titles.

const OFFLINE_MAX_TRIES = 6;
const OFFLINE_PREFIX = "offline-player-";
const OFFLINE_FREE_PREFIX = "offline-player-free-";

function buildOfflineFreeChallenge(
  excludeChallengeId?: string,
  cachedCandidates?: GuessCandidate[]
): ResilientGuessDaily {
  const pool = FALLBACK_VALOGRID_POOL.players;
  let idx = Math.floor(Math.random() * pool.length);
  if (excludeChallengeId?.startsWith(OFFLINE_FREE_PREFIX) && pool.length > 1) {
    const prevIdx = Number(excludeChallengeId.slice(OFFLINE_FREE_PREFIX.length).split("-")[0]);
    if (idx === prevIdx) idx = (idx + 1) % pool.length;
  }
  const token = Math.random().toString(16).slice(2, 10);
  return {
    challengeId: `${OFFLINE_FREE_PREFIX}${idx}-${token}`,
    date: new Date().toISOString().slice(0, 10),
    maxTries: OFFLINE_MAX_TRIES,
    isFallback: true,
    candidates:
      cachedCandidates && cachedCandidates.length > 0
        ? cachedCandidates
        : pool.map((p, i) => ({
            id: i + 1,
            name: p.handle,
            detail: p.realName,
          })),
  };
}

function getDailySeedIndex(length: number, dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

function buildOfflineChallenge(): ResilientGuessDaily {
  const today = todayBrt();
  return {
    challengeId: `${OFFLINE_PREFIX}${today}`,
    date: today,
    maxTries: OFFLINE_MAX_TRIES,
    isFallback: true,
    candidates: FALLBACK_VALOGRID_POOL.players.map((p, idx) => ({
      id: idx + 1,
      name: p.handle,
      detail: p.realName,
      imageUrl: p.photoUrl,
    })),
  };
}

function offlineTeamTag(player: ValoGridPlayer): string {
  const orgId = player.orgs[0];
  return FALLBACK_VALOGRID_POOL.orgs.find((o) => o.id === orgId)?.shortName ?? orgId;
}

/** Same comparison the API does, over the local catalog (which has no regional title counts). */
function evaluateOfflineGuess(
  guessId: number,
  attempt: number,
  challengeId: string
): GuessResultResponse {
  const pool = FALLBACK_VALOGRID_POOL.players;
  let targetIdx: number;
  if (challengeId.startsWith(OFFLINE_FREE_PREFIX)) {
    const parsed = Number(challengeId.slice(OFFLINE_FREE_PREFIX.length).split("-")[0]);
    targetIdx =
      Number.isInteger(parsed) && parsed >= 0 && parsed < pool.length ? parsed : 0;
  } else {
    // The daily challenge id carries its own date, so archive days stay deterministic.
    targetIdx = getDailySeedIndex(pool.length, challengeId.slice(OFFLINE_PREFIX.length));
  }
  const target = pool[targetIdx];
  const guess = pool[guessId - 1];
  const correct = guessId === targetIdx + 1;

  const exact = (key: GuessAttributeKey, value: string, answer: string): GuessAttribute => ({
    key,
    value,
    status: value === answer ? "match" : "miss",
  });
  const count = (key: GuessAttributeKey, value: number, answer: number): GuessAttribute => ({
    key,
    value,
    status: value === answer ? "match" : answer > value ? "higher" : "lower",
  });
  const champions = (p: ValoGridPlayer) => p.championsYears.length;
  const masters = (p: ValoGridPlayer) => Math.max(0, p.intlTitlesCount - champions(p));

  const pointsByAttempt: Record<number, number> = { 1: 100, 2: 100, 3: 75, 4: 75, 5: 50, 6: 50 };

  return {
    correct,
    pointsAwarded: correct ? (pointsByAttempt[attempt] ?? 0) : 0,
    guess: {
      id: guessId,
      name: guess.handle,
      detail: guess.realName,
      tag: offlineTeamTag(guess),
      attributes: [
        exact("region", guess.regions[0], target.regions[0]),
        exact("country", guess.nationality, target.nationality),
        exact("team", offlineTeamTag(guess), offlineTeamTag(target)),
        exact("role", guess.roles[0], target.roles[0]),
        count("masters", masters(guess), masters(target)),
        count("champions", champions(guess), champions(target)),
      ],
    },
    revealedAnswer:
      correct || attempt >= OFFLINE_MAX_TRIES
        ? {
            id: targetIdx + 1,
            name: target.handle,
            detail: target.realName,
            imageUrl: target.photoUrl ?? null,
          }
        : null,
  };
}

// ── Hooks ──────────────────────────────────────────────────────────────────

/** `date` picks a past challenge from the archive; null means today's. */
export function guessDailyQuery(game: GuessGameId, date: string | null = null) {
  return queryOptions<ResilientGuessDaily>({
    queryKey: ["arena", `guess-${game}`, "daily", date ?? "today"],
    queryFn: async () => {
      try {
        const res = await api.get<GuessDailyResponse>(`/api/v1/arena/guess-${game}/daily`, {
          params: date ? { date } : undefined,
        });
        // `maxTries` is missing on an API that predates attribute comparison, and one that
        // predates the archive ignores `date` and answers with today's challenge.
        if (res.data?.challengeId && res.data.maxTries && (!date || res.data.date === date)) {
          return res.data;
        }
        throw new Error("Unsupported daily challenge response");
      } catch (error) {
        // There is no offline archive: it would not be the challenge of that day.
        if (game === "player" && !date) return buildOfflineChallenge();
        throw error;
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
    // A background refetch could swap the challenge in the middle of a game.
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useGuessDaily(game: GuessGameId, date: string | null = null) {
  return useQuery(guessDailyQuery(game, date));
}

export async function fetchGuessFree(
  game: GuessGameId,
  difficulty: GuessFreeDifficulty,
  options?: { excludeChallengeId?: string; cachedCandidates?: GuessCandidate[] }
): Promise<ResilientGuessDaily> {
  const cached = options?.cachedCandidates;
  try {
    const res = await api.get<GuessDailyResponse>(`/api/v1/arena/guess-${game}/free`, {
      params: {
        difficulty,
        includeCandidates: !(cached && cached.length > 0),
        ...(options?.excludeChallengeId ? { excludeChallengeId: options.excludeChallengeId } : {}),
      },
    });
    if (res.data?.challengeId && res.data.maxTries) {
      return {
        ...res.data,
        candidates:
          res.data.candidates.length > 0 ? res.data.candidates : (cached ?? []),
      };
    }
    throw new Error("Unsupported free challenge response");
  } catch (error) {
    if (game === "player") {
      return buildOfflineFreeChallenge(options?.excludeChallengeId, cached);
    }
    throw error;
  }
}

export async function fetchGuessPlayerFree(
  difficulty: GuessFreeDifficulty,
  options?: { excludeChallengeId?: string; cachedCandidates?: GuessCandidate[] }
): Promise<ResilientGuessDaily> {
  return fetchGuessFree("player", difficulty, options);
}

export function useSubmitGuess(game: GuessGameId) {
  return useMutation({
    mutationFn: async (payload: { challengeId: string; guessId: number; attempt: number }) => {
      if (payload.challengeId.startsWith(OFFLINE_PREFIX)) {
        return evaluateOfflineGuess(payload.guessId, payload.attempt, payload.challengeId);
      }
      const res = await api.post<GuessResultResponse>(`/api/v1/arena/guess-${game}/guess`, payload);
      return res.data;
    },
  });
}
