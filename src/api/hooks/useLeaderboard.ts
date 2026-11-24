import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, PlayerAggregatedStatsResponse } from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";

interface UseLeaderboardParams {
  sort_by?: string;
  page?: number;
  page_size?: number;
}

interface LeaderboardQueryResult {
  payload: PaginatedResponse<PlayerAggregatedStatsResponse>;
  isMock: boolean;
}

export function useLeaderboard({ sort_by = "acs", page = 1, page_size = 10 }: UseLeaderboardParams = {}) {
  const { setSourceStatus } = useDataSource();

  const query = useQuery<LeaderboardQueryResult>({
    queryKey: ["leaderboard", sort_by, page, page_size],
    staleTime: 60000,
    queryFn: async () => {
      try {
        const { data } = await api.get<PaginatedResponse<PlayerAggregatedStatsResponse>>("/api/v1/stats/players", {
          params: { sort_by, page, page_size },
        });
        return { payload: data, isMock: false };
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching leaderboard, using fallback mock data:", err);
        const { MOCK_LEADERBOARD } = await import("@/api/mockData");
        return { payload: MOCK_LEADERBOARD, isMock: true };
      }
    },
  });

  useEffect(() => {
    if (!query.data) return;
    if (!query.data.isMock && !query.isError) {
      setSourceStatus("leaderboard", "live", {
        details: {
          en: "Player statistics calculated live from match maps",
          pt: "Estatísticas de jogadores calculadas a partir dos mapas disputados",
        },
      });
    } else {
      setSourceStatus("leaderboard", "mock", {
        details: {
          en: "API error or offline - using fallback mock leaderboard",
          pt: "Erro na API ou offline - usando classificação simulada",
        },
      });
    }
  }, [query.data, query.isError, setSourceStatus]);

  return {
    ...query,
    data: query.data?.payload,
  };
}
