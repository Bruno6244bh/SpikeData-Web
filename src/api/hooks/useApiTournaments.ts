import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { PaginatedResponse, TournamentResponse } from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";

export interface TournamentOption {
  id: string;
  name: string;
  year: string;
  region: string;
  is_tracked: boolean;
}

interface TournamentsQueryResult {
  items: TournamentOption[];
  isMock: boolean;
}

export function useApiTournaments(params?: {
  year?: string | number;
  region?: string;
  is_tracked?: boolean;
}) {
  const { setSourceStatus } = useDataSource();

  const queryParams: Record<string, string | number | boolean> = {
    page_size: 100,
  };

  if (params?.year && params.year !== "all") {
    queryParams.year = Number(params.year);
  }
  if (params?.region && params.region !== "all") {
    queryParams.region = params.region;
  }
  if (params?.is_tracked !== undefined) {
    queryParams.is_tracked = params.is_tracked;
  }

  const query = useQuery<TournamentsQueryResult, Error>({
    queryKey: ["api-tournaments", params],
    staleTime: 60000,
    queryFn: async (): Promise<TournamentsQueryResult> => {
      try {
        const { data } = await api.get<PaginatedResponse<TournamentResponse>>("/api/v1/tournaments", {
          params: queryParams,
        });

        if (data.items && data.items.length > 0) {
          return {
            items: data.items.map((t) => ({
              id: String(t.id),
              name: t.name,
              year: String(t.year),
              region: t.region || "all",
              is_tracked: t.is_tracked ?? true,
            })),
            isMock: false,
          };
        }
        return { items: [], isMock: false };
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching tournaments from API, using fallback list:", err);
        const { TOURNAMENTS_LIST } = await import("@/api/mockAgentsData");
        let items = TOURNAMENTS_LIST.filter((t) => t.id !== "all");
        if (params?.year && params.year !== "all") {
          items = items.filter((t) => t.year === String(params.year));
        }
        return {
          items: items.map((t) => ({
            id: t.id,
            name: t.name,
            year: t.year,
            region: "all",
            is_tracked: true,
          })),
          isMock: true,
        };
      }
    },
  });

  useEffect(() => {
    if (!query.data) return;
    if (!query.data.isMock && !query.isError) {
      setSourceStatus("tournaments", "live", {
        details: {
          en: `Loaded ${query.data.items.length} official tournaments from Supabase DB`,
          pt: `Carregados ${query.data.items.length} torneios oficiais do banco Supabase`,
        },
      });
    } else {
      setSourceStatus("tournaments", "mock", {
        details: {
          en: "API offline - using static tournament fallback list",
          pt: "API offline - usando lista estática de torneios fallback",
        },
      });
    }
  }, [query.data, query.isError, setSourceStatus]);

  return {
    ...query,
    data: query.data?.items,
  };
}
