import { useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import ArenaCountdown from "./ArenaCountdown";

export default function ArenaTopRail() {
  const { t } = useLanguage();
  const a = t.arena;

  const dailyTarget = useMemo(() => {
    const d = new Date();
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  }, []);

  const items = a.pulseTicker.split(" // ");

  return (
    <header className="relative z-10 flex items-center gap-4 px-5 sm:px-7 py-2.5 border-b border-border/70 bg-background/30 backdrop-blur-sm">
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className="text-primary text-[13px] leading-none">◆</span>
        <span className="font-display text-[12px] font-black tracking-[0.26em] uppercase text-white">
          SPIKE{" "}
          <span className="text-primary">ARENA</span>
        </span>
        <span className="hidden sm:inline clip-badge bg-white/5 border border-border px-2 py-0.5 font-mono text-[8px] text-muted-fg tracking-[0.14em] uppercase">
          {a.season}
        </span>
      </div>

      <div className="hidden md:block flex-1 min-w-0 overflow-hidden">
        <div className="arcade-marquee flex w-max">
          {[0, 1].map((rep) => (
            <div key={rep} className="flex items-center">
              {items.map((item, i) => (
                <span
                  key={`${rep}-${i}`}
                  className="inline-flex items-center gap-4 pr-4 font-mono text-[9px] tracking-[0.2em] uppercase text-muted-fg"
                >
                  {item}
                  <span className="text-primary/60">/</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 ml-auto flex-shrink-0">
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-accent">
          <span className="w-1.5 h-1.5 rounded-full bg-accent live-dot" />
          1.842
        </span>
        <span className="hidden sm:flex items-center gap-1.5 font-mono text-[9px] text-muted-fg tracking-[0.12em] uppercase">
          {a.resetsIn}
          <ArenaCountdown
            target={dailyTarget}
            labels={{ days: a.cdDays, hours: a.cdHours, minutes: a.cdMinutes, seconds: a.cdSeconds }}
            variant="inline"
          />
        </span>
      </div>
    </header>
  );
}
