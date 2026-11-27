import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  MatchDetailResponse,
  MatchMapWithStatsResponse,
  MatchPredictionResponse,
  MatchResponse,
  PaginatedResponse,
} from "@/api/types";

export function useMatchesExplorer(params: {
  status?: "all" | "upcoming" | "completed" | "ongoing";
  region?: string;
  tournamentId?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const { status = "all", region = "all", tournamentId, search = "", page = 1, pageSize = 20 } = params;

  return useQuery<PaginatedResponse<MatchResponse>>({
    queryKey: ["vct-matches-explorer", status, region, tournamentId, search, page, pageSize],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<MatchResponse>>("/api/v1/matches", {
        params: {
          status: status !== "all" ? status : undefined,
          region: region !== "all" ? region.toLowerCase() : undefined,
          tournament_id: tournamentId || undefined,
          search: search.trim() || undefined,
          page,
          page_size: pageSize,
        },
      });
      return data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useMatchDetail(idOrVlr: string | undefined) {
  const matchQuery = useQuery<MatchDetailResponse>({
    queryKey: ["vct-match-detail", idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<MatchDetailResponse>(`/api/v1/matches/${idOrVlr}`);
      return data;
    },
    enabled: Boolean(idOrVlr),
    staleTime: 1000 * 60 * 5,
  });

  const match = matchQuery.data;
  const isCompleted =
    match?.status === "completed" ||
    (match?.winner_team_id != null && match?.status !== "ongoing");

  const statsQuery = useQuery<MatchMapWithStatsResponse[]>({
    queryKey: ["vct-match-stats", idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<MatchMapWithStatsResponse[]>(`/api/v1/matches/${idOrVlr}/stats`);
      return data;
    },
    enabled: Boolean(idOrVlr && match),
    staleTime: 1000 * 60 * 10,
  });

  const predictionQuery = useQuery<MatchPredictionResponse>({
    queryKey: ["vct-match-prediction", idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<MatchPredictionResponse>(`/api/v1/matches/${idOrVlr}/prediction`);
      return data;
    },
    enabled: Boolean(idOrVlr && match),
    staleTime: 1000 * 60 * 5,
  });

  return {
    match,
    isCompleted,
    isLoading: matchQuery.isLoading,
    isError: matchQuery.isError,
    mapStats: statsQuery.data || [],
    isStatsLoading: statsQuery.isLoading,
    prediction: predictionQuery.data,
    isPredictionLoading: predictionQuery.isLoading,
    isPredictionError: predictionQuery.isError,
  };
}
