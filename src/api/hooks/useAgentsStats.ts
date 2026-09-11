import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getCalculatedAgentStats,
  getTopTeamCompositions,
  VALORANT_AGENTS,
} from "../mockAgentsData";
import type { AgentStatMetrics, TeamComposition } from "../mockAgentsData";

export interface FilterState {
  role: string;
  map: string;
  tournament: string;
  region: string;
  search: string;
  timeRange: string;
}

export function useAgentsStats() {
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

  const agentStats = useMemo<AgentStatMetrics[]>(() => {
    const list = getCalculatedAgentStats(
      filters.role,
      filters.map,
      filters.tournament,
      filters.region,
      filters.timeRange
    );
    if (!filters.search.trim()) return list;
    const q = filters.search.toLowerCase();
    return list.filter((a) => a.name.toLowerCase().includes(q) || a.rolePt.toLowerCase().includes(q));
  }, [filters]);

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
