import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { useLanguage } from "@/context/LanguageContext";

interface StatsOverviewResponse {
  total_matches: number;
  total_tournaments: number;
  total_players: number;
  total_teams?: number;
}

export default function HeroBar() {
  const { t, formatDate } = useLanguage();
  const today = formatDate(new Date(), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).toUpperCase();

  const { data: overview } = useQuery<StatsOverviewResponse>({
    queryKey: ["stats-overview"],
    staleTime: 60000,
    queryFn: async () => {
      const { data } = await api.get<StatsOverviewResponse>("/api/v1/stats/overview");
      return data;
    },
  });

  return (
    <div className="border-b border-white/5 bg-primary/5">
      <div className="max-w-[1280px] mx-auto px-6 py-3 flex items-center justify-between flex-wrap gap-3">
        <div>
          <div className="font-display text-[28px] font-extrabold tracking-[0.04em] text-white leading-none">
            {t.hero.title}
          </div>
          <div className="font-mono text-[11px] text-muted-fg mt-1 tracking-[0.08em]">
            {today}
          </div>
        </div>

        <div className="flex gap-6">
          {overview && (
            <>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_matches}
                </div>
                <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">
                  {t.hero.matches}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_players}
                </div>
                <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">
                  {t.hero.players}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-[20px] font-extrabold text-white leading-none">
                  {overview.total_tournaments}
                </div>
                <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">
                  {t.hero.tournaments}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
