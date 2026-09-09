import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { MatchResponse } from "@/api/types";
import { MOCK_MATCHES } from "@/api/mockData";
import { useDataSource } from "@/context/DataSourceContext";

export interface UseScheduleParams {
  days?: number;
  tournament_id?: number;
}

export function useSchedule(params: UseScheduleParams = {}) {
  const { setSourceStatus } = useDataSource();
  const { days = 30, tournament_id } = params;

  const query = useQuery<MatchResponse[]>({
    queryKey: ["schedule", days, tournament_id],
    queryFn: async () => {
      try {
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

        if (scheduleRes.status === "fulfilled" && scheduleRes.value?.data) {
          addItems(scheduleRes.value.data);
        }
        if (completedRes.status === "fulfilled" && completedRes.value?.data) {
          addItems(completedRes.value.data);
        }
        if (allRes.status === "fulfilled" && allRes.value?.data) {
          addItems(allRes.value.data);
        }

        if (matchMap.size > 0) {
          return Array.from(matchMap.values());
        }

        const fallback = [...MOCK_MATCHES.items];
        (fallback as any)._isMock = true;
        return fallback;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching schedule, using fallback mock data:", err);
        const fallback = [...MOCK_MATCHES.items];
        (fallback as any)._isMock = true;
        return fallback;
      }
    },
  });

  useEffect(() => {
    if (query.data) {
      const isMock = (query.data as any)._isMock === true;
      if (!isMock && !query.isError) {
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
    }
  }, [query.data, query.isError, setSourceStatus]);

  return query;
}
