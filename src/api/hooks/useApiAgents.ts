import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentResponse, MapResponse, PaginatedResponse } from "@/api/types";
import { VALORANT_AGENTS, MAPS_LIST } from "@/api/mockAgentsData";

export function useApiAgents(params?: { role?: string; is_active?: boolean; page?: number; page_size?: number }) {
  return useQuery<PaginatedResponse<AgentResponse>>({
    queryKey: ["api-agents", params],
    queryFn: async () => {
      try {
        const { data } = await api.get("/api/v1/agents", { params });
        return data;
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching agents from API, using fallback catalog:", err);
        return {
          items: VALORANT_AGENTS.map((a) => ({
            id: a.apiId,
            name: a.name,
            role: a.role.toLowerCase(),
            icon_url: a.assetPath,
            is_active: true,
          })),
          total: VALORANT_AGENTS.length,
          page: 1,
          page_size: 50,
          total_pages: 1,
        };
      }
    },
  });
}

export function useApiMaps(params?: { is_active?: boolean; page?: number; page_size?: number }) {
  return useQuery<PaginatedResponse<MapResponse>>({
    queryKey: ["api-maps", params],
    queryFn: async () => {
      try {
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
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching maps from API, using fallback catalog:", err);
        const mapItems = MAPS_LIST.filter((m) => m.id !== "all");
        return {
          items: mapItems.map((m) => ({
            id: m.apiId,
            name: m.name,
            code: m.code,
            image_url: m.assetPath,
            is_active: true,
          })),
          total: mapItems.length,
          page: 1,
          page_size: 50,
          total_pages: 1,
        };
      }
    },
  });
}
