import React from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { ChevronRight } from "lucide-react";

interface CompCardProps {
  comp: TeamComposition;
  index: number;
  onSelect: (comp: TeamComposition) => void;
}

export default function CompCard({ comp, index, onSelect }: CompCardProps) {
  const { t } = useLanguage();

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Duelist":
        return "#ff7300";
      case "Initiator":
        return "#38bdf8";
      case "Controller":
        return "#a855f7";
      case "Sentinel":
        return "#facc15";
      default:
        return "#ff4655";
    }
  };

  return (
    <div
      onClick={() => onSelect(comp)}
      className="group relative clip-card bg-card border border-border hover:border-purple-500 p-3.5 md:p-4 transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer shadow-lg hover:shadow-purple-500/10"
    >
      {/* Left Column: Rank Badge & 5 Agents */}
      <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
        {/* Rank Badge */}
        <div className="w-10 h-10 clip-badge bg-card-alt border border-purple-500/40 flex items-center justify-center font-display text-[18px] font-black text-purple-400 flex-shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
          #{index + 1}
        </div>

        {/* 5 Agents Cards */}
        <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap">
          {comp.agents.map((agent) => {
            const roleColor = getRoleColor(agent.role);
            const roleLabel = (t.roles as any)[agent.role] || agent.role;

            return (
              <div
                key={agent.id}
                className="flex items-center gap-2 bg-card-alt/90 border border-border/80 px-2.5 py-1.5 clip-badge transition-transform group-hover:scale-105"
                style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
              >
                <img
                  src={agent.iconUrl}
                  alt={agent.name}
                  className="w-6 h-6 object-contain"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getAgentCdnFallbackIcon(agent.name);
                  }}
                />
                <div className="flex flex-col">
                  <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                    {agent.name}
                  </span>
                  <span className="font-mono text-[8px] text-muted-fg leading-none mt-0.5">
                    {roleLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Column: Pick Rate, Times Used, Win Rate & Action Arrow */}
      <div className="flex items-center justify-between lg:justify-end gap-5 sm:gap-6 font-mono text-[12px] flex-shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-border/60">
        {/* Pick Rate */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-muted-fg uppercase tracking-widest">{t.comps.modalPick}</span>
          <span className="font-extrabold text-accent text-[16px]">{comp.pickRate}%</span>
          <div className="w-16 sm:w-20 stat-bar-track mt-1">
            <div className="progress-green h-full" style={{ width: `${comp.pickRate}%` }} />
          </div>
        </div>

        <div className="h-8 w-px bg-border/60 hidden sm:block" />

        {/* Times Used / Matches Played */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-muted-fg uppercase tracking-widest">{t.comps.timesUsed}</span>
          <span className="font-extrabold text-white text-[16px]">{comp.matchesPlayed}</span>
          <span className="text-[9px] text-muted-fg/70 font-mono">{t.comps.matchesLabel}</span>
        </div>

        <div className="h-8 w-px bg-border/60 hidden sm:block" />

        {/* Win Rate */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-muted-fg uppercase tracking-widest">{t.comps.modalWin}</span>
          <span className="font-extrabold text-white text-[16px]">{comp.winRate}%</span>
          <div className="w-16 sm:w-20 stat-bar-track mt-1">
            <div className="progress-red h-full" style={{ width: `${comp.winRate}%` }} />
          </div>
        </div>

        {/* Action Button */}
        <div className="w-8 h-8 clip-badge bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 group-hover:bg-purple-600 group-hover:text-white transition-colors flex-shrink-0">
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
}
