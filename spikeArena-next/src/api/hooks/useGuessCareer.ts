import { queryOptions, useMutation, useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { todayBrt } from "@/lib/daily";
import { FALLBACK_VALOGRID_POOL } from "@/api/hooks/useArena";
import type {
  GuessCandidate,
  GuessCareerDailyResponse,
  GuessCareerOrg,
  GuessCareerResultResponse,
  GuessFreeDifficulty,
  ValoGridPlayer,
} from "@/types/arena";

export interface ResilientGuessCareerDaily extends GuessCareerDailyResponse {
  isFallback?: boolean;
}

const OFFLINE_MAX_TRIES = 4;
const OFFLINE_PREFIX = "offline-career-";
const OFFLINE_FREE_PREFIX = "offline-career-free-";
const POINTS_BY_ATTEMPT: Record<number, number> = { 1: 100, 2: 75, 3: 50, 4: 25 };

function getDailySeedIndex(length: number, dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

function getOfflineEligiblePlayers(): ValoGridPlayer[] {
  return FALLBACK_VALOGRID_POOL.players.filter(
    (p) =>
      p.orgs.length > 0 &&
      (p.championsYears.length > 0 ||
        p.intlTitlesCount > 0 ||
        p.achievements.includes("REGIONAL_WINNER"))
  );
}

function resolveOfflineOrgs(player: ValoGridPlayer): GuessCareerOrg[] {
  return player.orgs.map((orgId, idx) => {
    const found = FALLBACK_VALOGRID_POOL.orgs.find((o) => o.id === orgId);
    return {
      id: idx + 1,
      name: found?.name ?? orgId,
      tag: found?.shortName ?? orgId,
      logoUrl: found?.logoUrl ?? null,
    };
  });
}

function buildOfflineChallenge(): ResilientGuessCareerDaily {
  const today = todayBrt();
  const eligible = getOfflineEligiblePlayers();
  const target = eligible[getDailySeedIndex(eligible.length, today)] ?? FALLBACK_VALOGRID_POOL.players[0];

  return {
    challengeId: `${OFFLINE_PREFIX}${today}`,
    date: today,
    maxTries: OFFLINE_MAX_TRIES,
    isFallback: true,
    orgs: resolveOfflineOrgs(target),
    candidates: FALLBACK_VALOGRID_POOL.players.map((p, idx) => ({
      id: idx + 1,
      name: p.handle,
      detail: p.realName,
      imageUrl: p.photoUrl,
    })),
  };
}

function buildOfflineFreeChallenge(
  difficulty: GuessFreeDifficulty,
  excludeChallengeId?: string,
  cachedCandidates?: GuessCandidate[]
): ResilientGuessCareerDaily {
  const pool = FALLBACK_VALOGRID_POOL.players;
  const eligible =
    difficulty === "EXTREME"
      ? pool.filter((p) => p.orgs.length > 0)
      : getOfflineEligiblePlayers();
  const list = eligible.length > 0 ? eligible : pool;
  let pickIdx = Math.floor(Math.random() * list.length);
  if (excludeChallengeId?.startsWith(OFFLINE_FREE_PREFIX) && list.length > 1) {
    const prevPoolIdx = Number(excludeChallengeId.slice(OFFLINE_FREE_PREFIX.length).split("-")[0]);
    if (pool[prevPoolIdx]?.id === list[pickIdx]?.id) {
      pickIdx = (pickIdx + 1) % list.length;
    }
  }
  const target = list[pickIdx] ?? pool[0];
  const targetPoolIdx = Math.max(
    0,
    pool.findIndex((p) => p.id === target.id)
  );
  const token = Math.random().toString(16).slice(2, 10);

  return {
    challengeId: `${OFFLINE_FREE_PREFIX}${targetPoolIdx}-${token}`,
    date: new Date().toISOString().slice(0, 10),
    maxTries: OFFLINE_MAX_TRIES,
    isFallback: true,
    orgs: resolveOfflineOrgs(target),
    candidates:
      cachedCandidates && cachedCandidates.length > 0
        ? cachedCandidates
        : pool.map((p, idx) => ({
            id: idx + 1,
            name: p.handle,
            detail: p.realName,
          })),
  };
}

function evaluateOfflineGuess(
  guessId: number,
  attempt: number,
  challengeId: string
): GuessCareerResultResponse {
  const pool = FALLBACK_VALOGRID_POOL.players;
  const eligible = getOfflineEligiblePlayers();
  // The daily challenge id carries its own date, so archive days stay deterministic.
  const date = challengeId.startsWith(OFFLINE_PREFIX)
    ? challengeId.slice(OFFLINE_PREFIX.length)
    : todayBrt();
  let target = eligible[getDailySeedIndex(eligible.length, date)] ?? pool[0];
  if (challengeId.startsWith(OFFLINE_FREE_PREFIX)) {
    const parsed = Number(challengeId.slice(OFFLINE_FREE_PREFIX.length).split("-")[0]);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed < pool.length) {
      target = pool[parsed];
    }
  }
  const targetIdx = pool.findIndex((p) => p.id === target.id);
  const guess = pool[guessId - 1];
  const correct = guess.id === target.id;
  const wrongCount = correct ? 0 : attempt;

  const hasTitle =
    target.championsYears.length > 0 ||
    target.achievements.includes("MASTERS_WINNER") ||
    target.achievements.includes("REGIONAL_WINNER");
  const bestTournament =
    target.championsYears.length > 0
      ? `VALORANT Champions ${target.championsYears[0]}`
      : target.achievements.includes("MASTERS_WINNER")
        ? "VCT Masters"
        : hasTitle
          ? "VCT Regional League"
          : "VCT Tier 1";

  return {
    correct,
    pointsAwarded: correct ? (POINTS_BY_ATTEMPT[attempt] ?? 0) : 0,
    guess: {
      id: guessId,
      name: guess.handle,
      detail: guess.realName,
    },
    hints: {
      tournament: wrongCount >= 1 ? bestTournament : null,
      tournamentIsTitle: wrongCount >= 1 ? hasTitle : null,
      country: wrongCount >= 2 ? target.nationality : null,
      countryCode: wrongCount >= 2 ? target.countryCode : null,
      mostPlayedAgent: wrongCount >= 3 ? (target.signatureAgents[0] ?? "Jett") : null,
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

/** `date` picks a past challenge from the archive; null means today's. */
export function guessCareerDailyQuery(date: string | null = null) {
  return queryOptions<ResilientGuessCareerDaily>({
    queryKey: ["arena", "guess-career", "daily", date ?? "today"],
    queryFn: async () => {
      try {
        const res = await api.get<GuessCareerDailyResponse>("/api/v1/arena/guess-career/daily", {
          params: date ? { date } : undefined,
        });
        const { data } = res;
        if (
          data?.challengeId &&
          data.maxTries &&
          Array.isArray(data.orgs) &&
          (!date || data.date === date)
        ) {
          return data;
        }
        throw new Error("Unsupported daily career challenge response");
      } catch (error) {
        // There is no offline archive: it would not be the challenge of that day.
        if (date) throw error;
        return buildOfflineChallenge();
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export const CAREER_STORAGE_KEY = "spikedata_guess_career_v1";

export interface CareerStorageState {
  totalPoints: number;
  wins: number;
  gamesPlayed: number;
  streak: number;
  lastWonDate: string | null;
  daily?: {
    challengeId: string;
    results: GuessCareerResultResponse[];
    pointsAwarded: number;
  };
}

export function readCareerStorage(): CareerStorageState {
  try {
    const raw = localStorage.getItem(CAREER_STORAGE_KEY);
    if (!raw) {
      return { totalPoints: 0, wins: 0, gamesPlayed: 0, streak: 0, lastWonDate: null };
    }
    const parsed = JSON.parse(raw) as Partial<CareerStorageState>;
    return {
      totalPoints: Number(parsed.totalPoints) || 0,
      wins: Number(parsed.wins) || 0,
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      streak: Number(parsed.streak) || 0,
      lastWonDate: typeof parsed.lastWonDate === "string" ? parsed.lastWonDate : null,
      daily: parsed.daily,
    };
  } catch {
    return { totalPoints: 0, wins: 0, gamesPlayed: 0, streak: 0, lastWonDate: null };
  }
}

export function useGuessCareerDaily(date: string | null = null) {
  return useQuery(guessCareerDailyQuery(date));
}

export async function fetchGuessCareerFree(
  difficulty: GuessFreeDifficulty,
  options?: { excludeChallengeId?: string; cachedCandidates?: GuessCandidate[] }
): Promise<ResilientGuessCareerDaily> {
  const cached = options?.cachedCandidates;
  try {
    const res = await api.get<GuessCareerDailyResponse>("/api/v1/arena/guess-career/free", {
      params: {
        difficulty,
        includeCandidates: !(cached && cached.length > 0),
        ...(options?.excludeChallengeId ? { excludeChallengeId: options.excludeChallengeId } : {}),
      },
    });
    if (res.data?.challengeId && res.data.maxTries && Array.isArray(res.data.orgs)) {
      return {
        ...res.data,
        candidates:
          res.data.candidates.length > 0 ? res.data.candidates : (cached ?? []),
      };
    }
    throw new Error("Unsupported free career challenge response");
  } catch {
    return buildOfflineFreeChallenge(difficulty, options?.excludeChallengeId, cached);
  }
}

export function useSubmitGuessCareer() {
  return useMutation({
    mutationFn: async (payload: { challengeId: string; guessId: number; attempt: number }) => {
      if (payload.challengeId.startsWith(OFFLINE_PREFIX)) {
        return evaluateOfflineGuess(payload.guessId, payload.attempt, payload.challengeId);
      }
      const res = await api.post<GuessCareerResultResponse>(
        "/api/v1/arena/guess-career/guess",
        payload
      );
      return res.data;
    },
  });
}
