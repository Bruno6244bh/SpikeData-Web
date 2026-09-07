import React from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { MapPin, Trophy, Globe, Swords, ChevronRight } from "lucide-react";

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

  const regionDisplay = (t.regions as any)[comp.region] || comp.regionLabel;
  const tournamentDisplay = (t.tournaments as any)[comp.tournamentId] || comp.tournamentName;

  return (
    <div
      onClick={() => onSelect(comp)}
      className="group relative clip-card bg-card border border-border hover:border-purple-500 p-4 md:p-5 transition-all duration-300 flex flex-col xl:flex-row xl:items-center justify-between gap-5 cursor-pointer shadow-lg hover:shadow-purple-500/10"
    >
      {/* Left Column: Rank, Map, Region, Comp Title */}
      <div className="flex items-start md:items-center gap-4 min-w-[280px]">
        {/* Rank Badge */}
        <div className="w-9 h-9 clip-badge bg-card-alt border border-purple-500/40 flex items-center justify-center font-display text-[18px] font-black text-purple-400 flex-shrink-0 group-hover:bg-purple-600 group-hover:text-white transition-colors">
          #{index + 1}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2 py-0.5 clip-badge bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-2.5 h-2.5 text-purple-400" />
              {comp.bestMap}
            </span>
            <span className="px-2 py-0.5 clip-badge bg-sky-500/20 border border-sky-500/40 text-sky-300 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-2.5 h-2.5 text-sky-400" />
              {regionDisplay}
            </span>
            <span className="px-2 py-0.5 clip-badge bg-white/5 border border-white/10 text-muted-fg font-mono text-[9px] font-bold uppercase tracking-wider hidden sm:inline-flex items-center gap-1">
              <Trophy className="w-2.5 h-2.5 text-yellow-400" />
              {tournamentDisplay}
            </span>
          </div>

          <h3 className="font-display text-[18px] md:text-[20px] font-black text-white uppercase tracking-wide group-hover:text-purple-300 transition-colors leading-tight">
            {comp.name}
          </h3>

          <p className="font-mono text-[10px] text-muted-fg mt-0.5 line-clamp-1">
            {comp.archetype} • {comp.topTeams.join(", ")}
          </p>
        </div>
      </div>

      {/* Middle Column: 5 Agents Cards */}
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

      {/* Right Column: Pick Rate, Win Rate & Action Arrow */}
      <div className="flex items-center justify-between xl:justify-end gap-6 font-mono text-[12px] flex-shrink-0 pt-2 xl:pt-0 border-t xl:border-t-0 border-border">
        {/* Pick Rate */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-muted-fg uppercase tracking-widest">{t.comps.modalPick}</span>
          <span className="font-extrabold text-accent text-[16px]">{comp.pickRate}%</span>
          <div className="w-20 stat-bar-track mt-1">
            <div className="progress-green h-full" style={{ width: `${comp.pickRate}%` }} />
          </div>
        </div>

        <div className="h-8 w-px bg-border hidden sm:block" />

        {/* Win Rate */}
        <div className="flex flex-col items-end">
          <span className="text-[9px] text-muted-fg uppercase tracking-widest">{t.comps.modalWin}</span>
          <span className="font-extrabold text-white text-[16px]">{comp.winRate}%</span>
          <div className="w-20 stat-bar-track mt-1">
            <div className="progress-red h-full" style={{ width: `${comp.winRate}%` }} />
          </div>
        </div>

        {/* Action Button */}
        <div className="w-8 h-8 clip-badge bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 group-hover:bg-purple-600 group-hover:text-white transition-colors">
          <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
        </div>
      </div>
    </div>
  );
}
