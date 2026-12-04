import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { getRoleColor } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";
import AssetImage from "@/components/ui/AssetImage";
import { ChevronRight } from "lucide-react";

interface CompCardProps {
  comp: TeamComposition;
  index: number;
  onSelect: (comp: TeamComposition) => void;
}

export default function CompCard({ comp, index, onSelect }: CompCardProps) {
  const { t } = useLanguage();
  const isWinningComp = comp.winRate > 50;

  return (
    <button
      type="button"
      onClick={() => onSelect(comp)}
      className="group w-full text-left px-3.5 sm:px-4 py-3 hover:bg-white/[0.025] transition-colors duration-150 grid grid-cols-1 lg:grid-cols-[52px_1fr_160px_84px_160px_36px] items-center gap-3 lg:gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
    >
      {/* Rank + Mobile Header */}
      <div className="flex items-center justify-between lg:justify-start">
        <span
          className={`font-mono text-xs font-bold tabular-nums px-2 py-0.5 border ${
            index < 3
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-card-alt text-muted-fg"
          }`}
        >
          #{String(index + 1).padStart(2, "0")}
        </span>

        <span className="lg:hidden font-mono text-[11px] text-muted-fg tabular-nums">
          {comp.matchesPlayed} {t.comps.matchesLabel}
        </span>
      </div>

      {/* 5 Compact Agent Slots with subtle role indicator */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 min-w-0">
        {comp.agents.map((agent) => {
          const roleColor = getRoleColor(agent.role);

          return (
            <div
              key={agent.id}
              className="flex items-center gap-2 bg-card-alt/60 border border-border/80 px-2 py-1.5 min-w-0"
              style={{ borderLeftColor: roleColor, borderLeftWidth: "2px" }}
            >
              <AssetImage
                src={agent.iconUrl}
                fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                alt={agent.name}
                className="w-5 h-5 object-contain flex-shrink-0"
                fallbackClassName="rounded-xs"
              />
              <span className="font-display text-[13px] font-bold text-white uppercase leading-none truncate">
                {agent.name}
              </span>
            </div>
          );
        })}
      </div>

      {/* Pick Rate inline bar */}
      <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
        <span className="lg:hidden text-[11px] text-muted-fg uppercase w-12 flex-shrink-0">PICK</span>
        <div className="flex-1 h-1.5 bg-white/10 overflow-hidden">
          <div
            className="h-full bg-fg-dim transition-all duration-300"
            style={{ width: `${Math.min(100, Math.max(2, comp.pickRate))}%` }}
          />
        </div>
        <span className="font-bold text-fg w-12 text-right flex-shrink-0">{comp.pickRate}%</span>
      </div>

      {/* Matches Played */}
      <div className="hidden lg:block text-right font-mono text-xs font-semibold text-fg-dim tabular-nums">
        {comp.matchesPlayed}
      </div>

      {/* Win Rate inline bar (highlighted only above 50%) */}
      <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums">
        <span className="lg:hidden text-[11px] text-muted-fg uppercase w-12 flex-shrink-0">WIN</span>
        <div className="flex-1 h-1.5 bg-white/10 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isWinningComp ? "bg-accent" : "bg-white/25"
            }`}
            style={{ width: `${Math.min(100, Math.max(2, comp.winRate))}%` }}
          />
        </div>
        <span
          className={`font-bold w-12 text-right flex-shrink-0 ${
            isWinningComp ? "text-accent" : "text-fg-dim"
          }`}
        >
          {comp.winRate}%
        </span>
      </div>

      {/* Action Arrow */}
      <div className="hidden lg:flex items-center justify-end text-muted-fg group-hover:text-primary transition-colors">
        <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </button>
  );
}
