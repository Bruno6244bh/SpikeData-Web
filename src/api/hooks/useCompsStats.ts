import { useState, useMemo } from "react";
import {
  getTopTeamCompositions,
  TOURNAMENTS_LIST,
  REGIONS_LIST,
  MAPS_LIST,
  ROLE_OPTIONS,
} from "../mockAgentsData";
import type { TeamComposition } from "../mockAgentsData";

export interface CompFiltersState {
  tournament: string;
  region: string;
  map: string;
  role: string;
  search: string;
  sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff";
}

export function useCompsStats() {
  const [filters, setFilters] = useState<CompFiltersState>({
    tournament: "all",
    region: "all",
    map: "all",
    role: "all",
    search: "",
    sortBy: "pickRate",
  });

  const compositions = useMemo<TeamComposition[]>(() => {
    return getTopTeamCompositions({
      tournament: filters.tournament,
      region: filters.region,
      map: filters.map,
      role: filters.role,
      search: filters.search,
      sortBy: filters.sortBy,
    });
  }, [filters]);

  const statsSummary = useMemo(() => {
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
  }, [compositions]);

  return {
    filters,
    compositions,
    statsSummary,
    tournaments: TOURNAMENTS_LIST,
    regions: REGIONS_LIST,
    maps: MAPS_LIST,
    roles: ROLE_OPTIONS,
    setTournamentFilter: (tournament: string) => setFilters((prev) => ({ ...prev, tournament })),
    setRegionFilter: (region: string) => setFilters((prev) => ({ ...prev, region })),
    setMapFilter: (map: string) => setFilters((prev) => ({ ...prev, map })),
    setRoleFilter: (role: string) => setFilters((prev) => ({ ...prev, role })),
    setSearchQuery: (search: string) => setFilters((prev) => ({ ...prev, search })),
    setSortBy: (sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff") => setFilters((prev) => ({ ...prev, sortBy })),
    resetFilters: () =>
      setFilters({
        tournament: "all",
        region: "all",
        map: "all",
        role: "all",
        search: "",
        sortBy: "pickRate",
      }),
  };
}
