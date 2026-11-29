import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { CompositionsListResponse } from "@/api/types";
import {
  getTopTeamCompositions,
  TOURNAMENTS_LIST,
  REGIONS_LIST,
  MAPS_LIST,
  ROLE_OPTIONS,
  VALORANT_AGENTS,
  TOTAL_CATALOGED_COMPS_COUNT,
} from "../mockAgentsData";
import type { TeamComposition, AgentDetails } from "../mockAgentsData";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useDataSource } from "@/context/DataSourceContext";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackIcon, getAgentCdnFallbackPortrait } from "@/lib/assets";
import { getRoleColor } from "@/lib/constants";

export interface CompFiltersState {
  tournament: string;
  region: string;
  map: string;
  role: string;
  search: string;
  timeRange: string;
  sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff";
}

const AGENTS_LOOKUP = new Map(
  VALORANT_AGENTS.map((a) => [a.name.toLowerCase(), a])
);

function getRolePt(role: string): string {
  switch (role.toLowerCase()) {
    case "duelist":
      return "Duelista";
    case "initiator":
      return "Iniciador";
    case "controller":
      return "Controlador";
    case "sentinel":
      return "Sentinela";
    default:
      return role;
  }
}

export function useCompsStats() {
  const { setSourceStatus } = useDataSource();
  const { language } = useLanguage();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || searchParams.get("q") || "";

  const [filters, setFilters] = useState<CompFiltersState>({
    tournament: "all",
    region: "all",
    map: "all",
    role: "all",
    search: urlSearch,
    timeRange: "",
    sortBy: "pickRate",
  });

  const [pageSize, setPageSize] = useState(20);
  const [debouncedSearch, setDebouncedSearch] = useState(urlSearch);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [filters.search]);

  useEffect(() => {
    const q = searchParams.get("search") || searchParams.get("q");
    if (q !== null && q !== undefined) {
      setFilters((prev) => ({ ...prev, search: q }));
      setDebouncedSearch(q);
    }
  }, [searchParams]);

  const queryParams: Record<string, string | number> = {
    page: 1,
    page_size: pageSize,
    sort_by: filters.sortBy,
  };

  if (filters.timeRange && filters.timeRange !== "all") {
    queryParams.year = Number(filters.timeRange);
  }
  if (filters.tournament && filters.tournament !== "all") {
    if (!isNaN(Number(filters.tournament))) {
      queryParams.tournament_id = Number(filters.tournament);
    } else {
      queryParams.tournament = filters.tournament;
    }
  }
  if (filters.region && filters.region !== "all") {
    queryParams.region = filters.region;
  }
  if (filters.map && filters.map !== "all") {
    queryParams.map = filters.map;
  }
  if (filters.role && filters.role !== "all") {
    queryParams.role = filters.role;
  }
  if (debouncedSearch && debouncedSearch.trim()) {
    queryParams.search = debouncedSearch.trim();
  }

  const { data: apiData, isLoading, isFetching, isError } = useQuery<CompositionsListResponse>({
    queryKey: ["team-compositions", queryParams],
    queryFn: async () => {
      const { data } = await api.get<CompositionsListResponse>("/api/v1/stats/compositions", {
        params: queryParams,
      });
      return data;
    },
    staleTime: 60000,
    retry: 1,
  });

  const catalogData = apiData;

  const isLiveDb = !!apiData && !isError;

  useEffect(() => {
    if (isLiveDb) {
      setSourceStatus("comps", "live", {
        details: {
          en: "Queried live from Supabase PostgreSQL database",
          pt: "Consultado em tempo real do banco de dados Supabase PostgreSQL",
        },
      });
    } else if (isError) {
      setSourceStatus("comps", "mock", {
        details: {
          en: "API endpoint unavailable (404/offline) - using local simulated comps",
          pt: "Endpoint da API indisponível (404/offline) - usando comps simuladas locais",
        },
      });
    }
  }, [isLiveDb, isError, setSourceStatus]);

  const compositions = useMemo<TeamComposition[]>(() => {
    if (isLiveDb && apiData) {
      return apiData.items.map((c) => {
        const mappedAgents: AgentDetails[] = c.agents.map((a) => {
          const known = AGENTS_LOOKUP.get(a.name.toLowerCase());
          return {
            apiId: a.id,
            id: a.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
            name: a.name,
            role: a.role.charAt(0).toUpperCase() + a.role.slice(1).toLowerCase(),
            rolePt: getRolePt(a.role),
            assetPath: a.icon_url || known?.assetPath || getAgentCdnFallbackIcon(a.name),
            iconUrl: a.icon_url || known?.iconUrl || getAgentCdnFallbackIcon(a.name),
            portraitUrl: a.portrait_url || known?.portraitUrl || getAgentCdnFallbackPortrait(a.name),
            color: getRoleColor(a.role),
          } as unknown as AgentDetails;
        });

        return {
          id: c.id,
          name: c.name,
          agent_ids: c.agent_ids,
          agents: mappedAgents,
          pickRate: c.pick_rate,
          winRate: c.win_rate,
          matchesPlayed: c.matches_played,
          roundsWon: c.rounds_won,
          roundDiff: c.round_diff,
          atkWinRate: c.atk_win_rate,
          defWinRate: c.def_win_rate,
          bestMap: c.best_map || "Ascent",
          topTeams: c.top_teams || [],
          region: filters.region,
          regionLabel: filters.region === "all" ? "Global" : filters.region.toUpperCase(),
          tournamentId: filters.tournament,
          tournamentName:
            filters.tournament === "all"
              ? language === "pt"
                ? "Todos os Torneios"
                : "All Tournaments"
              : filters.tournament,
          archetype: c.archetype,
          synergyNotes:
            language === "pt"
              ? "Composição registrada oficialmente no banco de dados do VCT."
              : "Official composition recorded in the VCT database.",
        };
      });
    }

    // If 2026 or champions_2026 requested, return empty array as no matches exist yet
    if (filters.timeRange === "2026" || filters.tournament === "champions_2026") {
      return [];
    }

    // Mock fallback
    return getTopTeamCompositions({
      tournament: filters.tournament,
      region: filters.region,
      map: filters.map,
      role: filters.role,
      search: filters.search,
      timeRange: filters.timeRange,
      sortBy: filters.sortBy,
    });
  }, [isLiveDb, apiData, filters, language]);

  const statsSummary = useMemo(() => {
    if (isLiveDb && apiData?.summary) {
      const highestComp = compositions.find(
        (c) => c.id === apiData.summary.highest_win_comp?.id
      ) || (compositions.length > 0 ? [...compositions].sort((a, b) => b.winRate - a.winRate)[0] : null);

      return {
        totalComps: apiData.summary.total_comps,
        avgPickRate: apiData.summary.avg_pick_rate,
        avgWinRate: apiData.summary.avg_win_rate,
        highestWinComp: highestComp,
      };
    }

    const total = compositions.length;
    const avgPickRate =
      total > 0 ? (compositions.reduce((acc, c) => acc + c.pickRate, 0) / total).toFixed(1) : "0";
    const avgWinRate =
      total > 0 ? (compositions.reduce((acc, c) => acc + c.winRate, 0) / total).toFixed(1) : "0";
    const highestWinComp =
      compositions.length > 0
        ? [...compositions].sort((a, b) => b.winRate - a.winRate)[0]
        : null;

    return {
      totalComps: total,
      avgPickRate,
      avgWinRate,
      highestWinComp,
    };
  }, [isLiveDb, apiData, compositions]);

  const totalCompsCount =
    isLiveDb && catalogData?.summary?.total_comps
      ? catalogData.summary.total_comps
      : TOTAL_CATALOGED_COMPS_COUNT;

  // Total de comps que batem com os filtros atuais (não o tamanho da página)
  const filteredCompsCount =
    isLiveDb && apiData?.summary?.total_comps !== undefined
      ? apiData.summary.total_comps
      : compositions.length;

  const { data: apiTournaments } = useApiTournaments({ is_tracked: true });

  const dynamicTournaments = useMemo(() => {
    if (apiTournaments && apiTournaments.length > 0) {
      return [
        { id: "all", name: language === "pt" ? "Todos os Torneios" : "All Tournaments", year: "all" },
        ...apiTournaments.map((t) => ({ id: t.id, name: t.name, year: t.year })),
      ];
    }
    return TOURNAMENTS_LIST;
  }, [apiTournaments, language]);

  const hasActiveFilter = Boolean(
    (filters.timeRange && filters.timeRange !== "all") ||
      (filters.tournament && filters.tournament !== "all") ||
      (filters.region && filters.region !== "all") ||
      (filters.map && filters.map !== "all") ||
      (filters.role && filters.role !== "all") ||
      debouncedSearch.trim()
  );
  const maxAllowed = hasActiveFilter ? 100 : 20;
  const totalAvailable = Math.min(filteredCompsCount, maxAllowed);
  const canLoadMore = hasActiveFilter && pageSize < totalAvailable && compositions.length < maxAllowed;

  return {
    filters,
    compositions,
    totalCompsCount,
    filteredCompsCount,
    statsSummary,
    tournaments: dynamicTournaments,
    regions: REGIONS_LIST,
    maps: MAPS_LIST,
    roles: ROLE_OPTIONS,
    isLoading: isLoading || isFetching,
    isError,
    isLiveDb,
    canLoadMore,
    loadMoreComps: () => setPageSize((prev) => Math.min(100, prev + 20)),
    setTournamentFilter: (tournament: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, tournament }));
    },
    setRegionFilter: (region: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, region }));
    },
    setMapFilter: (map: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, map }));
    },
    setRoleFilter: (role: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, role }));
    },
    setTimeRangeFilter: (timeRange: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, timeRange }));
    },
    setSearchQuery: (search: string) => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, search }));
    },
    setSortBy: (sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff") => {
      setPageSize(20);
      setFilters((prev) => ({ ...prev, sortBy }));
    },
    resetFilters: () => {
      setPageSize(20);
      setDebouncedSearch("");
      setFilters({
        tournament: "all",
        region: "all",
        map: "all",
        role: "all",
        search: "",
        timeRange: "",
        sortBy: "pickRate",
      });
    },
  };
}
