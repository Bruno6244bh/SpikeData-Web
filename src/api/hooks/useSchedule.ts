import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { MatchResponse } from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";

export interface UseScheduleParams {
  days?: number;
  tournament_id?: number;
}

interface ScheduleQueryResult {
  items: MatchResponse[];
  isMock: boolean;
}

interface MatchesStripResponse {
  ongoing?: MatchResponse[];
  upcoming?: MatchResponse[];
  completed?: MatchResponse[];
}

export function useSchedule(params: UseScheduleParams = {}) {
  const { setSourceStatus } = useDataSource();
  const { days = 30, tournament_id } = params;

  const query = useQuery<ScheduleQueryResult>({
    queryKey: ["schedule", days, tournament_id],
    staleTime: 30000,
    queryFn: async () => {
      try {
        const matchMap = new Map<number, MatchResponse>();
        const addItems = (data: unknown) => {
          if (Array.isArray(data)) {
            for (const item of data) {
              if (item && typeof item === "object" && "id" in item) {
                matchMap.set((item as MatchResponse).id, item as MatchResponse);
              }
            }
          } else if (data && typeof data === "object" && "items" in data && Array.isArray((data as { items: unknown[] }).items)) {
            for (const item of (data as { items: MatchResponse[] }).items) {
              if (item && typeof item === "object" && "id" in item) {
                matchMap.set((item as MatchResponse).id, item as MatchResponse);
              }
            }
          }
        };

        // 1. Preferir endpoint consolidado /matches/strip quando sem filtro de torneio específico
        if (tournament_id === undefined) {
          try {
            const { data: strip } = await api.get<MatchesStripResponse>("/api/v1/matches/strip", {
              params: { upcoming_days: Math.min(days, 30), completed_limit: 15 },
            });
            if (strip && (strip.ongoing || strip.upcoming || strip.completed)) {
              addItems(strip.ongoing);
              addItems(strip.upcoming);
              addItems(strip.completed);
              if (matchMap.size > 0) {
                return { items: Array.from(matchMap.values()), isMock: false };
              }
            }
          } catch {
            // Fallback para endpoints legados caso a API ainda não exponha /matches/strip
          }
        }

        const scheduleParams: Record<string, string | number> = { days: 7 };
        const completedParams: Record<string, string | number> = { status: "completed", page: 1, page_size: 30 };
        const allParams: Record<string, string | number> = { page: 1, page_size: 100 };

        if (tournament_id !== undefined) {
          scheduleParams.tournament_id = tournament_id;
          completedParams.tournament_id = tournament_id;
          allParams.tournament_id = tournament_id;
        }

        const [scheduleRes, completedRes, allRes] = await Promise.allSettled([
          api.get("/api/v1/matches/schedule", { params: scheduleParams }).catch(() => api.get("/api/v1/schedule", { params: scheduleParams })),
          api.get("/api/v1/matches", { params: completedParams }),
          api.get("/api/v1/matches", { params: allParams }),
        ]);

        if (scheduleRes.status === "fulfilled" && scheduleRes.value?.data) addItems(scheduleRes.value.data);
        if (completedRes.status === "fulfilled" && completedRes.value?.data) addItems(completedRes.value.data);
        if (allRes.status === "fulfilled" && allRes.value?.data) addItems(allRes.value.data);

        if (matchMap.size > 0) {
          return { items: Array.from(matchMap.values()), isMock: false };
        }

        const { MOCK_MATCHES } = await import("@/api/mockData");
        return { items: [...MOCK_MATCHES.items], isMock: true };
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching schedule, using fallback mock data:", err);
        const { MOCK_MATCHES } = await import("@/api/mockData");
        return { items: [...MOCK_MATCHES.items], isMock: true };
      }
    },
  });

  useEffect(() => {
    if (!query.data) return;
    if (!query.data.isMock && !query.isError) {
      setSourceStatus("schedule", "live", {
        details: {
          en: "Live matches and upcoming schedule from Supabase",
          pt: "Partidas ao vivo e agenda oficial consultadas do Supabase",
        },
      });
    } else {
      setSourceStatus("schedule", "mock", {
        details: {
          en: "API error or offline - using fallback mock schedule",
          pt: "Erro na API ou offline - usando agenda mock local",
        },
      });
    }
  }, [query.data, query.isError, setSourceStatus]);

  return {
    ...query,
    data: query.data?.items,
  };
}
