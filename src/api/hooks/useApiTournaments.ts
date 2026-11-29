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

  const query = useQuery<TournamentOption[], Error>({
    queryKey: ["api-tournaments", params],
    staleTime: 60000,
    queryFn: async (): Promise<TournamentOption[]> => {
      const { data } = await api.get<PaginatedResponse<TournamentResponse>>("/api/v1/tournaments", {
        params: queryParams,
      });

      if (data.items && data.items.length > 0) {
        return data.items.map((t) => ({
          id: String(t.id),
          name: t.name,
          year: String(t.year),
          region: t.region || "all",
          is_tracked: t.is_tracked ?? true,
        }));
      }
      return [];
    },
  });

  useEffect(() => {
    if (query.isLoading) return;
    if (query.isError) {
      setSourceStatus("tournaments", "offline", {
        details: {
          en: "API offline or failed to fetch tournaments",
          pt: "API offline ou falha ao carregar torneios",
        },
      });
    } else if (query.data !== undefined) {
      setSourceStatus("tournaments", "live", {
        details: {
          en: `Loaded ${query.data.length} official tournaments from Supabase DB`,
          pt: `Carregados ${query.data.length} torneios oficiais do banco Supabase`,
        },
      });
    }
  }, [query.isLoading, query.data, query.isError, setSourceStatus]);

  return query;
}
