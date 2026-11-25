import React from "react";
import type { PatchSummaryResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import { GitCommit, TrendingUp, TrendingDown, RefreshCw, SlidersHorizontal, FileText } from "lucide-react";

interface PatchTimelineBarProps {
  summaries: PatchSummaryResponse[];
  onOpenPatchModal: (patch: string) => void;
  selectedPatch?: string;
}

export default function PatchTimelineBar({
  summaries,
  onOpenPatchModal,
  selectedPatch,
}: PatchTimelineBarProps) {
  const { t } = useLanguage();

  return (
    <Card className="w-full p-4 mb-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-border/60">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-primary" />
          <span className="font-display text-xs font-bold tracking-widest text-white uppercase">
            {t.patches.timelineTitle}
          </span>
        </div>
        <div className="text-xs text-muted-fg flex items-center gap-1.5 font-mono">
          <span className="text-primary font-bold">{t.patches.timelineHint}</span>
          <span>•</span>
          <span>{summaries.length} {t.patches.allPatches.toLowerCase()}</span>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline */}
      <div className="flex items-stretch gap-3 overflow-x-auto pb-2 pt-1 scrollbar-thin scrollbar-thumb-border-red scrollbar-track-card-alt/40">
        {/* All Patches Button */}
        <button
          type="button"
          onClick={() => onOpenPatchModal("all")}
          className="flex-shrink-0 flex flex-col justify-center px-4 py-3 clip-badge border transition-all text-left min-w-[130px] bg-card-alt/60 border-border text-fg-dim hover:border-primary hover:bg-card-alt hover:text-white group cursor-pointer"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="font-display text-xs font-black tracking-wider uppercase group-hover:text-primary transition-colors">
              {t.patches.allPatches}
            </span>
            <FileText className="w-3.5 h-3.5 text-muted-fg group-hover:text-primary transition-colors" />
          </div>
          <div className="text-xs text-muted-fg mt-1">
            {summaries.reduce((acc, s) => acc + s.total_changes, 0)} {t.patches.changes}
          </div>
        </button>

        {/* Individual Patches */}
        {summaries.map((summary, idx) => {
          const isSelected = selectedPatch === summary.patch;
          const isLatest = idx === 0;

          return (
            <button
              key={summary.patch}
              type="button"
              onClick={() => onOpenPatchModal(summary.patch)}
              className={`flex-shrink-0 flex flex-col justify-between p-3 clip-badge border transition-all text-left min-w-[190px] relative group cursor-pointer ${
                isSelected
                  ? "bg-primary/20 border-primary text-white shadow-[0_0_16px_rgba(255,70,85,0.25)]"
                  : "bg-card-alt/70 border-border text-fg-dim hover:border-primary/80 hover:bg-card-alt hover:text-white"
              }`}
            >
              {/* Header: Patch version & Latest badge */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-black text-white group-hover:text-primary transition-colors">
                    v{summary.patch}
                  </span>
                  {isLatest && (
                    <Badge color="var(--color-primary)" size="sm">
                      NEW
                    </Badge>
                  )}
                </div>
                {summary.date && (
                  <span className="text-xs text-muted-fg font-mono">
                    {summary.date}
                  </span>
                )}
              </div>

              {/* Badges: Buffs, Nerfs, Reworks, Adjustments */}
              <div className="flex items-center gap-1.5 flex-wrap my-1.5 text-xs font-bold">
                {summary.buffs > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-1.5 py-0.5 rounded-sm">
                    <TrendingUp className="w-2.5 h-2.5" />+{summary.buffs}
                  </span>
                )}
                {summary.nerfs > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-rose-400 bg-rose-950/60 border border-rose-800/60 px-1.5 py-0.5 rounded-sm">
                    <TrendingDown className="w-2.5 h-2.5" />-{summary.nerfs}
                  </span>
                )}
                {summary.reworks > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-sky-300 bg-sky-950/60 border border-sky-800/60 px-1.5 py-0.5 rounded-sm">
                    <RefreshCw className="w-2.5 h-2.5" />{summary.reworks}
                  </span>
                )}
                {summary.adjustments > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-amber-400 bg-amber-950/60 border border-amber-800/60 px-1.5 py-0.5 rounded-sm">
                    <SlidersHorizontal className="w-2.5 h-2.5" />{summary.adjustments}
                  </span>
                )}
              </div>

              {/* Agent mini avatars */}
              {summary.agents && summary.agents.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 mt-2 pt-1.5 border-t border-border/40">
                  {summary.agents.slice(0, 5).map((agName) => (
                    <span key={agName} title={agName} className="inline-block">
                      <AssetImage
                        src={getAgentIconUrl(agName)}
                        fallbackSrc={getAgentCdnFallbackIcon(agName)}
                        alt={agName}
                        className="w-5 h-5 rounded-full bg-background border border-border object-cover"
                        fallbackMode="icon"
                      />
                    </span>
                  ))}
                  {summary.agents.length > 5 && (
                    <span className="text-xs font-mono text-muted-fg pl-1">
                      +{summary.agents.length - 5}
                    </span>
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </Card>
  );
}
