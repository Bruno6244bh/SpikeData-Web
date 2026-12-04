import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { TeamResponse } from "@/api/types";

const PAGE_SIZE = 100;
const MAX_PAGES = 10;

export function useApiTeams(params?: { page_size?: number }) {
  const pageSize = params?.page_size ?? PAGE_SIZE;

  return useQuery<TeamResponse[]>({
    queryKey: ["api-teams", pageSize],
    queryFn: async (): Promise<TeamResponse[]> => {
      const all: TeamResponse[] = [];
      let page = 1;
      let totalPages = 1;

      try {
        do {
          const { data } = await api.get("/api/v1/teams", {
            params: { page, page_size: pageSize },
          });
          const items = Array.isArray(data?.items) ? (data.items as TeamResponse[]) : [];
          all.push(...items);

          const total = Number(data?.total ?? all.length);
          totalPages = Number(data?.total_pages ?? Math.ceil(total / pageSize)) || 1;
          page += 1;
        } while (page <= totalPages && page <= MAX_PAGES);
      } catch (err) {
        console.warn("[SpikeData API] Fail fetching teams from API:", err);
        return all;
      }

      return all;
    },
    staleTime: 1000 * 60 * 10,
  });
}
