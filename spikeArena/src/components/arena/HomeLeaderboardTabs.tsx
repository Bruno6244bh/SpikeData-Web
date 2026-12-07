import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ListChecks, Swords, Trophy, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  CombinedHomeLeaderboard,
  FantasyHomeLeaderboard,
  PickemHomeLeaderboard,
} from "@/components/arena/HomeLeaderboards";

type TabId = "overall" | "pickem" | "fantasy";

/** One card, three leaderboards: replaces three tall stacked panels. */
export default function HomeLeaderboardTabs({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const r = t.arena.homeRankings;
  const [tab, setTab] = useState<TabId>("overall");

  const tabs: { id: TabId; label: string; icon: LucideIcon; accent: string }[] = [
    { id: "overall", label: r.tabOverall, icon: Trophy, accent: "#f5a623" },
    { id: "pickem", label: r.tabPickem, icon: ListChecks, accent: "#ff4655" },
    { id: "fantasy", label: r.tabFantasy, icon: Swords, accent: "#00d4aa" },
  ];

  return (
    <aside className={`clip-card bg-card border border-border-red flex flex-col ${className}`}>
      <h2 className="px-4 pt-3.5 pb-2 font-display text-lg font-extrabold uppercase tracking-[0.08em] text-white leading-none">
        {r.heading}
      </h2>

      <div role="tablist" aria-label={r.heading} className="flex border-b border-border">
        {tabs.map((tb) => {
          const active = tb.id === tab;
          return (
            <button
              key={tb.id}
              type="button"
              role="tab"
              id={`home-lb-tab-${tb.id}`}
              aria-selected={active}
              aria-controls="home-lb-panel"
              onClick={() => setTab(tb.id)}
              className={`flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 border-b-2 font-mono text-xs font-bold uppercase tracking-[0.06em] cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                active ? "text-white" : "text-muted-fg hover:text-fg-dim border-transparent"
              }`}
              style={active ? { borderBottomColor: tb.accent } : undefined}
            >
              <tb.icon className="w-3.5 h-3.5" style={{ color: active ? tb.accent : undefined }} />
              {tb.label}
            </button>
          );
        })}
      </div>

      <div
        id="home-lb-panel"
        role="tabpanel"
        aria-labelledby={`home-lb-tab-${tab}`}
        className="flex-1 min-h-[96px] max-h-[420px] overflow-y-auto"
      >
        {tab === "overall" && <CombinedHomeLeaderboard embedded />}
        {tab === "pickem" && <PickemHomeLeaderboard embedded />}
        {tab === "fantasy" && <FantasyHomeLeaderboard embedded />}
      </div>

      <div className="p-3 border-t border-border flex flex-col gap-2">
        {[
          { to: "/arena/fantasy", label: r.playFantasy },
          { to: "/arena/pickem", label: r.playPickem },
        ].map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className="min-h-[44px] flex items-center justify-between px-3.5 bg-card-alt hover:bg-white/[0.06] text-white no-underline font-display text-sm font-bold tracking-[0.04em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {l.label}
            <ChevronRight className="w-4 h-4 text-primary" />
          </Link>
        ))}
      </div>
    </aside>
  );
}
