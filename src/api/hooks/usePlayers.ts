import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  PaginatedResponse,
  PlayerRankingItem,
  PlayerAggregatedStatsResponse,
  PlayerResponse,
} from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";
import { MOCK_PLAYERS_RANKING } from "@/api/mockPlayersData";

export interface UsePlayersFilters {
  search: string;
  region: "all" | "Americas" | "EMEA" | "Pacific" | "China";
  role: "all" | "Duelist" | "Initiator" | "Controller" | "Sentinel";
  sortBy: "rating" | "acs" | "kd" | "maps_played";
  sortDirection: "asc" | "desc";
  page: number;
  pageSize: number;
}

const REGION_COUNTRIES: Record<string, string[]> = {
  Americas: ["BRAZIL", "USA", "CANADA", "ARGENTINA", "CHILE", "UNITED STATES"],
  EMEA: ["FINLAND", "RUSSIA", "TURKEY", "SWEDEN", "UNITED KINGDOM", "FRANCE", "SPAIN", "POLAND", "UKRAINE", "GERMANY"],
  Pacific: ["SOUTH KOREA", "JAPAN", "SINGAPORE", "PHILIPPINES", "INDONESIA", "THAILAND", "INDIA"],
  China: ["CHINA"],
};

function mapAggregatedStatsToRankingItem(stat: PlayerAggregatedStatsResponse): PlayerRankingItem {
  const country = stat.player?.country || null;

  return {
    id: stat.player?.id || stat.player_id,
    vlr_id: stat.player?.vlr_id || String(stat.player?.id || stat.player_id),
    ign: stat.player?.ign || `Player #${stat.player_id}`,
    real_name: stat.player?.real_name || null,
    country,
    photo_url: stat.player?.photo_url || null,
    team: null,
    role: "—",
    rating: Number((stat.avg_rating ?? 0).toFixed(2)),
    acs: Math.round(stat.avg_acs ?? 0),
    kd: Number((stat.avg_kd_ratio ?? 0).toFixed(2)),
    hs_percent: Number((stat.avg_hs_percent ?? 0).toFixed(1)),
    adr: Math.round(stat.avg_adr ?? 0),
    maps_played: stat.maps_played ?? 0,
  };
}

