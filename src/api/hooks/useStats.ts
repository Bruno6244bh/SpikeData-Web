import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, TournamentResponse, PlayerResponse } from "@/api/types";

export function useTournamentCount() {
  return useQuery<PaginatedResponse<TournamentResponse>>({
    queryKey: ["tournament-count"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/tournaments", { params: { page_size: 1 } });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching tournament count, using fallback mock data:", err);
        const { MOCK_TOURNAMENT_COUNT } = await import("@/api/mockData");
        return MOCK_TOURNAMENT_COUNT;
      }
    },
    select: (data) => data,
  });
}

export function usePlayerCount() {
  return useQuery<PaginatedResponse<PlayerResponse>>({
    queryKey: ["player-count"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/players", { params: { page_size: 1 } });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching player count, using fallback mock data:", err);
        const { MOCK_PLAYER_COUNT } = await import("@/api/mockData");
        return MOCK_PLAYER_COUNT;
      }
    },
    select: (data) => data,
  });
}

export function getTodayDateString(refDate = new Date()): string {
  const year = refDate.getFullYear();
  const month = String(refDate.getMonth() + 1).padStart(2, "0");
  const day = String(refDate.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function usePlayerOfTheWeek(dateStr?: string) {
  return useQuery({
    queryKey: ["player-of-the-week", dateStr ?? "latest"],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/stats/player-of-the-week", {
          params: dateStr ? { date: dateStr } : undefined,
        });
        return data;
      } catch (err: any) {
        if (err?.response?.status === 404) {
          return null;
        }
        throw err;
      }
    },
  });
}

export function useWeeklyMostPlayed(dateStr?: string) {
  return useQuery({
    queryKey: ["weekly-most-played", dateStr ?? "latest"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/stats/weekly-most-played", {
        params: dateStr ? { date: dateStr } : undefined,
      });
      return data;
    },
  });
}


