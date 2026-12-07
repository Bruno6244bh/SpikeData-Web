import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";
import { serverApiGet } from "@/lib/server-api";
import type { MatchResponse } from "@/api/types";
import OverviewClient from "./OverviewClient";

export const dynamic = "force-dynamic";

interface MatchesStripResponse {
  ongoing?: MatchResponse[];
  upcoming?: MatchResponse[];
  completed?: MatchResponse[];
}

export default async function HomePage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["schedule", 30, undefined],
    queryFn: async () => {
      const strip = await serverApiGet<MatchesStripResponse>(
        "/api/v1/matches/strip?upcoming_days=30&completed_limit=15",
        { revalidate: false },
      );
      if (!strip) {
        throw new Error("Failed to prefetch matches strip");
      }
      const map = new Map<number, MatchResponse>();
      for (const list of [strip.ongoing, strip.upcoming, strip.completed]) {
        if (Array.isArray(list)) {
          for (const item of list) {
            if (item && typeof item.id === "number") map.set(item.id, item);
          }
        }
      }
      return Array.from(map.values());
    },
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <OverviewClient />
    </HydrationBoundary>
  );
}
