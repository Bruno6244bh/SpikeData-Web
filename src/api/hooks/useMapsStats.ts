import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import {
  getCalculatedMapStats,
  PRO_TEAMS_LIST,
  type MapMetrics,
  type MapFilterState,
  type ProTeamItem,
} from "../mockMapsData";
import { useApiTeams } from "./useApiTeams";
import { deriveRegionFromCountry } from "@/lib/constants";
import { useDataSource } from "@/context/DataSourceContext";

export interface MapFiltersState extends MapFilterState {}

export interface MapsStatsSummary {
  totalMaps: number;
  mostPickedMap: MapMetrics | null;
  mostBannedMap: MapMetrics | null;
  mostDeciderMap: MapMetrics | null;
  avgPickRate: string;
  avgBanRate: string;
  avgDeciderRate: string;
  totalMatchesSum: number;
}

export function useMapsStats() {
  const { setSourceStatus } = useDataSource();
  const { data: apiTeams } = useApiTeams({ page_size: 100 });
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || searchParams.get("q") || "";

  const [filters, setFilters] = useState<MapFiltersState>({
    year: "2026",
    tournament: "all",
    region: "all",
    team: "all",
    search: urlSearch,
    sortBy: "pickRate",
  });

  useEffect(() => {
    const q = searchParams.get("search") || searchParams.get("q");
    if (q !== null && q !== undefined) {
      setFilters((prev) => ({ ...prev, search: q }));
    }
  }, [searchParams]);

  const queryParams: Record<string, string | number> = {
    sort_by: filters.sortBy,
  };

  if (filters.year && filters.year !== "all") {
    queryParams.year = Number(filters.year);
  }
  if (filters.tournament && filters.tournament !== "all") {
    queryParams.tournament = filters.tournament;
  }
  if (filters.region && filters.region !== "all") {
    queryParams.region = filters.region;
  }
  if (filters.team && filters.team !== "all") {
    queryParams.team = filters.team;
  }
  if (filters.search && filters.search.trim()) {
    queryParams.search = filters.search.trim();
  }

  const { data: apiData, isLoading, isFetching, isError } = useQuery<{ items: MapMetrics[] }>({
    queryKey: ["maps-pick-ban-stats", queryParams],
    queryFn: async () => {
      const { data } = await api.get<{ items: MapMetrics[] }>("/api/v1/stats/maps", {
        params: queryParams,
      });
      return data;
    },
    staleTime: 60000,
    retry: 1,
  });

  const isLiveDb = !!apiData && !isError;

  useEffect(() => {
    if (isLiveDb) {
      setSourceStatus("mapsStats", "live", {
        details: {
          en: "Queried live map picks and bans from Supabase database",
          pt: "Consultado em tempo real taxas de picks e bans do banco Supabase",
        },
      });
    } else if (isError) {
      setSourceStatus("mapsStats", "mock", {
        details: {
          en: "API endpoint unavailable (404/offline) - using calculated competitive VCT map stats",
          pt: "Endpoint da API indisponível - usando cálculo competitivo de mapas do VCT",
        },
      });
    }
  }, [isLiveDb, isError, setSourceStatus]);

  // All tracked teams, live from the API when available (falls back to static list)
  const allTeams = useMemo<ProTeamItem[]>(() => {
    if (apiTeams && apiTeams.length > 0) {
      return apiTeams.map((team) => ({
        id: team.name,
        name: team.name,
        tag: team.tag || team.name.slice(0, 3).toUpperCase(),
        region: deriveRegionFromCountry(team.country) || "americas",
      }));
    }
    return PRO_TEAMS_LIST;
  }, [apiTeams]);

  // Available teams filtered by active region
  const availableTeams = useMemo<ProTeamItem[]>(() => {
    if (!filters.region || filters.region === "all") {
      return allTeams;
    }
    return allTeams.filter((t) => t.region === filters.region);
  }, [allTeams, filters.region]);

  const maps = useMemo<MapMetrics[]>(() => {
    if (isLiveDb && apiData?.items && Array.isArray(apiData.items)) {
      const blocked = new Set([
        "district",
        "kasbah",
        "drift",
        "piazza",
        "glitch",
        "the range",
        "basic training",
      ]);
      return apiData.items.filter((m) => {
        const n = (m.name || "").trim().toLowerCase();
        return n && !blocked.has(n) && !n.startsWith("skirmish") && !n.endsWith(" is");
      });
    }
    return getCalculatedMapStats(filters);
  }, [isLiveDb, apiData, filters]);

  const summary = useMemo<MapsStatsSummary>(() => {
    if (maps.length === 0) {
      return {
        totalMaps: 0,
        mostPickedMap: null,
        mostBannedMap: null,
        mostDeciderMap: null,
        avgPickRate: "0",
        avgBanRate: "0",
        avgDeciderRate: "0",
        totalMatchesSum: 0,
      };
    }

    const mostPicked = [...maps].sort((a, b) => b.pickRate - a.pickRate)[0] || null;
    const mostBanned = [...maps].sort((a, b) => b.banRate - a.banRate)[0] || null;
    const mostDecider = [...maps].sort((a, b) => b.deciderCount - a.deciderCount)[0] || null;

    const totalPickSum = maps.reduce((acc, m) => acc + m.pickRate, 0);
    const totalBanSum = maps.reduce((acc, m) => acc + m.banRate, 0);
    const totalDeciderSum = maps.reduce((acc, m) => acc + m.deciderRate, 0);
    const totalMatchesSum = maps.reduce((acc, m) => acc + m.totalMatches, 0);

    return {
      totalMaps: maps.length,
      mostPickedMap: mostPicked,
      mostBannedMap: mostBanned,
      mostDeciderMap: mostDecider,
      avgPickRate: (totalPickSum / maps.length).toFixed(1),
      avgBanRate: (totalBanSum / maps.length).toFixed(1),
      avgDeciderRate: (totalDeciderSum / maps.length).toFixed(1),
      totalMatchesSum,
    };
  }, [maps]);

  const handleRegionChange = (region: string) => {
    setFilters((prev) => {
      // If the currently selected team doesn't belong to the new region, reset team to "all"
      let newTeam = prev.team;
      if (region !== "all" && prev.team !== "all") {
        const teamObj = allTeams.find((t) => t.id === prev.team);
        if (teamObj && teamObj.region !== region) {
          newTeam = "all";
        }
      }
      return { ...prev, region, team: newTeam };
    });
  };

  const handleYearChange = (year: string) => {
    setFilters((prev) => ({
      ...prev,
      year,
      // When year changes, reset tournament filter to "all"
      tournament: "all",
    }));
  };

  return {
    filters,
    maps,
    summary,
    availableTeams,
    isLoading: isLoading || isFetching,
    isError,
    isLiveDb,
    setYearFilter: handleYearChange,
    setTournamentFilter: (tournament: string) => setFilters((prev) => ({ ...prev, tournament })),
    setRegionFilter: handleRegionChange,
    setTeamFilter: (team: string) => setFilters((prev) => ({ ...prev, team })),
    setSearchQuery: (search: string) => setFilters((prev) => ({ ...prev, search })),
    setSortBy: (sortBy: MapFilterState["sortBy"]) => setFilters((prev) => ({ ...prev, sortBy })),
    resetFilters: () =>
      setFilters({
        year: "2026",
        tournament: "all",
        region: "all",
        team: "all",
        search: "",
        sortBy: "pickRate",
      }),
  };
}
