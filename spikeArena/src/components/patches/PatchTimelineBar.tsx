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
    <Card className="w-full p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2.5 border-b border-border">
        <div className="flex items-center gap-2">
          <GitCommit className="w-4 h-4 text-primary" />
          <span className="font-display text-xs font-bold tracking-widest text-white uppercase">
            {t.patches.timelineTitle}
          </span>
        </div>
        <div className="text-xs text-muted-fg flex items-center gap-1.5 font-mono tabular-nums">
          <span className="text-primary font-semibold">{t.patches.timelineHint}</span>
          <span>•</span>
          <span>{summaries.length} {t.patches.allPatches.toLowerCase()}</span>
        </div>
      </div>

      {/* Horizontal Scrollable Timeline */}
      <div className="flex items-stretch gap-2.5 overflow-x-auto pb-1.5 pt-0.5">
        {/* All Patches Button */}
        <button
          type="button"
          onClick={() => onOpenPatchModal("all")}
          className="flex-shrink-0 flex flex-col justify-center px-4 py-3 clip-badge border transition-colors text-left min-w-[130px] bg-card-alt/60 border-border text-fg-dim hover:border-primary hover:bg-card-alt hover:text-white group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="flex items-center justify-between gap-1">
            <span className="font-display text-xs font-extrabold tracking-wider uppercase group-hover:text-primary transition-colors">
              {t.patches.allPatches}
            </span>
            <FileText className="w-3.5 h-3.5 text-muted-fg group-hover:text-primary transition-colors" />
          </div>
          <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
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
              className={`flex-shrink-0 flex flex-col justify-between p-3 clip-badge border transition-colors text-left min-w-[185px] relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? "bg-primary/15 border-primary text-white"
                  : "bg-card-alt/60 border-border text-fg-dim hover:border-primary/70 hover:bg-card-alt hover:text-white"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-extrabold text-white group-hover:text-primary transition-colors">
                    v{summary.patch}
                  </span>
                  {isLatest && (
                    <Badge variant="primary" size="sm">
                      NEW
                    </Badge>
                  )}
                </div>
                {summary.date && (
                  <span className="text-[11px] text-muted-fg font-mono tabular-nums">
                    {summary.date}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap my-1 text-[11px] font-mono font-bold tabular-nums">
                {summary.buffs > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-accent bg-accent-dim border border-accent/30 px-1.5 py-0.5">
                    <TrendingUp className="w-2.5 h-2.5" />+{summary.buffs}
                  </span>
                )}
                {summary.nerfs > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-primary bg-primary-dim border border-border-red px-1.5 py-0.5">
                    <TrendingDown className="w-2.5 h-2.5" />-{summary.nerfs}
                  </span>
                )}
                {summary.reworks > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-fg bg-card border border-border px-1.5 py-0.5">
                    <RefreshCw className="w-2.5 h-2.5" />{summary.reworks}
                  </span>
                )}
                {summary.adjustments > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[#eab308] bg-[#eab308]/10 border border-[#eab308]/30 px-1.5 py-0.5">
                    <SlidersHorizontal className="w-2.5 h-2.5" />{summary.adjustments}
                  </span>
                )}
              </div>

              {summary.agents && summary.agents.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 mt-2 pt-1.5 border-t border-border/50">
                  {summary.agents.slice(0, 5).map((agName) => (
                    <span key={agName} title={agName} className="inline-block">
                      <AssetImage
                        src={getAgentIconUrl(agName)}
                        fallbackSrc={getAgentCdnFallbackIcon(agName)}
                        alt={agName}
                        className="w-5 h-5 rounded-xs bg-background border border-border object-cover"
                        fallbackMode="icon"
                      />
                    </span>
                  ))}
                  {summary.agents.length > 5 && (
                    <span className="text-[11px] font-mono text-muted-fg pl-1 tabular-nums">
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
