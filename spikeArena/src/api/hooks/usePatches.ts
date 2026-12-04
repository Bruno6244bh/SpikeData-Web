import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  AgentPatchNoteResponse,
  PatchSummaryResponse,
  PaginatedResponse,
  ChangeType,
} from "@/api/types";
import { useDataSource } from "@/context/DataSourceContext";

export interface PatchFiltersState {
  patch: string;
  agent: string;
  changeType: "all" | ChangeType;
  search: string;
  page: number;
  pageSize: number;
}

export function usePatchSummaries() {
  return useQuery<PatchSummaryResponse[]>({
    queryKey: ["patches-summary"],
    queryFn: async () => {
      const { data } = await api.get<PatchSummaryResponse[]>("/api/v1/patches/summary");
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60000,
    retry: 1,
  });
}

export function useLatestPatchNotes() {
  return useQuery<AgentPatchNoteResponse[]>({
    queryKey: ["patches-latest"],
    queryFn: async () => {
      const { data } = await api.get<AgentPatchNoteResponse[]>("/api/v1/patches/latest");
      return Array.isArray(data) ? data : [];
    },
    staleTime: 60000,
    retry: 1,
  });
}

export function useAgentPatchNotesHistory(
  agentNameOrId: string | null,
  changeType?: ChangeType | null
) {
  return useQuery<AgentPatchNoteResponse[]>({
    queryKey: ["agent-patch-notes", agentNameOrId, changeType],
    queryFn: async () => {
      if (!agentNameOrId) return [];
      const params: Record<string, string | number> = { limit: 100 };
      if (changeType) params.change_type = changeType;

      const { data } = await api.get<AgentPatchNoteResponse[]>(
        `/api/v1/agents/${encodeURIComponent(agentNameOrId)}/patch-notes`,
        { params }
      );
      return Array.isArray(data) ? data : [];
    },
    enabled: Boolean(agentNameOrId),
    staleTime: 60000,
  });
}

export function usePatches() {
  const { setSourceStatus } = useDataSource();

  const [filters, setFilters] = useState<PatchFiltersState>({
    patch: "all",
    agent: "all",
    changeType: "all",
    search: "",
    page: 1,
    pageSize: 20,
  });

  const { data: summaries = [], isLoading: isSummariesLoading } =
    usePatchSummaries();

  // Lista única de agentes para o filtro
  const availableAgents = useMemo(() => {
    const set = new Set<string>();
    summaries.forEach((s) => {
      s.agents?.forEach((ag) => set.add(ag));
    });
    return Array.from(set).sort();
  }, [summaries]);

  // Lista de patches disponíveis ordenada
  const availablePatches = useMemo(() => {
    return summaries.map((s) => s.patch);
  }, [summaries]);

  const queryParams = useMemo(() => {
    const params: Record<string, string | number> = {
      page: filters.page,
      page_size: filters.pageSize,
    };
    if (filters.patch && filters.patch !== "all") {
      params.patch = filters.patch;
    }
    if (filters.agent && filters.agent !== "all") {
      params.agent = filters.agent;
    }
    if (filters.changeType && filters.changeType !== "all") {
      params.change_type = filters.changeType;
    }
    if (filters.search && filters.search.trim()) {
      params.search = filters.search.trim();
    }
    return params;
  }, [filters]);

  const {
    data: apiData,
    isLoading: isNotesLoading,
    isError,
    refetch,
  } = useQuery<PaginatedResponse<AgentPatchNoteResponse>>({
    queryKey: ["patches-list", queryParams],
    queryFn: async () => {
      const { data } = await api.get<PaginatedResponse<AgentPatchNoteResponse>>(
        "/api/v1/patches",
        { params: queryParams }
      );
      return data;
    },
    staleTime: 60000,
    retry: 1,
  });

  const isLiveDb = Boolean(apiData && !isError);

  useEffect(() => {
    if (isLiveDb) {
      setSourceStatus("patches", "live", {
        details: {
          en: "Live agent patch balance notes from database",
          pt: "Notas de atualização e balanceamento oficiais do banco de dados",
        },
      });
    } else if (isError) {
      setSourceStatus("patches", "offline", {
        details: {
          en: "API endpoint unavailable",
          pt: "Endpoint da API indisponível",
        },
      });
    }
  }, [isLiveDb, isError, setSourceStatus]);

  const patchNotesResponse = useMemo<PaginatedResponse<AgentPatchNoteResponse>>(() => {
    if (isLiveDb && apiData) {
      return apiData;
    }
    return {
      items: [],
      total: 0,
      page: filters.page,
      page_size: filters.pageSize,
      total_pages: 1,
    };
  }, [isLiveDb, apiData, filters.page, filters.pageSize]);

  // Patch summary ativo selecionado (ou o mais recente por padrão)
  const activeSummary = useMemo<PatchSummaryResponse | null>(() => {
    if (!summaries || summaries.length === 0) return null;
    if (filters.patch === "all") {
      return summaries[0] || null;
    }
    return summaries.find((s) => s.patch === filters.patch) || null;
  }, [summaries, filters.patch]);

  return {
    filters,
    summaries,
    activeSummary,
    availablePatches,
    availableAgents,
    notes: patchNotesResponse.items,
    total: patchNotesResponse.total,
    totalPages: patchNotesResponse.total_pages || Math.ceil(patchNotesResponse.total / filters.pageSize) || 1,
    page: patchNotesResponse.page,
    isLoading: isNotesLoading || isSummariesLoading,
    isError,
    isLiveDb,
    refetch,
    setPatchFilter: (patch: string) =>
      setFilters((prev) => ({ ...prev, patch, page: 1 })),
    setAgentFilter: (agent: string) =>
      setFilters((prev) => ({ ...prev, agent, page: 1 })),
    setChangeTypeFilter: (changeType: "all" | ChangeType) =>
      setFilters((prev) => ({ ...prev, changeType, page: 1 })),
    setSearchQuery: (search: string) =>
      setFilters((prev) => ({ ...prev, search, page: 1 })),
    setPage: (page: number) => setFilters((prev) => ({ ...prev, page })),
    resetFilters: () =>
      setFilters({
        patch: "all",
        agent: "all",
        changeType: "all",
        search: "",
        page: 1,
        pageSize: 20,
      }),
  };
}
