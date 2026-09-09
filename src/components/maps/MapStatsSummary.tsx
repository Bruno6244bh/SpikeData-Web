import React from "react";
import type { MapsStatsSummary } from "@/api/hooks/useMapsStats";
import { useLanguage } from "@/context/LanguageContext";
import { CheckCircle2, Ban, Scale } from "lucide-react";

interface MapStatsSummaryProps {
  summary: MapsStatsSummary;
}

export default function MapStatsSummary({ summary }: MapStatsSummaryProps) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      {/* KPI 1: Most Picked Map */}
      <div className="clip-card bg-card border border-border hover:border-emerald-500/50 p-4 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl pointer-events-none group-hover:bg-emerald-500/20 transition-all" />
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] font-bold text-muted-fg uppercase tracking-widest flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            {t.maps.kpiMostPicked}
          </span>
          <span className="px-1.5 py-0.5 rounded-xs bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-mono text-[9px] font-bold">
            PICK
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostPickedMap ? summary.mostPickedMap.name : "—"}
          </span>
          {summary.mostPickedMap && (
            <span className="font-mono text-[16px] font-extrabold text-emerald-400">
              {summary.mostPickedMap.pickRate}%
            </span>
          )}
        </div>
        <div className="font-mono text-[11px] text-muted-fg mt-1">
          {summary.mostPickedMap ? `${summary.mostPickedMap.picksCount} ${t.maps.triadPicked.toLowerCase()}s` : "—"}
        </div>
      </div>

      {/* KPI 2: Most Banned Map */}
      <div className="clip-card bg-card border border-border hover:border-red-500/50 p-4 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-xl pointer-events-none group-hover:bg-red-500/20 transition-all" />
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] font-bold text-muted-fg uppercase tracking-widest flex items-center gap-1.5">
            <Ban className="w-3.5 h-3.5 text-red-400" />
            {t.maps.kpiMostBanned}
          </span>
          <span className="px-1.5 py-0.5 rounded-xs bg-red-500/20 border border-red-500/40 text-red-400 font-mono text-[9px] font-bold">
            BAN
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostBannedMap ? summary.mostBannedMap.name : "—"}
          </span>
          {summary.mostBannedMap && (
            <span className="font-mono text-[16px] font-extrabold text-red-400">
              {summary.mostBannedMap.banRate}%
            </span>
          )}
        </div>
        <div className="font-mono text-[11px] text-muted-fg mt-1">
          {summary.mostBannedMap ? `${summary.mostBannedMap.bansCount} ${t.maps.triadBanned.toLowerCase()}s` : "—"}
        </div>
      </div>

      {/* KPI 3: Most Left as Decider */}
      <div className="clip-card bg-card border border-border hover:border-amber-500/50 p-4 transition-all duration-300 relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-xl pointer-events-none group-hover:bg-amber-500/20 transition-all" />
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-[10px] font-bold text-muted-fg uppercase tracking-widest flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            {t.maps.kpiMostDecider}
          </span>
          <span className="px-1.5 py-0.5 rounded-xs bg-amber-500/20 border border-amber-500/40 text-amber-400 font-mono text-[9px] font-bold">
            DECIDER
          </span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostDeciderMap ? summary.mostDeciderMap.name : "—"}
          </span>
          {summary.mostDeciderMap && (
            <span className="font-mono text-[16px] font-extrabold text-amber-400">
              {summary.mostDeciderMap.deciderCount}x
            </span>
          )}
        </div>
        <div className="font-mono text-[11px] text-muted-fg mt-1">
          {summary.mostDeciderMap ? `${summary.mostDeciderMap.deciderRate}% das séries` : "—"}
        </div>
      </div>
    </div>
  );
}
