import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, PlayerAggregatedStatsResponse } from "@/api/types";
import { MOCK_LEADERBOARD } from "@/api/mockData";

interface UseLeaderboardParams {
  sort_by?: string;
  page?: number;
  page_size?: number;
}

export function useLeaderboard({ sort_by = "acs", page = 1, page_size = 10 }: UseLeaderboardParams = {}) {
  return useQuery<PaginatedResponse<PlayerAggregatedStatsResponse>>({
    queryKey: ["leaderboard", sort_by, page, page_size],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/stats/players", {
          params: { sort_by, page, page_size },
        });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching leaderboard, using fallback mock data:", err);
        return MOCK_LEADERBOARD;
      }
    },
  });
}

