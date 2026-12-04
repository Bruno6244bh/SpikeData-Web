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

export function useLeaderboard({ sort_by = "acs", page = 1, page_size = 10 }: UseLeaderboardParams = {}) {
  const { setSourceStatus } = useDataSource();

  const query = useQuery<PaginatedResponse<PlayerAggregatedStatsResponse>>({
    queryKey: ["leaderboard", sort_by, page, page_size],
    staleTime: 60000,
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<PlayerAggregatedStatsResponse>>("/api/v1/stats/players", {
        params: { sort_by, page, page_size },
      });
      return data;
    },
  });

  useEffect(() => {
    if (query.isLoading) return;
    if (query.isError) {
      setSourceStatus("leaderboard", "offline", {
        details: {
          en: "API request failed or offline",
          pt: "Falha ou offline na API",
        },
      });
    } else if (query.data) {
      setSourceStatus("leaderboard", "live", {
        details: {
          en: "Player statistics calculated live from match maps",
          pt: "Estatísticas de jogadores calculadas a partir dos mapas disputados",
        },
      });
    }
  }, [query.isLoading, query.data, query.isError, setSourceStatus]);

  return query;
}
