import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { useLanguage } from "@/context/LanguageContext";
import { useDataSource } from "@/context/DataSourceContext";
import { RefreshCw } from "lucide-react";

interface StatsOverviewResponse {
  total_matches: number;
  total_tournaments: number;
  total_players: number;
  total_teams?: number;
}

export default function HeroBar() {
  const { t, formatDate } = useLanguage();
  const { setSourceStatus } = useDataSource();
  const today = formatDate(new Date(), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).toUpperCase();

  const { data: overview, isError, isLoading, refetch } = useQuery<StatsOverviewResponse>({
    queryKey: ["stats-overview"],
    staleTime: 60000,
    retry: 1,
    queryFn: async () => {
      const { data } = await api.get<StatsOverviewResponse>("/api/v1/stats/overview");
      return data;
    },
  });

  useEffect(() => {
    if (isLoading) return;
    if (isError) {
      setSourceStatus("heroStats", "offline", {
        details: { en: "Overview counters offline", pt: "Contadores globais offline" },
      });
    } else if (overview) {
      setSourceStatus("heroStats", "live");
    }
  }, [isLoading, isError, overview, setSourceStatus]);

  return (
    <div className="border-b border-white/5 bg-primary/5">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-3 flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="font-display text-[28px] font-extrabold tracking-[0.04em] text-white leading-none">
            {t.hero.title}
          </div>
          <div className="font-mono text-xs text-muted-fg mt-1 tracking-[0.08em]">
            {today}
          </div>
        </div>

        <div className="flex items-center gap-6 tabular-nums">
          {overview ? (
            <>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_matches}
                </div>
                <div className="font-mono text-xs text-muted-fg tracking-[0.08em] uppercase">
                  {t.hero.matches}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_players}
                </div>
                <div className="font-mono text-xs text-muted-fg tracking-[0.08em] uppercase">
                  {t.hero.players}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_tournaments}
                </div>
                <div className="font-mono text-xs text-muted-fg tracking-[0.08em] uppercase">
                  {t.hero.tournaments}
                </div>
              </div>
            </>
          ) : isError ? (
            <button
              type="button"
              onClick={() => refetch()}
              className="clip-badge inline-flex items-center gap-1.5 px-2.5 py-1 bg-card border border-border-red font-mono text-xs text-fg-dim hover:text-white hover:border-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <RefreshCw className="w-3 h-3 text-primary" />
              <span>{t.nav.statusOfflineShort} · {t.common.retry}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
