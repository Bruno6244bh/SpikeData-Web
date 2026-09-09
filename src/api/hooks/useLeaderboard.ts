import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, PlayerAggregatedStatsResponse } from "@/api/types";
import { MOCK_LEADERBOARD } from "@/api/mockData";
import { useDataSource } from "@/context/DataSourceContext";

interface UseLeaderboardParams {
  sort_by?: string;
  page?: number;
  page_size?: number;
}

export function useLeaderboard({ sort_by = "acs", page = 1, page_size = 10 }: UseLeaderboardParams = {}) {
  const { setSourceStatus } = useDataSource();

  const query = useQuery<PaginatedResponse<PlayerAggregatedStatsResponse>>({
    queryKey: ["leaderboard", sort_by, page, page_size],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/stats/players", {
          params: { sort_by, page, page_size },
        });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching leaderboard, using fallback mock data:", err);
        return {
          ...MOCK_LEADERBOARD,
          _isMock: true,
        } as any;
      }
    },
  });

  useEffect(() => {
    if (query.data) {
      const isMock = (query.data as any)._isMock === true;
      if (!isMock && !query.isError) {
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
    }
  }, [query.data, query.isError, setSourceStatus]);

  return query;
}
