import { useMatches } from "@/api/hooks/useMatches";
import { useTournamentCount, usePlayerCount } from "@/api/hooks/useStats";
import { useLanguage } from "@/context/LanguageContext";

export default function HeroBar() {
  const { t, formatDate } = useLanguage();
  const today = formatDate(new Date(), {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).toUpperCase();

  const { data: matchesData } = useMatches({ page_size: 1 });
  const { data: tournamentsData } = useTournamentCount();
  const { data: playersData } = usePlayerCount();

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
          {matchesData && (
            <div className="text-right">
              <div className="font-display text-[20px] font-extrabold text-white leading-none">{matchesData.total}</div>
              <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">{t.hero.matches}</div>
            </div>
          )}
          {playersData && (
            <div className="text-right">
              <div className="font-display text-[20px] font-extrabold text-white leading-none">{playersData.total}</div>
              <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">{t.hero.players}</div>
            </div>
          )}
          {tournamentsData && (
            <div className="text-right">
              <div className="font-display text-[20px] font-extrabold text-white leading-none">{tournamentsData.total}</div>
              <div className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">{t.hero.tournaments}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
