import React, { useState } from "react";
import { useAgentPatchNotesHistory } from "@/api/hooks/usePatches";
import type { ChangeType } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentIconUrl, getAgentPortraitUrl, getAgentCdnFallbackIcon, getAgentCdnFallbackPortrait } from "@/lib/assets";
import {
  X,
  History,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Zap,
} from "lucide-react";

interface AgentPatchHistoryModalProps {
  agentName: string | null;
  onClose: () => void;
}

export default function AgentPatchHistoryModal({
  agentName,
  onClose,
}: AgentPatchHistoryModalProps) {
  const { t } = useLanguage();
  const [filterType, setFilterType] = useState<"all" | ChangeType>("all");

  const { data: history = [], isLoading } = useAgentPatchNotesHistory(
    agentName,
    filterType === "all" ? undefined : filterType
  );

  if (!agentName) return null;

  const totalBuffs = history.filter((h) => h.change_type === "Buff").length;
  const totalNerfs = history.filter((h) => h.change_type === "Nerf").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-background/80 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-3xl max-h-[85vh] flex flex-col bg-card border border-border clip-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="relative p-5 sm:p-6 bg-card-alt/80 border-b border-border flex items-start justify-between gap-4 overflow-hidden">
          {/* Subtle background agent glow */}
          <div className="absolute right-0 top-0 bottom-0 w-64 opacity-10 pointer-events-none overflow-hidden">
            <img
              src={getAgentPortraitUrl(agentName)}
              alt=""
              className="w-full h-full object-cover object-top"
              onError={(e) => {
                (e.target as HTMLImageElement).src = getAgentCdnFallbackPortrait(agentName);
              }}
            />
          </div>

          <div className="flex items-center gap-4 relative z-10">
            <div className="w-14 h-14 clip-badge bg-background border-2 border-primary overflow-hidden flex-shrink-0">
              <img
                src={getAgentIconUrl(agentName)}
                alt={agentName}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getAgentCdnFallbackIcon(agentName);
                }}
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl font-black text-white tracking-wide uppercase">
                  {agentName}
                </h2>
                <span className="text-xs text-primary font-bold px-2 py-0.5 clip-badge bg-primary/10 border border-primary/40">
                  {history.length} {t.patches.changes}
                </span>
                {totalBuffs > 0 && (
                  <span className="text-xs text-emerald-400 font-bold px-1.5 py-0.5 clip-badge bg-emerald-950/60 border border-emerald-800/60 flex items-center gap-0.5">
                    <TrendingUp className="w-3 h-3" />+{totalBuffs}
                  </span>
                )}
                {totalNerfs > 0 && (
                  <span className="text-xs text-rose-400 font-bold px-1.5 py-0.5 clip-badge bg-rose-950/60 border border-rose-800/60 flex items-center gap-0.5">
                    <TrendingDown className="w-3 h-3" />-{totalNerfs}
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-fg mt-0.5">
                {t.patches.historySubtitle} <strong className="text-white">{agentName}</strong>
              </p>
            </div>
          </div>

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.patches.closeHistory}
            className="w-8 h-8 flex items-center justify-center clip-badge bg-background/80 border border-border text-muted-fg hover:text-white hover:border-primary transition-colors relative z-10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Change Type Filter Pills in Modal */}
        <div className="px-5 py-3 bg-background/60 border-b border-border/60 flex items-center gap-2 flex-wrap">
          <span className="text-[11px] font-mono text-muted-fg uppercase tracking-wider mr-1">
            Filtro:
          </span>
          {(["all", "Buff", "Nerf", "Rework", "Adjustment"] as const).map((type) => {
            const isActive = filterType === type;
            const label =
              type === "all"
                ? t.patches.allTypes
                : type === "Buff"
                ? t.patches.typeBuff
                : type === "Nerf"
                ? t.patches.typeNerf
                : type === "Rework"
                ? t.patches.typeRework
                : t.patches.typeAdjustment;

            return (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-2.5 py-1 text-xs font-semibold clip-badge border transition-all ${
                  isActive
                    ? "bg-primary text-white border-primary"
                    : "bg-card-alt border-border text-muted-fg hover:text-white hover:border-border-red"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Modal Scrollable Content: Timeline of notes */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-border-red scrollbar-track-card-alt/40">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-card-alt/50 animate-pulse clip-card border border-border" />
              ))}
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-12 text-muted-fg">
              <History className="w-10 h-10 mx-auto text-muted-fg/40 mb-2" />
              <p className="text-sm font-semibold">{t.patches.noChangesFound}</p>
            </div>
          ) : (
            <div className="relative border-l-2 border-border/80 ml-3 pl-5 space-y-6">
              {history.map((item) => {
                const isBuff = item.change_type === "Buff";
                const isNerf = item.change_type === "Nerf";
                const isRework = item.change_type === "Rework";

                return (
                  <div key={item.id} className="relative group">
                    {/* Node Dot on Timeline */}
                    <div
                      className={`absolute -left-[27px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-background flex items-center justify-center ${
                        isBuff
                          ? "bg-emerald-500"
                          : isNerf
                          ? "bg-rose-500"
                          : isRework
                          ? "bg-purple-500"
                          : "bg-amber-500"
                      }`}
                    />

                    {/* Note Item Container */}
                    <div className="clip-card bg-card-alt/70 border border-border p-4 transition-all hover:border-primary/40">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-sm font-black text-white">
                            Patch {item.patch}
                          </span>
                          {item.ability && (
                            <span className="text-xs text-primary font-bold flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              {item.ability}
                            </span>
                          )}
                        </div>

                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 clip-badge border ${
                            isBuff
                              ? "bg-emerald-950/80 text-emerald-400 border-emerald-700/60"
                              : isNerf
                              ? "bg-rose-950/80 text-rose-400 border-rose-700/60"
                              : isRework
                              ? "bg-purple-950/80 text-purple-400 border-purple-700/60"
                              : "bg-amber-950/80 text-amber-400 border-amber-700/60"
                          }`}
                        >
                          {item.change_type}
                        </span>
                      </div>

                      {/* Before / After */}
                      {item.before && item.after && (
                        <div className="flex items-center gap-2 text-xs font-mono bg-background/60 p-2 clip-badge mb-2 border border-border/50">
                          {item.property && (
                            <span className="text-muted-fg">{item.property}:</span>
                          )}
                          <span className="text-muted-fg line-through">{item.before}</span>
                          <ArrowRight className="w-3 h-3 text-muted-fg" />
                          <span
                            className={`font-bold ${
                              isBuff
                                ? "text-emerald-400"
                                : isNerf
                                ? "text-rose-400"
                                : "text-white"
                            }`}
                          >
                            {item.after}
                          </span>
                          {item.unit && <span className="text-muted-fg">{item.unit}</span>}
                        </div>
                      )}

                      <p className="text-xs text-fg-dim italic">"{item.original_text}"</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-card-alt/80 border-t border-border flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 clip-btn bg-background border border-border text-xs font-bold text-fg-dim hover:text-white hover:border-primary transition-colors uppercase tracking-wider"
          >
            {t.patches.closeHistory}
          </button>
        </div>
      </div>
    </div>
  );
}
