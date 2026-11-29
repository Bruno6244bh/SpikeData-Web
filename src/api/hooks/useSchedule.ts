import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { MatchResponse } from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";

export interface UseScheduleParams {
  days?: number;
  tournament_id?: number;
}

interface MatchesStripResponse {
  ongoing?: MatchResponse[];
  upcoming?: MatchResponse[];
  completed?: MatchResponse[];
}

export function useSchedule(params: UseScheduleParams = {}) {
  const { setSourceStatus } = useDataSource();
  const { days = 30, tournament_id } = params;

  const query = useQuery<MatchResponse[]>({
    queryKey: ["schedule", days, tournament_id],
    staleTime: 30000,
    queryFn: async () => {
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
            return Array.from(matchMap.values());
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

      const anySuccess =
        scheduleRes.status === "fulfilled" ||
        completedRes.status === "fulfilled" ||
        allRes.status === "fulfilled";

      if (!anySuccess) {
        throw new Error("All schedule API endpoints failed");
      }

      if (scheduleRes.status === "fulfilled" && scheduleRes.value?.data) addItems(scheduleRes.value.data);
      if (completedRes.status === "fulfilled" && completedRes.value?.data) addItems(completedRes.value.data);
      if (allRes.status === "fulfilled" && allRes.value?.data) addItems(allRes.value.data);

      return Array.from(matchMap.values());
    },
  });

  useEffect(() => {
    if (query.isLoading) return;
    if (query.isError) {
      setSourceStatus("schedule", "offline", {
        details: {
          en: "API request failed or offline",
          pt: "Falha ou offline na API",
        },
      });
    } else if (query.data !== undefined) {
      setSourceStatus("schedule", "live", {
        details: {
          en: "Live matches and upcoming schedule from Supabase",
          pt: "Partidas ao vivo e agenda oficial consultadas do Supabase",
        },
      });
    }
  }, [query.isLoading, query.data, query.isError, setSourceStatus]);

  return query;
}
