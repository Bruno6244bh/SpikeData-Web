import React, { useState } from "react";
import { usePatches } from "@/api/hooks/usePatches";
import { useLanguage } from "@/context/LanguageContext";
import PatchTimelineBar from "@/components/patches/PatchTimelineBar";
import PatchPickRateChart from "@/components/patches/PatchPickRateChart";
import PatchDetailModal from "@/components/patches/PatchDetailModal";
import AgentPatchHistoryModal from "@/components/patches/AgentPatchHistoryModal";
import { GitBranch } from "lucide-react";

export default function PatchesPage() {
  const { t } = useLanguage();
  const [patchModalTarget, setPatchModalTarget] = useState<string | null>(null);
  const [historyAgent, setHistoryAgent] = useState<string | null>(null);

  const {
    summaries,
    notes,
    total,
  } = usePatches();

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary font-display text-xs font-black tracking-widest uppercase mb-1">
            <GitBranch className="w-4 h-4" />
            <span>SPIKEDATA // INTELLIGENCE</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            {t.patches.title}
          </h1>
          <p className="text-sm text-muted-fg mt-1 max-w-2xl">
            {t.patches.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="clip-card bg-card border border-border px-4 py-2 text-right">
            <span className="text-[10px] text-muted-fg uppercase font-mono block">
              {t.patches.totalChanges}
            </span>
            <span className="font-display text-xl font-black text-white">
              {total}
            </span>
          </div>
        </div>
      </div>

      {/* 1. Timeline / Version Bar (Top Section - Kept as requested) */}
      <PatchTimelineBar
        summaries={summaries}
        onOpenPatchModal={(patch) => setPatchModalTarget(patch)}
      />

      {/* 2. Main Body: Pick Rate Evolution Timeline Chart */}
      <PatchPickRateChart
        onOpenPatchModal={(patch) => setPatchModalTarget(patch)}
      />

      {/* 3. Patch Detail Modal (Opens when clicking any patch in timeline) */}
      {patchModalTarget && (
        <PatchDetailModal
          patch={patchModalTarget}
          summaries={summaries}
          notes={notes}
          onClose={() => setPatchModalTarget(null)}
          onOpenAgentHistory={(agent) => setHistoryAgent(agent)}
        />
      )}

      {/* 4. Agent Lifetime Balance History Modal */}
      {historyAgent && (
        <AgentPatchHistoryModal
          agentName={historyAgent}
          onClose={() => setHistoryAgent(null)}
        />
      )}
    </div>
  );
}