export function usePlayers() {
  const { setSourceStatus } = useDataSource();

  const [filters, setFilters] = useState<UsePlayersFilters>({
    search: "",
    region: "all",
    role: "all",
    sortBy: "rating",
    sortDirection: "desc",
    page: 1,
    pageSize: 10,
  });

  // Mapeamento de ordenação para a API
  const apiSortKey = useMemo(() => {
    switch (filters.sortBy) {
      case "rating":
        return "rating";
      case "acs":
        return "acs";
      case "kd":
        return "kd_ratio";
      case "maps_played":
        return "rating";
      default:
        return "rating";
    }
  }, [filters.sortBy]);

  // Query principal no ranking agregado real da API (/stats/players)
  const statsQuery = useQuery<PaginatedResponse<PlayerAggregatedStatsResponse>>({
    queryKey: ["stats-players-leaderboard", apiSortKey, "weekly"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/stats/players", {
        params: {
          page: 1,
          page_size: 100, // Top 100 jogadores com estatísticas reais do banco
          sort_by: apiSortKey,
          min_maps: 1,
          weekly: true, // Desempenho semanal (fallback: última semana com jogos)
        },
      });
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // Query secundária para busca ativa por nickname
  const searchQuery = useQuery<PaginatedResponse<PlayerResponse>>({
    queryKey: ["players-search-active", filters.search],
    queryFn: async () => {
      if (!filters.search.trim()) return { items: [], total: 0, page: 1, page_size: 20 };
      const { data } = await api.get("/api/v1/players", {
        params: {
          ign: filters.search.trim(),
          page: 1,
          page_size: 20,
        },
      });
      return data;
    },
    enabled: filters.search.trim().length > 0,
    staleTime: 1000 * 60 * 3,
  });

  // Atualiza status no DataSourceContext
  useEffect(() => {
    if (statsQuery.isLoading) return;
    const isLive = !statsQuery.isError && Boolean(statsQuery.data?.items?.length);
    if (isLive && statsQuery.data) {
      setSourceStatus("players", "live", {
        name: { en: "Players Global Leaderboard", pt: "Ranking Global de Jogadores" },
        module: { en: "Players Hub", pt: "Hub de Atletas" },
        details: {
          en: `Live database leaderboard: ${statsQuery.data.total || statsQuery.data.items.length} registered pro players from database`,
          pt: `Ranking oficial ao vivo: ${statsQuery.data.total || statsQuery.data.items.length} pro players registrados no banco VCT`,
        },
      });
    } else {
      setSourceStatus("players", "mock", {
        name: { en: "Players Directory", pt: "Diretório de Jogadores" },
        module: { en: "Players Hub", pt: "Hub de Atletas" },
        details: {
          en: "API offline or unauthorized — using local fallback leaderboard (MOCK_PLAYERS_RANKING)",
          pt: "API indisponível — usando classificação simulada local (MOCK_PLAYERS_RANKING)",
        },
      });
    }
  }, [statsQuery.data, statsQuery.isError, statsQuery.isLoading, setSourceStatus]);

  // Lista vinda da API com fallback transparente para MOCK_PLAYERS_RANKING
  const allPlayers = useMemo<PlayerRankingItem[]>(() => {
    let list: PlayerRankingItem[] = [];

    // 1. Dados reais da API (/stats/players) ou fallback MOCK_PLAYERS_RANKING
    if (statsQuery.data?.items && statsQuery.data.items.length > 0) {
      list = statsQuery.data.items.map(mapAggregatedStatsToRankingItem);
    } else if (!statsQuery.isLoading) {
      list = [...MOCK_PLAYERS_RANKING];
    }

    // 2. Se houver busca por texto e a rota de busca retornou atletas não listados no top 100
    if (searchQuery.data?.items && searchQuery.data.items.length > 0) {
      const existingIds = new Set(list.map((p) => String(p.id)));
      const existingVlrs = new Set(list.map((p) => String(p.vlr_id)));

      for (const p of searchQuery.data.items) {
        const idStr = String(p.id);
        const vlrStr = String(p.vlr_id || "");
        if (!existingIds.has(idStr) && (!vlrStr || !existingVlrs.has(vlrStr))) {
          list.push({
            id: p.id,
            vlr_id: p.vlr_id || String(p.id),
            ign: p.ign,
            real_name: p.real_name,
            country: p.country,
            photo_url: p.photo_url,
            team: null,
            role: "—",
            rating: 0,
            acs: 0,
            kd: 0,
            hs_percent: 0,
            adr: 0,
            maps_played: 0,
          });
        }
      }
    }

    // 3. Filtragem por busca
    if (filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.ign.toLowerCase().includes(q) ||
          (p.real_name && p.real_name.toLowerCase().includes(q)) ||
          (p.country && p.country.toLowerCase().includes(q))
      );
    }

    // 4. Filtragem por região
    if (filters.region !== "all") {
      const targetCountries = REGION_COUNTRIES[filters.region] || [];
      list = list.filter((p) => {
        if (p.country && targetCountries.includes(p.country.toUpperCase())) return true;
        return false;
      });
    }

    // 5. Ordenação
    list.sort((a, b) => {
      const valA = a[filters.sortBy] ?? 0;
      const valB = b[filters.sortBy] ?? 0;
      return filters.sortDirection === "desc" ? valB - valA : valA - valB;
    });

    return list;
  }, [
    statsQuery.data,
    statsQuery.isLoading,
    searchQuery.data,
    filters.search,
    filters.region,
    filters.sortBy,
    filters.sortDirection,
  ]);

  // Paginação no client
  const paginatedPlayers = useMemo(() => {
    const start = (filters.page - 1) * filters.pageSize;
    return allPlayers.slice(start, start + filters.pageSize);
  }, [allPlayers, filters.page, filters.pageSize]);

  const totalPages = Math.ceil(allPlayers.length / filters.pageSize) || 1;

  // Top 3 destaques calculados puramente a partir dos dados reais da API
  const spotlights = useMemo(() => {
    if (allPlayers.length === 0) {
      return { topRating: null, topAcs: null, topKd: null };
    }

    const eligible = allPlayers.filter((p) => p.maps_played >= 1);
    const pool = eligible.length >= 3 ? eligible : allPlayers;

    const byRating = [...pool].sort((a, b) => b.rating - a.rating)[0];
    const byAcs = [...pool].sort((a, b) => b.acs - a.acs)[0];
    const byKd = [...pool].sort((a, b) => b.kd - a.kd)[0];

    return {
      topRating: byRating || null,
      topAcs: byAcs || null,
      topKd: byKd || null,
    };
  }, [allPlayers]);

  const setSearch = (search: string) => setFilters((prev) => ({ ...prev, search, page: 1 }));
  const setRegion = (region: UsePlayersFilters["region"]) => setFilters((prev) => ({ ...prev, region, page: 1 }));
  const setRole = (role: UsePlayersFilters["role"]) => setFilters((prev) => ({ ...prev, role, page: 1 }));
  const setSortBy = (sortBy: UsePlayersFilters["sortBy"]) =>
    setFilters((prev) => ({
      ...prev,
      sortBy,
      sortDirection: prev.sortBy === sortBy && prev.sortDirection === "desc" ? "asc" : "desc",
    }));
  const setPage = (page: number) => setFilters((prev) => ({ ...prev, page }));
  const resetFilters = () =>
    setFilters({
      search: "",
      region: "all",
      role: "all",
      sortBy: "rating",
      sortDirection: "desc",
      page: 1,
      pageSize: 10,
    });

  return {
    players: paginatedPlayers,
    totalCount: allPlayers.length,
    totalPages,
    filters,
    spotlights,
    isLoading: statsQuery.isLoading,
    isError: statsQuery.isError,
    setSearch,
    setRegion,
    setRole,
    setSortBy,
    setPage,
    resetFilters,
  };
}
