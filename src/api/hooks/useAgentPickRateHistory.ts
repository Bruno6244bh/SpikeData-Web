import { useEffect, useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentPickRateHistoryResponse } from "@/api/types";
import {
  getPickRateTimelineData,
  PATCH_TIMELINE_POINTS,
  type AgentPatchPickRatePoint,
} from "../mockPatchesData";
import { useDataSource } from "@/context/DataSourceContext";

export interface PatchTimelinePoint {
  patch: string;
  date: string;
  label: string;
}

const MOCK_TIMELINE_POINTS: PatchTimelinePoint[] = PATCH_TIMELINE_POINTS.map((p) => ({
  patch: p.patch,
  date: p.date,
  label: p.label,
}));

export function useAgentPickRateHistory(agents: string[]) {
  const { setSourceStatus } = useDataSource();
  const uniqueAgents = useMemo(() => Array.from(new Set(agents)), [agents]);

  const queries = useQueries({
    queries: uniqueAgents.map((agent) => ({
      queryKey: ["agent-pick-rate-history", agent],
      queryFn: async (): Promise<AgentPickRateHistoryResponse> => {
        const { data } = await api.get<AgentPickRateHistoryResponse>(
          "/api/v1/stats/agents/history",
          { params: { agent, limit_patches: 12 } }
        );
        return data;
      },
      staleTime: 1000 * 60 * 5,
      retry: 1,
      enabled: uniqueAgents.length > 0,
    })),
  });

  const isLive = queries.some((q) => (q.data?.patches?.length ?? 0) > 0);
  const isLoading = queries.some((q) => q.isLoading);
  const isError =
    uniqueAgents.length > 0 &&
    queries.every((q) => q.isError || (!q.isLoading && !(q.data?.patches?.length)));

  useEffect(() => {
    if (uniqueAgents.length === 0) return;
    if (isLive) {
      setSourceStatus("patchTimeline", "live", {
        endpoint: "/api/v1/stats/agents/history",
        details: {
          en: "Historical pick rate per patch aggregated from match data",
          pt: "Pick rate histórico por patch agregado a partir das partidas",
        },
      });
    } else if (isError) {
      setSourceStatus("patchTimeline", "mock", {
        endpoint: "/api/v1/stats/agents/history",
        details: {
          en: "History endpoint unavailable - using simulated pick rate curve",
          pt: "Endpoint de histórico indisponível - usando curva de pick rate simulada",
        },
      });
    }
  }, [isLive, isError, uniqueAgents.length, setSourceStatus]);

  const data = useMemo<AgentPatchPickRatePoint[]>(() => {
    if (!isLive) return getPickRateTimelineData();

    const map = new Map<string, AgentPatchPickRatePoint>();
    for (const q of queries) {
      const resp = q.data;
      if (!resp?.patches) continue;
      const filterName = (resp.agent_filter || "").toLowerCase();

      for (const patch of resp.patches) {
        if (!map.has(patch.patch)) {
          map.set(patch.patch, {
            patch: patch.patch,
            date: patch.date || "",
            patchLabel: `v${patch.patch}`,
          });
        }
        const point = map.get(patch.patch)!;
        const entry =
          patch.agents?.find((a) => a.agent?.name?.toLowerCase() === filterName) ||
          patch.agents?.[0];
        const name = entry?.agent?.name;
        if (name) {
          point[name] = Number(entry.pick_rate ?? 0);
        }
      }
    }

    const list = Array.from(map.values());
    list.sort((a, b) =>
      String(a.patch).localeCompare(String(b.patch), undefined, { numeric: true })
    );
    return list;
  }, [isLive, queries]);

  const timelinePoints = useMemo<PatchTimelinePoint[]>(() => {
    if (!isLive) return MOCK_TIMELINE_POINTS;
    return data.map((p) => ({
      patch: String(p.patch),
      date: String(p.date || ""),
      label: String(p.patchLabel),
    }));
  }, [isLive, data]);

  return { data, timelinePoints, isLive, isLoading, isError };
}
