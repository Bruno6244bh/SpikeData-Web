import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, MatchResponse } from "@/api/types";
import { MOCK_MATCHES } from "@/api/mockData";
import { useDataSource } from "@/context/DataSourceContext";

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
  const { setSourceStatus } = useDataSource();
  const { status, days_ago, region, tournament, tournament_id, page = 1, page_size = 20 } = params;

  const query = useQuery<PaginatedResponse<MatchResponse>>({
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
          _isMock: true,
        } as any;
      }
    },
  });

  useEffect(() => {
    if (query.data) {
      const isMock = (query.data as any)._isMock === true;
      if (!isMock && !query.isError) {
        setSourceStatus("matches", "live", {
          details: {
            en: "Matches pulled live from Supabase database",
            pt: "Partidas consultadas em tempo real do banco Supabase",
          },
        });
      } else {
        setSourceStatus("matches", "mock", {
          details: {
            en: "API error or offline - using fallback mock matches",
            pt: "Erro na API ou offline - usando partidas mock locais",
          },
        });
      }
    }
  }, [query.data, query.isError, setSourceStatus]);

  return query;
}
