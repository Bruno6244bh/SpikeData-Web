import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";

export function useApiStatus() {
  return useQuery<boolean>({
    queryKey: ["api-status"],
    queryFn: async () => {
      try {
        const res = await api.get("/api/v1/tournaments", { params: { page_size: 1 } });
        return res.status === 200;
      } catch {
        return false;
      }
    },
    staleTime: 30000,
    retry: 1,
  });
}
