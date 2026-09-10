import React from "react";
import type { AgentPatchNoteResponse, ChangeType } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  SlidersHorizontal,
  ArrowRight,
  History,
  Zap,
  Quote,
} from "lucide-react";

interface PatchNoteCardProps {
  note: AgentPatchNoteResponse;
  onOpenAgentHistory: (agentName: string) => void;
}

export default function PatchNoteCard({ note, onOpenAgentHistory }: PatchNoteCardProps) {
  const { t } = useLanguage();

  const getChangeTypeConfig = (type: ChangeType) => {
    switch (type) {
      case "Buff":
        return {
          label: t.patches.typeBuff,
          icon: TrendingUp,
          badgeClass: "bg-emerald-950/80 text-emerald-400 border-emerald-600/60",
          borderAccent: "border-l-emerald-500",
          afterColor: "text-emerald-400",
        };
      case "Nerf":
        return {
          label: t.patches.typeNerf,
          icon: TrendingDown,
          badgeClass: "bg-rose-950/80 text-rose-400 border-rose-600/60",
          borderAccent: "border-l-rose-500",
          afterColor: "text-rose-400",
        };
      case "Rework":
        return {
          label: t.patches.typeRework,
          icon: RefreshCw,
          badgeClass: "bg-purple-950/80 text-purple-400 border-purple-600/60",
          borderAccent: "border-l-purple-500",
          afterColor: "text-purple-400",
        };
      case "Adjustment":
      default:
        return {
          label: t.patches.typeAdjustment,
          icon: SlidersHorizontal,
          badgeClass: "bg-amber-950/80 text-amber-400 border-amber-600/60",
          borderAccent: "border-l-amber-500",
          afterColor: "text-amber-400",
        };
    }
  };

  const config = getChangeTypeConfig(note.change_type);
  const IconComponent = config.icon;
  const hasMetricComparison = Boolean(note.before && note.after);

  return (
    <div
      className={`group clip-card bg-card border border-border p-4 md:p-5 transition-all duration-200 hover:border-border-red/60 hover:shadow-lg hover:shadow-primary/5 border-l-4 ${config.borderAccent}`}
    >
      {/* Top Bar: Agent identity, Patch version, and ChangeType badge */}
      <div className="flex items-start justify-between gap-3 mb-3.5 pb-3 border-b border-border/60">
        <div className="flex items-center gap-3">
          {/* Agent Avatar */}
          <div className="relative w-11 h-11 clip-badge bg-card-alt border border-border overflow-hidden flex-shrink-0 group-hover:scale-105 transition-transform">
            <img
              src={getAgentIconUrl(note.agent)}
              alt={note.agent}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getAgentCdnFallbackIcon(note.agent);
              }}
            />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-extrabold text-white group-hover:text-primary transition-colors">
                {note.agent}
              </h3>
              <span className="px-1.5 py-0.5 text-[10px] font-mono bg-card-alt border border-border text-muted-fg clip-badge">
                v{note.patch}
              </span>
            </div>
            {note.ability && (
              <div className="flex items-center gap-1.5 text-xs text-primary font-bold mt-0.5">
                <Zap className="w-3 h-3" />
                <span>{note.ability}</span>
              </div>
            )}
          </div>
        </div>

        {/* Change Type Badge */}
        <div className="flex flex-col items-end gap-1.5">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black tracking-wider uppercase clip-badge border ${config.badgeClass}`}
          >
            <IconComponent className="w-3 h-3" />
            {config.label}
          </span>
          {note.date && (
            <span className="text-[10px] text-muted-fg font-mono">
              {note.date}
            </span>
          )}
        </div>
      </div>

      {/* Middle: Metric Delta Comparison (Before ➔ After) */}
      {hasMetricComparison ? (
        <div className="bg-card-alt/70 border border-border/80 p-3 clip-badge mb-3 flex flex-wrap items-center justify-between gap-3">
          {note.property && (
            <div className="text-xs">
              <span className="text-muted-fg font-mono uppercase text-[10px] block">
                {t.patches.property}
              </span>
              <span className="text-white font-semibold">{note.property}</span>
            </div>
          )}

          <div className="flex items-center gap-2.5 font-mono text-sm ml-auto">
            {/* Before */}
            <div className="text-right">
              <span className="text-[9px] text-muted-fg uppercase block">
                {t.patches.before}
              </span>
              <span className="text-muted-fg line-through">{note.before}</span>
            </div>

            <ArrowRight className="w-4 h-4 text-muted-fg" />

            {/* After */}
            <div>
              <span className="text-[9px] text-muted-fg uppercase block">
                {t.patches.after}
              </span>
              <span className={`font-bold ${config.afterColor}`}>
                {note.after}
              </span>
            </div>

            {note.unit && (
              <span className="text-[11px] text-muted-fg self-end mb-0.5">
                {note.unit}
              </span>
            )}
          </div>
        </div>
      ) : (
        note.property && (
          <div className="text-xs text-muted-fg font-mono mb-2">
            <strong className="text-white font-semibold">{note.property}</strong>
          </div>
        )
      )}

      {/* Official Riot Excerpt Text */}
      <div className="relative bg-background/50 border-l-2 border-primary/40 pl-3 py-2 pr-2 text-xs text-fg-dim font-sans leading-relaxed mb-3 italic">
        <Quote className="w-3.5 h-3.5 text-primary/30 inline-block mr-1 -mt-1" />
        "{note.original_text}"
      </div>

      {/* Footer: Action button to open full agent history */}
      <div className="flex items-center justify-end pt-2 border-t border-border/40">
        <button
          type="button"
          onClick={() => onOpenAgentHistory(note.agent)}
          className="inline-flex items-center gap-1.5 text-xs text-muted-fg hover:text-primary transition-colors font-semibold group/btn"
        >
          <History className="w-3.5 h-3.5 group-hover/btn:rotate-[-45deg] transition-transform" />
          <span>{t.patches.viewAgentHistory}</span>
        </button>
      </div>
    </div>
  );
}
