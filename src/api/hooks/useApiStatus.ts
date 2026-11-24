import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";

export function useApiStatus() {
  return useQuery<boolean>({
    queryKey: ["stats-overview-status"],
    queryFn: async () => {
      try {
        const res = await api.get("/api/v1/stats/overview");
        return res.status === 200;
      } catch {
        try {
          const fallbackRes = await api.get("/api/v1/tournaments", { params: { page_size: 1 } });
          return fallbackRes.status === 200;
        } catch {
          return false;
        }
      }
    },
    staleTime: 60000,
    retry: 1,
  });
}
