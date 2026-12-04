import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentResponse, MapResponse, PaginatedResponse } from "@/api/types";
import { MAPS_LIST } from "@/api/mockAgentsData";

export function useApiAgents(params?: { role?: string; is_active?: boolean; page?: number; page_size?: number }) {
  return useQuery<PaginatedResponse<AgentResponse>>({
    queryKey: ["api-agents", params],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/agents", { params });
      return data;
    },
  });
}

export function useApiMaps(params?: { is_active?: boolean; page?: number; page_size?: number }) {
  return useQuery<PaginatedResponse<MapResponse>>({
    queryKey: ["api-maps", params],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/maps", { params });
      const competitiveCodes = new Set(MAPS_LIST.map((m) => m.code.toLowerCase()));
      const filteredItems = (data.items || []).filter((m: MapResponse) =>
        competitiveCodes.has((m.code || m.name || "").toLowerCase())
      );
      return {
        ...data,
        items: filteredItems,
        total: filteredItems.length,
      };
    },
  });
}
