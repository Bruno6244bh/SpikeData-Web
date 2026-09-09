import React from "react";
import type { MapMetrics } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import {
  CheckCircle2,
  Ban,
  Scale,
  Swords,
  Shield,
  MapPin,
  ChevronRight,
  Target,
} from "lucide-react";

interface MapCardProps {
  map: MapMetrics;
  index: number;
  onSelect: (map: MapMetrics) => void;
}

export default function MapCard({ map, index, onSelect }: MapCardProps) {
  const { t } = useLanguage();

  const teamRecord = map.teamRecord;

  const getPrefBadgeStyle = (pref?: string) => {
    switch (pref) {
      case "insta_pick":
        return "bg-emerald-500/20 border-emerald-500 text-emerald-400";
      case "comfort":
        return "bg-sky-500/20 border-sky-500 text-sky-400";
      case "perma_ban":
        return "bg-red-500/20 border-red-500 text-red-400";
      default:
        return "bg-white/10 border-border text-muted-fg";
    }
  };

  const getPrefLabel = (pref?: string) => {
    switch (pref) {
      case "insta_pick":
        return t.maps.prefInstaPick;
      case "comfort":
        return t.maps.prefComfort;
      case "perma_ban":
        return t.maps.prefPermaBan;
      default:
        return t.maps.prefSituational;
    }
  };

  return (
    <div
      onClick={() => onSelect(map)}
      className="group clip-card bg-card border border-border hover:border-primary transition-all duration-300 relative overflow-hidden flex flex-col justify-between cursor-pointer shadow-lg hover:shadow-primary/10"
    >
      {/* Background Splash with Gradient Overlay */}
      <div className="relative h-36 sm:h-40 overflow-hidden">
        <img
          src={map.imageUrl}
          alt={map.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = map.fallbackSplash;
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <span className="w-8 h-8 clip-badge bg-black/70 backdrop-blur-md border border-white/20 flex items-center justify-center font-display text-[15px] font-black text-primary">
            #{index + 1}
          </span>

          <div className="flex items-center gap-1.5">
            <span className="px-2 py-0.5 clip-badge bg-black/70 backdrop-blur-md border border-white/20 font-mono text-[9px] font-bold text-white uppercase tracking-wider">
              {t.maps.sitesCount.replace("{count}", String(map.sites))}
            </span>
          </div>
        </div>

        {/* Bottom Banner Title */}
        <div className="absolute bottom-2 left-4 right-4 z-10 flex items-baseline justify-between">
          <div>
            <h3 className="font-display text-[26px] font-black text-white uppercase tracking-wide leading-none group-hover:text-primary transition-colors">
              {map.name}
            </h3>
            <span className="font-mono text-[10px] text-muted-fg flex items-center gap-1 mt-1">
              <MapPin className="w-3 h-3 text-primary" /> {map.location}
            </span>
          </div>

          <div className="font-mono text-[11px] text-right">
            <span className="text-muted-fg">{t.maps.avgRounds}: </span>
            <span className="text-white font-bold">{map.avgRounds}</span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex flex-col gap-4">
        {/* Triad: Picked, Avoided (Banned), Decider */}
        <div className="grid grid-cols-3 gap-2 text-center font-mono">
          {/* Picked */}
          <div className="bg-card-alt/80 border border-border p-2 clip-badge group-hover:border-emerald-500/30 transition-colors">
            <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> {t.maps.triadPicked}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.picksCount}x
            </div>
            <div className="text-[11px] text-emerald-400 font-bold mt-0.5">
              {map.pickRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-emerald-400 h-full rounded-sm" style={{ width: `${Math.min(100, map.pickRate)}%` }} />
            </div>
          </div>

          {/* Banned */}
          <div className="bg-card-alt/80 border border-border p-2 clip-badge group-hover:border-red-500/30 transition-colors">
            <span className="text-[9px] text-red-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <Ban className="w-3 h-3" /> {t.maps.triadBanned}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.bansCount}x
            </div>
            <div className="text-[11px] text-red-400 font-bold mt-0.5">
              {map.banRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-red-400 h-full rounded-sm" style={{ width: `${Math.min(100, map.banRate)}%` }} />
            </div>
          </div>

          {/* Decider */}
          <div className="bg-card-alt/80 border border-border p-2 clip-badge group-hover:border-amber-500/30 transition-colors">
            <span className="text-[9px] text-amber-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <Scale className="w-3 h-3" /> {t.maps.triadDecider}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.deciderCount}x
            </div>
            <div className="text-[11px] text-amber-400 font-bold mt-0.5">
              {map.deciderRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-amber-400 h-full rounded-sm" style={{ width: `${Math.min(100, map.deciderRate)}%` }} />
            </div>
          </div>
        </div>

        {/* Attack vs Defense Win Rate Split Bar */}
        <div className="bg-card-alt/50 border border-border/70 p-2.5 clip-badge flex flex-col gap-1.5">
          <div className="flex justify-between font-mono text-[10px] font-bold">
            <span className="text-primary flex items-center gap-1">
              <Swords className="w-3 h-3" /> {t.maps.atkSide}: {map.atkWinRate}%
            </span>
            <span className="text-sky-400 flex items-center gap-1">
              <Shield className="w-3 h-3" /> {t.maps.defSide}: {map.defWinRate}%
            </span>
          </div>
          <div className="h-2 bg-card rounded-full overflow-hidden flex border border-border/80">
            <div className="bg-primary h-full transition-all duration-300" style={{ width: `${map.atkWinRate}%` }} />
            <div className="bg-sky-400 h-full transition-all duration-300" style={{ width: `${map.defWinRate}%` }} />
          </div>
        </div>

        {/* Team Specific Record (when a team is filtered) */}
        {teamRecord && (
          <div className="bg-primary/5 border border-primary/30 p-3 clip-card flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="font-display text-[11px] font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" />
                {t.maps.teamVetoTitle.replace("{team}", teamRecord.teamName)}
              </span>
              <span className={`px-2 py-0.5 clip-badge border font-mono text-[9px] font-extrabold uppercase ${getPrefBadgeStyle(teamRecord.vetoPreference)}`}>
                {getPrefLabel(teamRecord.vetoPreference)}
              </span>
            </div>

            {/* 3 Specific Winrates */}
            <div className="grid grid-cols-3 gap-1.5 text-center font-mono pt-1">
              {/* Own Pick Winrate */}
              <div className="bg-card border border-border/80 p-1.5 clip-badge">
                <span className="text-[8px] text-muted-fg uppercase block leading-tight">
                  {t.maps.ownPickWinRate}
                </span>
                <span className="text-[14px] font-black text-emerald-400 block mt-0.5">
                  {teamRecord.ownPickWinRate}%
                </span>
                <span className="text-[8px] text-muted-fg/70">
                  {teamRecord.ownPicksWon}V - {teamRecord.ownPicksPlayed - teamRecord.ownPicksWon}D
                </span>
              </div>

              {/* Enemy Pick Winrate */}
              <div className="bg-card border border-border/80 p-1.5 clip-badge">
                <span className="text-[8px] text-muted-fg uppercase block leading-tight">
                  {t.maps.enemyPickWinRate}
                </span>
                <span className="text-[14px] font-black text-sky-400 block mt-0.5">
                  {teamRecord.enemyPickWinRate}%
                </span>
                <span className="text-[8px] text-muted-fg/70">
                  {teamRecord.enemyPicksWon}V - {teamRecord.enemyPicksPlayed - teamRecord.enemyPicksWon}D
                </span>
              </div>

              {/* Decider Winrate */}
              <div className="bg-card border border-border/80 p-1.5 clip-badge">
                <span className="text-[8px] text-muted-fg uppercase block leading-tight">
                  {t.maps.deciderWinRate}
                </span>
                <span className="text-[14px] font-black text-amber-400 block mt-0.5">
                  {teamRecord.deciderWinRate}%
                </span>
                <span className="text-[8px] text-muted-fg/70">
                  {teamRecord.deciderWon}V - {teamRecord.deciderPlayed - teamRecord.deciderWon}D
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Meta Agents & Action Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          {/* Top Meta Agents */}
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-widest hidden sm:inline">
              META:
            </span>
            <div className="flex items-center gap-1">
              {map.topAgents.slice(0, 4).map((agent) => (
                <div
                  key={agent.name}
                  className="w-6 h-6 rounded-full overflow-hidden border border-border bg-card-alt flex items-center justify-center"
                  title={`${agent.name} (${agent.pickRate}%)`}
                >
                  <img src={agent.iconUrl} alt={agent.name} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Action Link */}
          <div className="flex items-center gap-1 font-display text-[11px] font-bold text-primary group-hover:text-white uppercase tracking-wider transition-colors">
            <span>{t.maps.openReport}</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </div>
  );
}
