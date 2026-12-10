import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import api from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { parseArchiveDate, todayBrt } from "@/lib/daily";

export type DailyGameId = "valogrid" | "guess-player" | "guess-org" | "guess-career";

export const DAILY_GAME_IDS: DailyGameId[] = ["valogrid", "guess-player", "guess-org", "guess-career"];

export interface DailyResult {
  game: DailyGameId;
  date: string;
  score: number | null;
  won: boolean | null;
  /** Played from the archive, after its own day: does not count for the streak. */
  late: boolean;
}

interface DailyHistoryResponse {
  results: DailyResult[];
}

interface DailyResultPayload {
  game: DailyGameId;
  date: string;
  score?: number | null;
  won?: boolean | null;
}

const HISTORY_KEY = ["arena", "daily-results", "history"] as const;
const GUEST_STORAGE_KEY = "spikedata_daily_history_v1";
/** Previous format, which only remembered today. Still read so today's progress survives. */
const LEGACY_GUEST_KEY = "spikedata_daily_done_v1";
const GUEST_EVENT = "spikedata:daily-done";

function readGuestResults(): DailyResult[] {
  try {
    const stored = JSON.parse(localStorage.getItem(GUEST_STORAGE_KEY) ?? "[]") as DailyResult[];
    const results = Array.isArray(stored) ? stored : [];
    const legacy = JSON.parse(localStorage.getItem(LEGACY_GUEST_KEY) ?? "null") as {
      date?: string;
      games?: DailyGameId[];
    } | null;
    for (const game of legacy?.games ?? []) {
      const date = legacy?.date;
      if (date && !results.some((r) => r.game === game && r.date === date)) {
        results.push({ game, date, score: null, won: null, late: false });
      }
    }
    return results;
  } catch {
    return [];
  }
}

/** The first result of each game and day is the one that counts, as on the server. */
function saveGuestResult({ game, date, score, won }: DailyResultPayload) {
  const results = readGuestResults();
  if (results.some((r) => r.game === game && r.date === date)) return;
  results.push({ game, date, score: score ?? null, won: won ?? null, late: date < todayBrt() });
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(results));
    window.dispatchEvent(new Event(GUEST_EVENT));
  } catch {
    // Storage can be blocked (private mode); there is then no history to show.
  }
}

/**
 * The player's daily-game history.
 * Signed-in players are saved on their account; guests fall back to this browser.
 */
export function useDailyProgress() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  // Empty on the first render so the server and the client markup match; read after mount.
  const [guestResults, setGuestResults] = useState<DailyResult[]>([]);

  // Other components (the game page, the home panel) share the guest list through this event.
  useEffect(() => {
    const sync = () => setGuestResults(readGuestResults());
    sync();
    window.addEventListener(GUEST_EVENT, sync);
    return () => window.removeEventListener(GUEST_EVENT, sync);
  }, []);

  const history = useQuery<DailyHistoryResponse>({
    queryKey: HISTORY_KEY,
    queryFn: async () =>
      (await api.get<DailyHistoryResponse>("/api/v1/arena/daily-results/history")).data,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const { mutate } = useMutation({
    mutationFn: async (payload: DailyResultPayload) =>
      (await api.post<DailyResult>("/api/v1/arena/daily-results", payload)).data,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: HISTORY_KEY }),
  });

  const results = useMemo(
    () => (isAuthenticated ? (history.data?.results ?? []) : guestResults),
    [isAuthenticated, history.data, guestResults]
  );

  /** Games finished today. */
  const done = useMemo(() => {
    const today = todayBrt();
    return new Set(results.filter((r) => r.date === today).map((r) => r.game));
  }, [results]);

  const record = useCallback(
    (payload: DailyResultPayload) => {
      if (isAuthenticated) mutate(payload);
      else saveGuestResult(payload);
    },
    [isAuthenticated, mutate]
  );

  return { results, done, record, isLoading: isAuthenticated && history.isLoading };
}

/** The past day being played (`?date=`), or null for today. The home panel is always today. */
export function useArchiveDate(embedded = false): string | null {
  const [params] = useSearchParams();
  return embedded ? null : parseArchiveDate(params.get("date"));
}

/** Call from a game page: records each day's result once, when `finished` turns true. */
export function useRecordDailyOnFinish(
  game: DailyGameId,
  finished: boolean,
  result: { date: string; score?: number | null; won?: boolean | null }
) {
  const { record } = useDailyProgress();
  const sent = useRef<string | null>(null);
  const latest = useRef(result);
  latest.current = result;

  useEffect(() => {
    const { date, score, won } = latest.current;
    if (!finished || sent.current === `${game}:${date}`) return;
    sent.current = `${game}:${date}`;
    record({ game, date, score: score ?? null, won: won ?? null });
  }, [finished, game, record, result.date]);
}
