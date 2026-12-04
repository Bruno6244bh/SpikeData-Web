import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  MatchResponse,
  PaginatedResponse,
  TeamCompositionsListResponse,
  TeamDetailResponse,
  TeamResponse,
  TeamRosterResponse,
  TeamVetoAnalyticsResponse,
} from "@/api/types";

export function useTeamsCatalog(params: {
  name?: string;
  region?: string;
  sortBy?: "recent_title" | "trophies" | "win_rate" | "matches" | "name";
  page?: number;
  pageSize?: number;
}) {
  const { name = "", region = "all", sortBy = "recent_title", page = 1, pageSize = 24 } = params;
  return useQuery<PaginatedResponse<TeamResponse>>({
    queryKey: ["vct-teams-catalog", name, region, sortBy, page, pageSize],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<TeamResponse>>("/api/v1/teams", {
        params: {
          name: name.trim() || undefined,
          region: region !== "all" ? region : undefined,
          sort_by: sortBy,
          page,
          page_size: pageSize,
        },
      });
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useTeamDetail(idOrVlr: string | undefined) {
  const teamQuery = useQuery<TeamDetailResponse>({
    queryKey: ["vct-team-detail", idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<TeamDetailResponse>(`/api/v1/teams/${idOrVlr}`);
      return data;
    },
    enabled: Boolean(idOrVlr),
    staleTime: 1000 * 60 * 10,
  });

  const resolvedId = teamQuery.data?.id;
  // O ID interno colide com o vlr_id de outros times: a API precisa saber qual é qual.
  const idParams = resolvedId ? { id_type: "internal" } : undefined;

  const rosterQuery = useQuery<TeamRosterResponse>({
    queryKey: ["vct-team-roster", resolvedId || idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<TeamRosterResponse>(`/api/v1/teams/${resolvedId || idOrVlr}/roster`, {
        params: idParams,
      });
      return data;
    },
    enabled: Boolean(resolvedId || idOrVlr),
    staleTime: 1000 * 60 * 10,
  });

  const vetoesQuery = useQuery<TeamVetoAnalyticsResponse>({
    queryKey: ["vct-team-vetoes", resolvedId || idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<TeamVetoAnalyticsResponse>(
        `/api/v1/teams/${resolvedId || idOrVlr}/vetoes`,
        { params: idParams }
      );
      return data;
    },
    enabled: Boolean(resolvedId || idOrVlr),
    staleTime: 1000 * 60 * 10,
  });

  const compsQuery = useQuery<TeamCompositionsListResponse>({
    queryKey: ["vct-team-comps", resolvedId || idOrVlr],
    queryFn: async () => {
      const { data } = await api.get<TeamCompositionsListResponse>(
        `/api/v1/teams/${resolvedId || idOrVlr}/compositions`,
        { params: idParams }
      );
      return data;
    },
    enabled: Boolean(resolvedId || idOrVlr),
    staleTime: 1000 * 60 * 10,
  });

  const matchesQuery = useQuery<PaginatedResponse<MatchResponse>>({
    queryKey: ["vct-team-matches", resolvedId],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<MatchResponse>>("/api/v1/matches", {
        params: { team_id: resolvedId, page: 1, page_size: 40 },
      });
      return data;
    },
    enabled: Boolean(resolvedId),
    staleTime: 1000 * 60 * 3,
  });

  return {
    team: teamQuery.data,
    isLoading: teamQuery.isLoading,
    isError: teamQuery.isError,
    roster: rosterQuery.data,
    isRosterLoading: rosterQuery.isLoading,
    vetoes: vetoesQuery.data,
    isVetoesLoading: vetoesQuery.isLoading,
    compositions: compsQuery.data,
    isCompsLoading: compsQuery.isLoading,
    matches: matchesQuery.data?.items || [],
    isMatchesLoading: matchesQuery.isLoading,
  };
}
