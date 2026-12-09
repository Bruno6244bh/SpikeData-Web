import { useMemo } from "react";
import {
  useDailyGamesLeaderboard,
  useFantasyLeaderboard,
  usePickemLeaderboard,
} from "./useArena";
import type {
  DailyGamesLeaderboardEntry,
  FantasyLeaderboardEntry,
  PickemLeaderboardEntry,
} from "@/types/arena";

export interface CombinedLeaderboardEntry {
  rank: number;
  userId: number;
  nickname: string;
  avatarUrl?: string | null;
  pickemPoints: number;
  fantasyPoints: number;
  dailyPoints: number;
  totalPoints: number;
}

export function mergeArenaLeaderboards(
  pickemEntries: PickemLeaderboardEntry[],
  fantasyEntries: FantasyLeaderboardEntry[],
  dailyEntries: DailyGamesLeaderboardEntry[] = []
): CombinedLeaderboardEntry[] {
  const byUser = new Map<
    number,
    {
      userId: number;
      nickname: string;
      avatarUrl?: string | null;
      pickemPoints: number;
      fantasyPoints: number;
      dailyPoints: number;
    }
  >();

  for (const entry of pickemEntries) {
    const existing = byUser.get(entry.userId);
    if (existing) {
      existing.pickemPoints += entry.totalPoints;
      if (!existing.avatarUrl && entry.avatarUrl) existing.avatarUrl = entry.avatarUrl;
    } else {
      byUser.set(entry.userId, {
        userId: entry.userId,
        nickname: entry.nickname,
        avatarUrl: entry.avatarUrl,
        pickemPoints: entry.totalPoints,
        fantasyPoints: 0,
        dailyPoints: 0,
      });
    }
  }

  for (const entry of fantasyEntries) {
    const existing = byUser.get(entry.userId);
    if (existing) {
      existing.fantasyPoints += entry.totalPoints;
      if (!existing.avatarUrl && entry.avatarUrl) existing.avatarUrl = entry.avatarUrl;
    } else {
      byUser.set(entry.userId, {
        userId: entry.userId,
        nickname: entry.nickname,
        avatarUrl: entry.avatarUrl,
        pickemPoints: 0,
        fantasyPoints: entry.totalPoints,
        dailyPoints: 0,
      });
    }
  }

  for (const entry of dailyEntries) {
    const existing = byUser.get(entry.userId);
    if (existing) {
      existing.dailyPoints += entry.totalPoints;
      if (!existing.avatarUrl && entry.avatarUrl) existing.avatarUrl = entry.avatarUrl;
    } else {
      byUser.set(entry.userId, {
        userId: entry.userId,
        nickname: entry.nickname,
        avatarUrl: entry.avatarUrl,
        pickemPoints: 0,
        fantasyPoints: 0,
        dailyPoints: entry.totalPoints,
      });
    }
  }

  const sorted = Array.from(byUser.values())
    .map((u) => ({
      ...u,
      totalPoints: Number((u.pickemPoints + u.fantasyPoints + u.dailyPoints).toFixed(1)),
    }))
    .sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.pickemPoints !== a.pickemPoints) return b.pickemPoints - a.pickemPoints;
      return a.nickname.localeCompare(b.nickname);
    });

  return sorted.map((item, idx) => ({
    rank: idx + 1,
    ...item,
  }));
}

export function useCombinedLeaderboard() {
  const pickem = usePickemLeaderboard(null);
  const fantasy = useFantasyLeaderboard("season");
  const daily = useDailyGamesLeaderboard("season");

  const entries = useMemo(
    () =>
      mergeArenaLeaderboards(
        pickem.data?.entries ?? [],
        fantasy.data?.entries ?? [],
        daily.data?.entries ?? []
      ),
    [pickem.data?.entries, fantasy.data?.entries, daily.data?.entries]
  );

  const isLoading =
    (pickem.isLoading && !pickem.data) ||
    (fantasy.isLoading && !fantasy.data) ||
    (daily.isLoading && !daily.data);
  const isError = pickem.isError && fantasy.isError && daily.isError;

  const refetch = () => {
    void pickem.refetch();
    void fantasy.refetch();
    void daily.refetch();
  };

  return {
    entries,
    isLoading,
    isError,
    refetch,
  };
}
