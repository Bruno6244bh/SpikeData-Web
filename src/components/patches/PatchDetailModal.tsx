import React, { useState, useMemo } from "react";
import type { AgentPatchNoteResponse, PatchSummaryResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import PatchNoteCard from "@/components/patches/PatchNoteCard";
import {
  X,
  Sparkles,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  SlidersHorizontal,
  Search,
  Zap,
} from "lucide-react";

interface PatchDetailModalProps {
  patch: string | null;
  summaries: PatchSummaryResponse[];
  notes: AgentPatchNoteResponse[];
  onClose: () => void;
  onOpenAgentHistory: (agent: string) => void;
}

export default function PatchDetailModal({
  patch,
  summaries,
  notes,
  onClose,
  onOpenAgentHistory,
}: PatchDetailModalProps) {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  const currentSummary = useMemo(() => {
    if (!patch) return null;
    return summaries.find((s) => s.patch === patch) || null;
  }, [patch, summaries]);

  // Filtrar as notas do patch selecionado
  const patchNotes = useMemo(() => {
    if (!patch) return [];
    let filtered = patch === "all" ? notes : notes.filter((n) => n.patch === patch);

    if (filterType !== "all") {
      filtered = filtered.filter((n) => n.change_type === filterType);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.agent.toLowerCase().includes(q) ||
          (n.ability && n.ability.toLowerCase().includes(q)) ||
          (n.property && n.property.toLowerCase().includes(q)) ||
          n.original_text.toLowerCase().includes(q)
      );
    }

    return filtered;
  }, [patch, notes, filterType, search]);

  if (!patch) return null;

  const totalBuffs = currentSummary
    ? currentSummary.buffs
    : patchNotes.filter((n) => n.change_type === "Buff").length;
  const totalNerfs = currentSummary
    ? currentSummary.nerfs
    : patchNotes.filter((n) => n.change_type === "Nerf").length;
  const totalReworks = currentSummary
    ? currentSummary.reworks
    : patchNotes.filter((n) => n.change_type === "Rework").length;
  const totalAdjustments = currentSummary
    ? currentSummary.adjustments
    : patchNotes.filter((n) => n.change_type === "Adjustment").length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-background/80 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-card border border-border clip-card shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-card-alt/90 border-b border-border flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-display text-2xl sm:text-3xl font-black text-white tracking-tight uppercase">
                {patch === "all" ? t.patches.allPatches : `PATCH ${patch}`}
              </span>
              {patch === summaries[0]?.patch && (
                <span className="px-2 py-0.5 text-[10px] font-bold bg-primary text-white clip-badge uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  {t.patches.latestPatch}
                </span>
              )}
            </div>
            {currentSummary?.date && (
              <p className="text-xs text-muted-fg font-mono">
                {t.patches.releasedOn}: {currentSummary.date}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.patches.closeHistory}
            className="w-8 h-8 flex items-center justify-center clip-badge bg-background/80 border border-border text-muted-fg hover:text-white hover:border-primary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Metric Badges Strip & Filter Pills */}
        <div className="px-5 py-3 bg-background/60 border-b border-border flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <button
              type="button"
              onClick={() => setFilterType("all")}
              className={`font-mono text-[11px] px-2 py-0.5 clip-badge border transition-colors ${
                filterType === "all"
                  ? "bg-primary text-white border-primary"
                  : "bg-card-alt border-border text-muted-fg hover:text-white"
              }`}
            >
              {patchNotes.length} {t.patches.changes}
            </button>
            {totalBuffs > 0 && (
              <button
                type="button"
                onClick={() => setFilterType(filterType === "Buff" ? "all" : "Buff")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 clip-badge font-bold border transition-colors ${
                  filterType === "Buff"
                    ? "bg-emerald-600 text-white border-emerald-400"
                    : "text-emerald-400 bg-emerald-950/70 border-emerald-800/60 hover:bg-emerald-900/60"
                }`}
              >
                <TrendingUp className="w-3 h-3" />+{totalBuffs} {t.patches.buffs}
              </button>
            )}
            {totalNerfs > 0 && (
              <button
                type="button"
                onClick={() => setFilterType(filterType === "Nerf" ? "all" : "Nerf")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 clip-badge font-bold border transition-colors ${
                  filterType === "Nerf"
                    ? "bg-rose-600 text-white border-rose-400"
                    : "text-rose-400 bg-rose-950/70 border-rose-800/60 hover:bg-rose-900/60"
                }`}
              >
                <TrendingDown className="w-3 h-3" />-{totalNerfs} {t.patches.nerfs}
              </button>
            )}
            {totalReworks > 0 && (
              <button
                type="button"
                onClick={() => setFilterType(filterType === "Rework" ? "all" : "Rework")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 clip-badge font-bold border transition-colors ${
                  filterType === "Rework"
                    ? "bg-purple-600 text-white border-purple-400"
                    : "text-purple-400 bg-purple-950/70 border-purple-800/60 hover:bg-purple-900/60"
                }`}
              >
                <RefreshCw className="w-3 h-3" />{totalReworks} {t.patches.reworks}
              </button>
            )}
            {totalAdjustments > 0 && (
              <button
                type="button"
                onClick={() => setFilterType(filterType === "Adjustment" ? "all" : "Adjustment")}
                className={`inline-flex items-center gap-1 px-2 py-0.5 clip-badge font-bold border transition-colors ${
                  filterType === "Adjustment"
                    ? "bg-amber-600 text-white border-amber-400"
                    : "text-amber-400 bg-amber-950/70 border-amber-800/60 hover:bg-amber-900/60"
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />{totalAdjustments} {t.patches.adjustments}
              </button>
            )}
          </div>

          {/* Quick Search inside Modal */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-fg pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.patches.searchPlaceholder}
              className="w-full bg-card-alt border border-border pl-8 pr-3 py-1.5 text-xs text-white placeholder-muted-fg focus:outline-none focus:border-primary clip-badge"
            />
          </div>
        </div>

        {/* Scrollable Notes Feed */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 scrollbar-thin scrollbar-thumb-border-red scrollbar-track-card-alt/40">
          {patchNotes.length === 0 ? (
            <div className="text-center py-12 text-muted-fg">
              <Zap className="w-10 h-10 mx-auto text-muted-fg/40 mb-2" />
              <p className="text-sm font-semibold">{t.patches.noChangesFound}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {patchNotes.map((note) => (
                <PatchNoteCard
                  key={`${note.id}-${note.agent}-${note.ability || "base"}`}
                  note={note}
                  onOpenAgentHistory={onOpenAgentHistory}
                />
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-card-alt/80 border-t border-border flex items-center justify-between">
          <span className="text-[11px] text-muted-fg font-mono">
            {t.patches.showingResults}: <strong className="text-white">{patchNotes.length}</strong>
          </span>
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
