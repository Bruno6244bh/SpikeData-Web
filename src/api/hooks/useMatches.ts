import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, MatchResponse } from "@/api/types";
import { MOCK_MATCHES } from "@/api/mockData";

export interface UseMatchesParams {
  status?: "completed" | "upcoming" | "ongoing" | string;
  days_ago?: number;
  region?: "americas" | "china" | "emea" | "pacific" | "pacifico" | "global" | string;
  tournament?: string;
  tournament_id?: number;
  page?: number;
  page_size?: number;
}

export function useMatches(params: UseMatchesParams = {}) {
  const { status, days_ago, region, tournament, tournament_id, page = 1, page_size = 20 } = params;

  return useQuery<PaginatedResponse<MatchResponse>>({
    queryKey: ["matches", status, days_ago, region, tournament, tournament_id, page, page_size],
    queryFn: async () => {
      try {
        const queryParams: Record<string, string | number> = { page, page_size };
        if (status) queryParams.status = status;
        if (days_ago !== undefined) queryParams.days_ago = days_ago;
        if (region) queryParams.region = region;
        if (tournament) queryParams.tournament = tournament;
        if (tournament_id !== undefined) queryParams.tournament_id = tournament_id;

        const { data } = await api.get("/api/v1/matches", { params: queryParams });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching matches, using fallback mock data:", err);
        let items = [...MOCK_MATCHES.items];
        if (status) {
          items = items.filter((m) => m.status === status);
        }
        return {
          ...MOCK_MATCHES,
          items,
          total: items.length,
        };
      }
    },
  });
}

