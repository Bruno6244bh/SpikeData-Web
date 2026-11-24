import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import {
  getCalculatedAgentStats,
  getTopTeamCompositions,
  VALORANT_AGENTS,
} from "../mockAgentsData";
import type { AgentStatMetrics, TeamComposition } from "../mockAgentsData";
import { useDataSource } from "@/context/DataSourceContext";

export interface FilterState {
  role: string;
  map: string;
  tournament: string;
  region: string;
  search: string;
  timeRange: string;
}

interface AgentStatsApiResponse {
  items?: AgentStatMetrics[];
  total_matches_analyzed?: number;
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

  const { data: apiData, isLoading, isError } = useQuery<AgentStatsApiResponse>({
    queryKey: ["agents-stats", filters.role, filters.map, filters.tournament, filters.region, filters.timeRange],
    staleTime: 60000,
    retry: 1,
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (filters.role !== "all") params.role = filters.role;
      if (filters.map !== "all") params.map = filters.map;
      if (filters.tournament !== "all") params.tournament = filters.tournament;
      if (filters.region !== "all") params.region = filters.region;
      if (filters.timeRange) params.time_range = filters.timeRange;

      const { data } = await api.get<AgentStatsApiResponse>("/api/v1/stats/agents", { params });
      return data;
    },
  });

  const isLiveDb = Boolean(apiData?.items && apiData.items.length > 0 && !isError);

  useEffect(() => {
    if (isLiveDb) {
      setSourceStatus("agents", "live", {
        details: {
          en: "Agent stats aggregated live from Supabase match data",
          pt: "Estatísticas de agentes agregadas em tempo real do Supabase",
        },
      });
    } else if (isError) {
      setSourceStatus("agents", "mock", {
        details: {
          en: "API offline - using fallback agent stats",
          pt: "API offline - usando estatísticas simuladas de agentes",
        },
      });
    }
  }, [isLiveDb, isError, setSourceStatus]);

  const agentStats = useMemo<AgentStatMetrics[]>(() => {
    const baseList = isLiveDb && apiData?.items
      ? apiData.items
      : getCalculatedAgentStats(
          filters.role,
          filters.map,
          filters.tournament,
          filters.region,
          filters.timeRange
        );

    if (!filters.search.trim()) return baseList;
    const q = filters.search.toLowerCase();
    return baseList.filter(
      (a) => a.name.toLowerCase().includes(q) || (a.rolePt || "").toLowerCase().includes(q)
    );
  }, [isLiveDb, apiData, filters]);

  const teamCompositions = useMemo<TeamComposition[]>(() => {
    return getTopTeamCompositions(filters.role, filters.map, filters.tournament, filters.region);
  }, [filters]);

  const allRosterAgents = useMemo(() => {
    return VALORANT_AGENTS.filter((agent) => {
      if (filters.role !== "all" && agent.role !== filters.role) {
        return false;
      }
      if (filters.search.trim()) {
        const q = filters.search.toLowerCase();
        return agent.name.toLowerCase().includes(q) || agent.rolePt.toLowerCase().includes(q);
      }
      return true;
    });
  }, [filters.role, filters.search]);

  return {
    filters,
    setFilters,
    agentStats,
    teamCompositions,
    allRosterAgents,
    isLoading,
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
