import React from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { useLanguage } from "@/context/LanguageContext";
import { Users, Trophy, Sparkles, TrendingUp, ShieldCheck, Flame } from "lucide-react";

interface CompStatsSummaryProps {
  statsSummary: {
    totalComps: number;
    avgPickRate: string;
    avgWinRate: string;
    highestWinComp: TeamComposition | null;
  };
}

export default function CompStatsSummary({ statsSummary }: CompStatsSummaryProps) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
      {/* Metric 1 */}
      <div className="clip-card bg-card border border-border p-4 flex items-center gap-4 relative overflow-hidden">
        <div className="w-10 h-10 clip-badge bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400 flex-shrink-0">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] text-muted-fg uppercase tracking-widest block">{t.comps.kpiTotal}</span>
          <span className="font-display text-[22px] font-black text-white leading-none">
            {statsSummary.totalComps}
          </span>
          <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.kpiTotalSub}</span>
        </div>
      </div>

      {/* Metric 2 */}
      <div className="clip-card bg-card border border-border p-4 flex items-center gap-4 relative overflow-hidden">
        <div className="w-10 h-10 clip-badge bg-accent/20 border border-accent/40 flex items-center justify-center text-accent flex-shrink-0">
          <TrendingUp className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] text-muted-fg uppercase tracking-widest block">{t.comps.kpiAvgPick}</span>
          <span className="font-display text-[22px] font-black text-accent leading-none">
            {statsSummary.avgPickRate}%
          </span>
          <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.kpiAvgPickSub}</span>
        </div>
      </div>

      {/* Metric 3 */}
      <div className="clip-card bg-card border border-border p-4 flex items-center gap-4 relative overflow-hidden">
        <div className="w-10 h-10 clip-badge bg-sky-500/20 border border-sky-500/40 flex items-center justify-center text-sky-400 flex-shrink-0">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] text-muted-fg uppercase tracking-widest block">{t.comps.kpiAvgWin}</span>
          <span className="font-display text-[22px] font-black text-white leading-none">
            {statsSummary.avgWinRate}%
          </span>
          <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.kpiAvgWinSub}</span>
        </div>
      </div>

      {/* Metric 4 */}
      <div className="clip-card bg-card border border-border p-4 flex items-center gap-4 relative overflow-hidden">
        <div className="w-10 h-10 clip-badge bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 flex-shrink-0">
          <Flame className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] text-muted-fg uppercase tracking-widest block">{t.comps.kpiTopWin}</span>
          <span className="font-display text-[20px] font-black text-amber-400 leading-none truncate block">
            {statsSummary.highestWinComp ? `${statsSummary.highestWinComp.winRate}%` : "-"}
          </span>
          <span className="text-[9px] text-muted-fg mt-1 block truncate">
            {statsSummary.highestWinComp ? `${statsSummary.highestWinComp.name} (${statsSummary.highestWinComp.bestMap})` : t.comps.kpiNoResult}
          </span>
        </div>
      </div>
    </div>
  );
}
