import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Swords, Trophy, User } from "lucide-react";
import api from "@/api/client";
import { useLanguage } from "@/context/LanguageContext";
import { useDataSource } from "@/context/DataSourceContext";

interface StatsOverviewResponse {
  total_matches: number;
  total_tournaments: number;
  total_players: number;
  total_teams?: number;
}

export default function Footer() {
  const { t } = useLanguage();
  const { setSourceStatus } = useDataSource();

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

  const metrics = overview
    ? [
        {
          to: "/matches",
          value: overview.total_matches,
          label: t.hero.matches,
          icon: Swords,
        },
        {
          to: "/players",
          value: overview.total_players,
          label: t.hero.players,
          icon: User,
        },
        {
          to: "/tournaments",
          value: overview.total_tournaments,
          label: t.hero.tournaments,
          icon: Trophy,
        },
      ]
    : [];

  return (
    <footer className="border-t border-border-red bg-[#0c0d11] mt-8">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Brand & Copyright */}
        <div className="flex items-center gap-3 text-center sm:text-left">
          <img
            src="/logo.png"
            alt="SpikeData"
            width={22}
            height={22}
            className="w-5 h-5 object-contain opacity-90 hidden sm:block"
          />
          <span className="font-mono text-xs text-muted-fg tracking-[0.1em] uppercase">
            {t.footer.copy}
          </span>
        </div>

        {/* Database Counters */}
        <div className="flex items-center gap-3 sm:gap-5 tabular-nums flex-wrap justify-center">
          {metrics.length > 0 ? (
            metrics.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.to}
                  to={m.to}
                  className="clip-badge flex items-center gap-2.5 px-3 py-1.5 bg-card border border-border hover:border-border-red no-underline transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Icon className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-base font-extrabold text-white group-hover:text-primary transition-colors leading-none">
                      {m.value.toLocaleString()}
                    </span>
                    <span className="font-mono text-[11px] text-muted-fg tracking-[0.08em] uppercase">
                      {m.label}
                    </span>
                  </div>
                </Link>
              );
            })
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
    </footer>
  );
}
