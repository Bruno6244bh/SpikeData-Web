import React, { useState } from "react";
import { usePatches } from "@/api/hooks/usePatches";
import { useLanguage } from "@/context/LanguageContext";
import PatchTimelineBar from "@/components/patches/PatchTimelineBar";
import PatchPickRateChart from "@/components/patches/PatchPickRateChart";
import PatchDetailModal from "@/components/patches/PatchDetailModal";
import AgentPatchHistoryModal from "@/components/patches/AgentPatchHistoryModal";
import Card from "@/components/ui/Card";
import SpikeLoader from "@/components/ui/SpikeLoader";
import SpikeError from "@/components/ui/SpikeError";

export default function PatchesPage() {
  const { t } = useLanguage();
  const [patchModalTarget, setPatchModalTarget] = useState<string | null>(null);
  const [historyAgent, setHistoryAgent] = useState<string | null>(null);

  const {
    summaries,
    notes,
    total,
    isLoading,
    isError,
    refetch,
  } = usePatches();

  if (isLoading) {
    return <SpikeLoader label={t.common.loading} className="py-20" />;
  }

  if (isError || (summaries.length === 0 && notes.length === 0)) {
    return <SpikeError onRetry={() => refetch()} />;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white tracking-tight uppercase">
            {t.patches.title}
          </h1>
          <p className="text-sm text-muted-fg mt-1 max-w-2xl">
            {t.patches.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Card padding="sm" className="px-4 py-2 text-right">
            <span className="text-xs text-muted-fg uppercase font-mono block">
              {t.patches.totalChanges}
            </span>
            <span className="font-display text-xl font-black text-white tabular-nums">
              {total}
            </span>
          </Card>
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
