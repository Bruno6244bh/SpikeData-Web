import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, TournamentDetailResponse, TournamentResponse } from "@/api/types";

export function useTournamentsCatalog(params: {
  year?: number | "all";
  region?: string;
  page?: number;
  pageSize?: number;
}) {
  const { year = "all", region = "all", page = 1, pageSize = 120 } = params;

  return useQuery<PaginatedResponse<TournamentResponse>>({
    queryKey: ["vct-tournaments-catalog", year, region, page, pageSize],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<TournamentResponse>>("/api/v1/tournaments", {
        params: {
          year: year !== "all" ? year : undefined,
          region: region !== "all" ? region.toLowerCase() : undefined,
          page,
          page_size: pageSize,
        },
      });
      return data;
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useTournamentDetail(idOrVlr: string | undefined) {
  return useQuery<TournamentDetailResponse>({
    queryKey: ["vct-tournament-detail", idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<TournamentDetailResponse>(`/api/v1/tournaments/${idOrVlr}`);
      return data;
    },
    enabled: Boolean(idOrVlr),
    staleTime: 1000 * 60 * 10,
  });
}
