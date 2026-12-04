import React from "react";
import type { PatchSummaryResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import { TrendingUp, TrendingDown, RefreshCw, SlidersHorizontal, Users, BarChart3 } from "lucide-react";

interface PatchStatsSummaryProps {
  summary: PatchSummaryResponse | null;
  totalFiltered: number;
  selectedAgent: string;
  onSelectAgent: (agent: string) => void;
}

export default function PatchStatsSummary({
  summary,
  totalFiltered,
  selectedAgent,
  onSelectAgent,
}: PatchStatsSummaryProps) {
  const { t } = useLanguage();

  if (!summary) return null;

  const total = summary.total_changes || 1;
  const buffPercent = Math.round((summary.buffs / total) * 100);
  const nerfPercent = Math.round((summary.nerfs / total) * 100);
  const reworkPercent = Math.round((summary.reworks / total) * 100);
  const adjPercent = Math.max(0, 100 - (buffPercent + nerfPercent + reworkPercent));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
      {/* 1. Metric Counter Cards */}
      <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Buffs */}
        <div className="clip-card bg-card border border-border p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-muted-fg uppercase font-bold tracking-wider mb-1">
            <span>{t.patches.buffs}</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-black text-emerald-400">
              {summary.buffs}
            </span>
            <span className="text-xs text-muted-fg font-mono">({buffPercent}%)</span>
          </div>
        </div>

        {/* Nerfs */}
        <div className="clip-card bg-card border border-border p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-muted-fg uppercase font-bold tracking-wider mb-1">
            <span>{t.patches.nerfs}</span>
            <TrendingDown className="w-4 h-4 text-rose-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-black text-rose-400">
              {summary.nerfs}
            </span>
            <span className="text-xs text-muted-fg font-mono">({nerfPercent}%)</span>
          </div>
        </div>

        {/* Reworks */}
        <div className="clip-card bg-card border border-border p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-muted-fg uppercase font-bold tracking-wider mb-1">
            <span>{t.patches.reworks}</span>
            <RefreshCw className="w-4 h-4 text-sky-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-black text-sky-300">
              {summary.reworks}
            </span>
            <span className="text-xs text-muted-fg font-mono">({reworkPercent}%)</span>
          </div>
        </div>

        {/* Adjustments */}
        <div className="clip-card bg-card border border-border p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-muted-fg uppercase font-bold tracking-wider mb-1">
            <span>{t.patches.adjustments}</span>
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl sm:text-3xl font-black text-amber-400">
              {summary.adjustments}
            </span>
            <span className="text-xs text-muted-fg font-mono">({adjPercent}%)</span>
          </div>
        </div>

        {/* Balance Ratio Distribution Bar */}
        <div className="col-span-2 sm:col-span-4 bg-card-alt/50 border border-border p-3 clip-badge">
          <div className="flex items-center justify-between text-xs text-muted-fg font-mono mb-1.5">
            <span className="flex items-center gap-1 font-bold text-fg-dim">
              <BarChart3 className="w-3.5 h-3.5 text-primary" />
              {t.patches.metaImpactTitle}
            </span>
            <span>{summary.total_changes} {t.patches.changes}</span>
          </div>
          <div className="w-full h-2.5 bg-background rounded-full overflow-hidden flex shadow-inner">
            {summary.buffs > 0 && (
              <div
                style={{ width: `${buffPercent}%` }}
                className="h-full bg-emerald-500 transition-all duration-500"
                title={`${t.patches.buffs}: ${summary.buffs}`}
              />
            )}
            {summary.nerfs > 0 && (
              <div
                style={{ width: `${nerfPercent}%` }}
                className="h-full bg-rose-500 transition-all duration-500"
                title={`${t.patches.nerfs}: ${summary.nerfs}`}
              />
            )}
            {summary.reworks > 0 && (
              <div
                style={{ width: `${reworkPercent}%` }}
                className="h-full bg-sky-400 transition-all duration-500"
                title={`${t.patches.reworks}: ${summary.reworks}`}
              />
            )}
            {summary.adjustments > 0 && (
              <div
                style={{ width: `${adjPercent}%` }}
                className="h-full bg-amber-500 transition-all duration-500"
                title={`${t.patches.adjustments}: ${summary.adjustments}`}
              />
            )}
          </div>
        </div>
      </div>

      {/* 2. Affected Agents Selector */}
      <div className="clip-card bg-card border border-border p-3.5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-xs text-muted-fg uppercase font-bold tracking-wider mb-2.5">
            <span className="flex items-center gap-1.5 text-fg-dim">
              <Users className="w-4 h-4 text-primary" />
              {t.patches.agentsChanged} ({summary.agents?.length || 0})
            </span>
            {selectedAgent !== "all" && (
              <button
                type="button"
                onClick={() => onSelectAgent("all")}
                className="text-xs text-primary hover:underline"
              >
                {t.patches.allAgents}
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {summary.agents && summary.agents.length > 0 ? (
              summary.agents.map((agName) => {
                const isActive = selectedAgent.toLowerCase() === agName.toLowerCase();
                return (
                  <button
                    key={agName}
                    type="button"
                    onClick={() => onSelectAgent(isActive ? "all" : agName)}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 clip-badge text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? "bg-[var(--color-primary-btn)] text-white border-primary"
                        : "bg-card-alt border border-border text-fg-dim hover:border-primary/60 hover:text-white"
                    }`}
                  >
                    <AssetImage
                      src={getAgentIconUrl(agName)}
                      fallbackSrc={getAgentCdnFallbackIcon(agName)}
                      alt={agName}
                      className="w-4 h-4 rounded-full object-cover flex-shrink-0"
                      fallbackMode="icon"
                    />
                    <span>{agName}</span>
                  </button>
                );
              })
            ) : (
              <span className="text-xs text-muted-fg font-mono">-</span>
            )}
          </div>
        </div>

        <div className="mt-3 pt-2 border-t border-border/40 text-xs text-muted-fg font-mono flex items-center justify-between">
          <span>{t.patches.showingResults}: <strong className="text-white">{totalFiltered}</strong></span>
          {summary.date && (
            <span>{t.patches.releasedOn}: {summary.date}</span>
          )}
        </div>
      </div>
    </div>
  );
}
