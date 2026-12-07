import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { todayBrt } from "@/lib/daily";
import { FALLBACK_VALOGRID_POOL } from "@/api/hooks/useArena";
import type {
  GuessAttribute,
  GuessAttributeKey,
  GuessDailyResponse,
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
  date: string
): GuessResultResponse {
  const pool = FALLBACK_VALOGRID_POOL.players;
  const targetIdx = getDailySeedIndex(pool.length, date);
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

  return {
    correct,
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

export function useSubmitGuess(game: GuessGameId) {
  return useMutation({
    mutationFn: async (payload: { challengeId: string; guessId: number; attempt: number }) => {
      if (payload.challengeId.startsWith(OFFLINE_PREFIX)) {
        const date = payload.challengeId.slice(OFFLINE_PREFIX.length);
        return evaluateOfflineGuess(payload.guessId, payload.attempt, date);
      }
      const res = await api.post<GuessResultResponse>(`/api/v1/arena/guess-${game}/guess`, payload);
      return res.data;
    },
  });
}
