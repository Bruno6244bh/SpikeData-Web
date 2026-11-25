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

  return (
    <button
      type="button"
      onClick={() => onSelect(comp)}
      className="group relative w-full text-left clip-card bg-card border border-border hover:border-primary p-3.5 md:p-4 transition-colors duration-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Left Column: Rank Badge & 5 Agents */}
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
        <div className="w-10 h-10 clip-badge bg-card-alt border border-border-red flex items-center justify-center font-display text-[18px] font-black text-primary flex-shrink-0 group-hover:bg-[var(--color-primary-btn)] group-hover:text-white transition-colors tabular-nums">
          #{index + 1}
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {comp.agents.map((agent) => {
            const roleColor = getRoleColor(agent.role);
            const roleLabel = (t.roles as any)[agent.role] || agent.role;

            return (
              <div
                key={agent.id}
                className="flex items-center gap-2 bg-card-alt/90 border border-border/80 px-2.5 py-1.5 clip-badge"
                style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
              >
                <AssetImage
                  src={agent.iconUrl}
                  fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                  alt={agent.name}
                  className="w-6 h-6 object-contain flex-shrink-0"
                  fallbackClassName="rounded-xs"
                />
                <div className="flex flex-col">
                  <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                    {agent.name}
                  </span>
                  <span className="font-mono text-xs text-muted-fg leading-none mt-0.5">
                    {roleLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Pick Rate, Times Used, Win Rate & Action Arrow */}
      <div className="flex items-center justify-between lg:justify-end gap-5 sm:gap-6 font-mono text-xs flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-border/60 tabular-nums">
        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-fg uppercase tracking-wider">{t.comps.modalPick}</span>
          <span className="font-extrabold text-accent text-[16px]">{comp.pickRate}%</span>
          <div className="w-16 sm:w-20 stat-bar-track mt-1">
            <div className="progress-green h-full" style={{ width: `${comp.pickRate}%` }} />
          </div>
        </div>

        <div className="h-8 w-px bg-border/60 hidden sm:block" />

        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-fg uppercase tracking-wider">{t.comps.timesUsed}</span>
          <span className="font-extrabold text-white text-[16px]">{comp.matchesPlayed}</span>
          <span className="text-xs text-muted-fg font-mono">{t.comps.matchesLabel}</span>
        </div>

        <div className="h-8 w-px bg-border/60 hidden sm:block" />

        <div className="flex flex-col items-end">
          <span className="text-xs text-muted-fg uppercase tracking-wider">{t.comps.modalWin}</span>
          <span className="font-extrabold text-white text-[16px]">{comp.winRate}%</span>
          <div className="w-16 sm:w-20 stat-bar-track mt-1">
            <div className="progress-red h-full" style={{ width: `${comp.winRate}%` }} />
          </div>
        </div>

        <div className="w-8 h-8 clip-badge bg-primary/15 border border-border-red flex items-center justify-center text-primary group-hover:bg-[var(--color-primary-btn)] group-hover:text-white transition-colors flex-shrink-0">
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </button>
  );
}
