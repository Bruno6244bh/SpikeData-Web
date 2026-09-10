import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  AgentPatchNoteResponse,
  PatchSummaryResponse,
  PaginatedResponse,
  ChangeType,
} from "@/api/types";
import {
  MOCK_PATCH_NOTES,
  MOCK_PATCH_SUMMARIES,
  getMockPatchNotes,
  getMockAgentPatchNotes,
} from "@/api/mockPatchesData";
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
      try {
        const { data } = await api.get<PatchSummaryResponse[]>("/api/v1/patches/summary");
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
        return MOCK_PATCH_SUMMARIES;
      } catch {
        return MOCK_PATCH_SUMMARIES;
      }
    },
    staleTime: 60000,
    retry: 1,
  });
}

export function useLatestPatchNotes() {
  return useQuery<AgentPatchNoteResponse[]>({
    queryKey: ["patches-latest"],
    queryFn: async () => {
      try {
        const { data } = await api.get<AgentPatchNoteResponse[]>("/api/v1/patches/latest");
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
        return MOCK_PATCH_NOTES.filter((n) => n.patch === "13.02");
      } catch {
        return MOCK_PATCH_NOTES.filter((n) => n.patch === "13.02");
      }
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
      try {
        const params: Record<string, string | number> = { limit: 100 };
        if (changeType) params.change_type = changeType;

        const { data } = await api.get<AgentPatchNoteResponse[]>(
          `/api/v1/agents/${encodeURIComponent(agentNameOrId)}/patch-notes`,
          { params }
        );
        if (Array.isArray(data)) {
          return data;
        }
        return getMockAgentPatchNotes(agentNameOrId, changeType);
      } catch {
        return getMockAgentPatchNotes(agentNameOrId, changeType);
      }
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

  const { data: summaries = MOCK_PATCH_SUMMARIES, isLoading: isSummariesLoading } =
    usePatchSummaries();

  // Lista única de agentes para o filtro
  const availableAgents = useMemo(() => {
    const set = new Set<string>();
    summaries.forEach((s) => {
      s.agents?.forEach((ag) => set.add(ag));
    });
    // Adiciona agentes de fallback se necessário
    MOCK_PATCH_NOTES.forEach((n) => set.add(n.agent));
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
    } else {
      setSourceStatus("patches", "mock", {
        details: {
          en: "Simulated patch notes (API endpoint awaiting deployment or offline)",
          pt: "Notas de patch simuladas (aguardando deploy ou API offline)",
        },
      });
    }
  }, [isLiveDb, setSourceStatus]);

  const patchNotesResponse = useMemo<PaginatedResponse<AgentPatchNoteResponse>>(() => {
    if (isLiveDb && apiData) {
      return apiData;
    }
    return getMockPatchNotes({
      patch: filters.patch,
      agent: filters.agent,
      change_type: filters.changeType,
      search: filters.search,
      page: filters.page,
      page_size: filters.pageSize,
    });
  }, [isLiveDb, apiData, filters]);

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
    isLiveDb,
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
