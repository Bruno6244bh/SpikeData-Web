import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentStatsItem, AgentStatsListResponse } from "@/api/types";
import { getCalculatedAgentStats } from "../mockAgentsData";
import type { AgentRole, AgentStatMetrics } from "../mockAgentsData";
import { getAgentCdnFallbackIcon, getAgentCdnFallbackPortrait } from "@/lib/assets";
import { useDataSource } from "@/context/DataSourceContext";

export interface FilterState {
  role: string;
  map: string;
  tournament: string;
  region: string;
  search: string;
  timeRange: string;
}

function getRoleColor(role: string): string {
  switch (role.toLowerCase()) {
    case "duelist":
      return "#ff7300";
    case "initiator":
      return "#38bdf8";
    case "controller":
      return "#a855f7";
    case "sentinel":
      return "#facc15";
    default:
      return "#ff4655";
  }
}

function toAgentMetrics(item: AgentStatsItem): AgentStatMetrics {
  const role = (item.role ? item.role.charAt(0).toUpperCase() + item.role.slice(1).toLowerCase() : "Duelist") as AgentRole;
  const agentId = item.agent_id || item.agentId || item.name.toLowerCase();
  const iconUrl = item.icon_url || item.iconUrl || getAgentCdnFallbackIcon(item.name);
  const portraitUrl = item.portrait_url || item.portraitUrl || getAgentCdnFallbackPortrait(item.name);

  return {
    apiId: item.id,
    agentId,
    name: item.name,
    role,
    rolePt: item.role_pt || item.rolePt || role,
    portraitUrl,
    iconUrl,
    assetPath: iconUrl,
    accentColor: getRoleColor(role),
    pickRate: Number(item.pick_rate ?? item.pickRate ?? 0),
    winRate: Number(item.win_rate ?? item.winRate ?? 0),
    totalMatches: Number(item.total_matches ?? item.totalMatches ?? 0),
    kdRatio: Number(item.kd_ratio ?? item.kdRatio ?? 0),
    acs: Math.round(Number(item.acs ?? 0)),
    killsPerRound: Number(item.kills_per_round ?? item.killsPerRound ?? 0),
    firstKillsPerRound: Number(item.first_kills_per_round ?? item.firstKillsPerRound ?? 0),
    kastPercent: Number(item.kast_percent ?? item.kastPercent ?? 0),
    clutchPercent: Number(item.clutch_percent ?? item.clutchPercent ?? 0),
    atkWinRate: Number(item.atk_win_rate ?? item.atkWinRate ?? 0),
    defWinRate: Number(item.def_win_rate ?? item.defWinRate ?? 0),
    topPlayer: "—",
    mostPlayedMap: item.most_played_map || item.mostPlayedMap || "—",
  };
}

export function useAgentsStats() {
  const { setSourceStatus } = useDataSource();
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || searchParams.get("q") || "";

  const [filters, setFilters] = useState<FilterState>({
    role: "all",
    map: "all",
    tournament: "all",
    region: "all",
    search: urlSearch,
    timeRange: "1m",
  });

  useEffect(() => {
    const q = searchParams.get("search") || searchParams.get("q");
    if (q !== null && q !== undefined) {
      setFilters((prev) => ({ ...prev, search: q }));
    }
  }, [searchParams]);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {};

    if (filters.role && filters.role !== "all") params.role = filters.role;
    if (filters.map && filters.map !== "all") params.map = filters.map;
    if (filters.region && filters.region !== "all") params.region = filters.region;

    if (filters.tournament && filters.tournament !== "all") {
      const numericId = Number(filters.tournament);
      if (!isNaN(numericId) && String(numericId) === filters.tournament) {
        params.tournament_id = numericId;
      } else {
        params.tournament = filters.tournament;
      }
    }

    if (/^\d{4}$/.test(filters.timeRange)) {
      params.year = Number(filters.timeRange);
    }

    if (filters.search && filters.search.trim()) {
      params.search = filters.search.trim();
    }

    return params;
  }, [filters]);

  const { data: apiData, isLoading, isError } = useQuery<AgentStatsListResponse>({
    queryKey: ["stats-agents", queryParams],
    queryFn: async () => {
      const { data } = await api.get<AgentStatsListResponse>("/api/v1/stats/agents", {
        params: queryParams,
      });
      return data;
    },
    staleTime: 60000,
    retry: 1,
  });

  const isLiveDb = Boolean(apiData && !isError && Array.isArray(apiData.items));

  useEffect(() => {
    if (isLiveDb) {
      setSourceStatus("agentsStats", "live", {
        endpoint: "/api/v1/stats/agents",
        details: {
          en: "Live individual agent aggregation from match database",
          pt: "Agregação individual de agentes em tempo real do banco de partidas",
        },
      });
    } else if (isError) {
      setSourceStatus("agentsStats", "mock", {
        endpoint: "/api/v1/stats/agents",
        details: {
          en: "API endpoint unavailable - using simulated in-memory agent stats",
          pt: "Endpoint da API indisponível - usando estatísticas simuladas de agentes",
        },
      });
    }
  }, [isLiveDb, isError, setSourceStatus]);

  const agentStats = useMemo<AgentStatMetrics[]>(() => {
    if (isLiveDb && apiData?.items) {
      return apiData.items.map(toAgentMetrics).sort((a, b) => b.pickRate - a.pickRate);
    }
    return getCalculatedAgentStats(
      filters.role,
      filters.map,
      filters.tournament,
      filters.region,
      filters.timeRange
    );
  }, [isLiveDb, apiData, filters]);

  return {
    filters,
    setFilters,
    agentStats,
    isLoading,
    isError,
    isLiveDb,
    setRoleFilter: (role: string) => setFilters((prev) => ({ ...prev, role })),
    setMapFilter: (map: string) => setFilters((prev) => ({ ...prev, map })),
    setTournamentFilter: (tournament: string) => setFilters((prev) => ({ ...prev, tournament })),
    setRegionFilter: (region: string) => setFilters((prev) => ({ ...prev, region })),
    setTimeRangeFilter: (timeRange: string) => setFilters((prev) => ({ ...prev, timeRange })),
    setSearchQuery: (search: string) => setFilters((prev) => ({ ...prev, search })),
    resetFilters: () =>
      setFilters({
        role: "all",
        map: "all",
        tournament: "all",
        region: "all",
        search: "",
        timeRange: "1m",
      }),
  };
}
