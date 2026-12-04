import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { CompositionDetailResponse } from "@/api/types";
import type { TeamComposition } from "../mockAgentsData";

export interface CompMapUsage {
  mapName: string;
  mapCode: string | null;
  uses: number;
  wins: number;
  winRate: number;
}

export interface CompRecentAppearance {
  matchId: number;
  date: string;
  mapName: string;
  mapCode: string | null;
  teamName: string;
  teamTag: string | null;
  teamLogo: string | null;
  opponentName: string;
  opponentTag: string | null;
  opponentLogo: string | null;
  scoreTeam: number;
  scoreOpp: number;
  won: boolean;
  tournamentName: string | null;
  stageName?: string | null;
}

export interface CompositionMatches {
  topMaps: CompMapUsage[];
  recent: CompRecentAppearance[];
  totalUses: number;
  totalWins: number;
  winRate: number;
  truncated: boolean;
}

export interface CompositionMatchFilters {
  tournament?: string;
  region?: string;
  timeRange?: string;
  map?: string;
}

export function useCompositionMatches(
  comp: TeamComposition | null,
  filters: CompositionMatchFilters
) {
  return useQuery<CompositionMatches>({
    queryKey: [
      "composition-detail",
      comp?.id,
      filters.tournament,
      filters.region,
      filters.timeRange,
      filters.map,
    ],
    enabled: Boolean(comp?.id),
    staleTime: 1000 * 60 * 5,
    retry: 1,
    queryFn: async (): Promise<CompositionMatches> => {
      const empty: CompositionMatches = {
        topMaps: [],
        recent: [],
        totalUses: 0,
        totalWins: 0,
        winRate: 0,
        truncated: false,
      };
      if (!comp?.id) return empty;

      const params: Record<string, string | number> = { recent_limit: 5 };

      if (/^\d{4}$/.test(filters.timeRange || "")) {
        params.year = Number(filters.timeRange);
      }
      if (filters.tournament && filters.tournament !== "all") {
        const numeric = Number(filters.tournament);
        if (!isNaN(numeric) && String(numeric) === filters.tournament) {
          params.tournament_id = numeric;
        } else {
          params.tournament = filters.tournament;
        }
      }
      if (filters.region && filters.region !== "all") {
        params.region = filters.region;
      }
      if (filters.map && filters.map !== "all") {
        params.map = filters.map;
      }

      const { data } = await api.get<CompositionDetailResponse>(
        `/api/v1/stats/compositions/${encodeURIComponent(comp.id)}`,
        { params }
      );

      const topMaps: CompMapUsage[] = (data.maps || []).slice(0, 3).map((entry) => ({
        mapName: entry.map,
        mapCode: entry.map_code,
        uses: entry.uses,
        wins: entry.wins,
        winRate: entry.win_rate,
      }));

      const recent: CompRecentAppearance[] = (data.recent_appearances || []).map((entry) => ({
        matchId: entry.match_id,
        date: entry.date || "",
        mapName: entry.map,
        mapCode: null,
        teamName: entry.team,
        teamTag: null,
        teamLogo: null,
        opponentName: entry.opponent,
        opponentTag: null,
        opponentLogo: null,
        scoreTeam: entry.score_team,
        scoreOpp: entry.score_opponent,
        won: entry.won,
        tournamentName: entry.tournament_name,
        stageName: entry.stage_name,
      }));

      return {
        topMaps,
        recent,
        totalUses: data.total_uses ?? 0,
        totalWins: data.total_wins ?? 0,
        winRate: data.win_rate ?? 0,
        truncated: data.truncated ?? false,
      };
    },
  });
}
