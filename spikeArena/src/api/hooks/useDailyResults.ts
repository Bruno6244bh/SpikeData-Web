import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/api/client";
import { useAuth } from "@/context/AuthContext";

export type DailyGameId = "valogrid" | "guess-player" | "guess-org" | "guess-career";

export const DAILY_GAME_IDS: DailyGameId[] = ["valogrid", "guess-player", "guess-org", "guess-career"];

export interface DailyGameResult {
  game: DailyGameId;
  date: string;
  score: number | null;
  won: boolean | null;
  completedAt: string;
}

interface DailyTodayResponse {
  date: string;
  results: DailyGameResult[];
}

interface DailyResultPayload {
  game: DailyGameId;
  score?: number | null;
  won?: boolean | null;
}

const TODAY_KEY = ["arena", "daily-results", "today"] as const;
const GUEST_STORAGE_KEY = "spikedata_daily_done_v1";
const GUEST_EVENT = "spikedata:daily-done";

/** The daily games reset at 00:00 BRT (UTC-3), so the day is computed in that zone. */
function todayBrt(): string {
  return new Date(Date.now() - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

function readGuestDone(): DailyGameId[] {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { date?: string; games?: DailyGameId[] };
    return parsed.date === todayBrt() ? (parsed.games ?? []) : [];
  } catch {
    return [];
  }
}

function writeGuestDone(games: DailyGameId[]) {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify({ date: todayBrt(), games }));
    window.dispatchEvent(new Event(GUEST_EVENT));
  } catch {
    // Storage can be blocked (private mode); the panel then just shows every game.
  }
}

/**
 * Which daily games the player has finished today.
 * Signed-in players are saved on their account; guests fall back to this browser.
 */
export function useDailyProgress() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [guestDone, setGuestDone] = useState<DailyGameId[]>(() => readGuestDone());

  // Other components (the game page, the home panel) share the guest list through this event.
  useEffect(() => {
    const sync = () => setGuestDone(readGuestDone());
    window.addEventListener(GUEST_EVENT, sync);
    return () => window.removeEventListener(GUEST_EVENT, sync);
  }, []);

  const today = useQuery<DailyTodayResponse>({
    queryKey: TODAY_KEY,
    queryFn: async () => (await api.get<DailyTodayResponse>("/api/v1/arena/daily-results/today")).data,
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const save = useMutation({
    mutationFn: async (payload: DailyResultPayload) =>
      (await api.post<DailyGameResult>("/api/v1/arena/daily-results", payload)).data,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: TODAY_KEY }),
  });

  const done = useMemo(() => {
    const set = new Set<DailyGameId>(isAuthenticated ? [] : guestDone);
    for (const r of today.data?.results ?? []) set.add(r.game);
    return set;
  }, [isAuthenticated, guestDone, today.data]);

  const record = useCallback(
    (payload: DailyResultPayload) => {
      if (isAuthenticated) {
        save.mutate(payload);
        return;
      }
      setGuestDone((prev) => {
        if (prev.includes(payload.game)) return prev;
        const next = [...prev, payload.game];
        writeGuestDone(next);
        return next;
      });
    },
    [isAuthenticated, save]
  );

  return { done, record, isLoading: isAuthenticated && today.isLoading };
}

/** Call from a game page: records the result once, the first time `finished` turns true. */
export function useRecordDailyOnFinish(
  game: DailyGameId,
  finished: boolean,
  result: { score?: number | null; won?: boolean | null }
) {
  const { record } = useDailyProgress();
  const sent = useRef(false);
  const latest = useRef(result);
  latest.current = result;

  useEffect(() => {
    if (!finished || sent.current) return;
    sent.current = true;
    record({ game, score: latest.current.score ?? null, won: latest.current.won ?? null });
  }, [finished, game, record]);
}
