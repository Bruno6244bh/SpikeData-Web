import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Flame, Play } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import ArenaCountdown from "./ArenaCountdown";
import ArenaLiveFeed, { type FeedSeed } from "./ArenaLiveFeed";

const FEED_SEEDS: FeedSeed[] = [
  { name: "NeonDash", tpl: "guessWin", n: 3, color: "#ff4655" },
  { name: "AceClutch", tpl: "topRank", color: "#00d4aa" },
  { name: "OmenMain", tpl: "streak", n: 12, color: "#b39ddb" },
  { name: "SpikeRush", tpl: "league", color: "#f5a623" },
  { name: "TenZ_fan", tpl: "bracket", color: "#ff4655" },
  { name: "ViperWall", tpl: "guessWin", n: 1, color: "#00d4aa" },
];

export default function ArenaDock() {
  const { t } = useLanguage();
  const a = t.arena;

  const dailyTarget = useMemo(() => {
    const d = new Date();
    d.setHours(24, 0, 0, 0);
    return d.getTime();
  }, []);

  const countdownLabels = {
    days: a.cdDays,
    hours: a.cdHours,
    minutes: a.cdMinutes,
    seconds: a.cdSeconds,
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="relative clip-card border border-border-red bg-card/60 backdrop-blur-sm p-5 overflow-hidden">
        <div className="absolute inset-0 arcade-grid-drift opacity-30" />
        <div className="absolute -top-16 -right-10 w-44 h-44 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative">
          <div className="flex items-center justify-between gap-3">
            <span className="font-display text-sm font-black tracking-[0.16em] uppercase text-white">
              {a.dailyTitle}
            </span>
            <span className="inline-flex items-center gap-1.5 clip-badge bg-warn/15 border border-warn/40 px-2 py-0.5 font-display text-[9px] font-bold tracking-[0.14em] uppercase text-warn">
              <Flame className="w-3 h-3" />x5
            </span>
          </div>

          <p className="text-[11px] text-muted-fg mt-2.5 leading-relaxed">{a.dailyDesc}</p>

          <div className="mt-4">
            <div className="font-mono text-[9px] text-muted-fg tracking-[0.18em] uppercase mb-2.5">
              {a.resetsIn}
            </div>
            <ArenaCountdown target={dailyTarget} labels={countdownLabels} />
          </div>

          <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-border">
            <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase">
              <Flame className="w-3.5 h-3.5 text-warn" />
              {a.streak} <span className="text-white font-bold">5 {a.days}</span>
            </span>
            <Link
              to="/arena/guess-player"
              className="clip-btn inline-flex items-center gap-1.5 bg-primary text-white font-display text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 no-underline hover:opacity-90 transition-opacity"
            >
              <Play className="w-3 h-3 fill-current" />
              {a.play}
            </Link>
          </div>
        </div>
      </div>

      <ArenaLiveFeed
        title={a.communityTitle}
        subtitle={a.communitySubtitle}
        liveLabel={a.liveFeed}
        nowLabel={a.feedNow}
        templates={a.feed}
        seeds={FEED_SEEDS}
      />
    </div>
  );
}
