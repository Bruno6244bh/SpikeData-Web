import React, { useState } from "react";
import { useCompsStats } from "@/api/hooks/useCompsStats";
import { useLanguage } from "@/context/LanguageContext";
import CompFilterBar from "@/components/comps/CompFilterBar";
import CompCard from "@/components/comps/CompCard";
import CompDetailModal from "@/components/comps/CompDetailModal";
import CompStatsSummary from "@/components/comps/CompStatsSummary";
import type { TeamComposition } from "@/api/mockAgentsData";
import { Users, Sparkles, Layers, SearchX } from "lucide-react";

export default function CompsPage() {
  const { t } = useLanguage();
  const {
    filters,
    compositions,
    statsSummary,
    setTournamentFilter,
    setRegionFilter,
    setMapFilter,
    setRoleFilter,
    setSearchQuery,
    setSortBy,
    resetFilters,
  } = useCompsStats();

  const [selectedComp, setSelectedComp] = useState<TeamComposition | null>(null);

  return (
    <div className="flex flex-col gap-8 pb-12 fade-in">
      {/* Hero Header Banner */}
      <div className="clip-card bg-gradient-to-r from-card via-card-alt to-card border border-purple-500/60 p-6 md:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 clip-badge bg-purple-600 text-white font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                {t.comps.intelBadge}
              </span>
              <span className="font-mono text-[11px] text-purple-300">
                {t.comps.subtitle}
              </span>
            </div>

            <h1 className="font-display text-[34px] md:text-[44px] font-black tracking-[0.04em] text-white uppercase leading-none">
              {t.comps.title}
            </h1>
            <p className="font-body text-[14px] text-fg-dim max-w-2xl mt-2">
              {t.comps.desc}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-background/80 border border-purple-500/40 p-4 clip-badge flex-shrink-0">
            <Layers className="w-6 h-6 text-purple-400" />
            <div className="flex flex-col">
              <span className="font-display text-[24px] font-black text-white leading-none">
                {compositions.length}
              </span>
              <span className="font-mono text-[9px] text-muted-fg uppercase tracking-widest mt-0.5">
                {t.comps.compsDisplayed}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Stats Summary */}
      <CompStatsSummary statsSummary={statsSummary} />

      {/* Filter Bar with Region, Tournament, Map, Search, Sort */}
      <CompFilterBar
        filters={filters}
        onTournamentChange={setTournamentFilter}
        onRegionChange={setRegionFilter}
        onMapChange={setMapFilter}
        onRoleChange={setRoleFilter}
        onSearchChange={setSearchQuery}
        onSortByChange={setSortBy}
        onReset={resetFilters}
      />

      {/* Comps List Header */}
      <div className="flex items-center justify-between border-b border-purple-500/30 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-6 bg-purple-500" />
          <h2 className="font-display text-[20px] md:text-[22px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
            {t.comps.listTitle}
          </h2>
        </div>

        <span className="font-mono text-[11px] text-muted-fg">
          {t.comps.listSubtitle}
        </span>
      </div>

      {/* Comps Cards List */}
      {compositions.length > 0 ? (
        <div className="flex flex-col gap-3">
          {compositions.map((comp, idx) => (
            <CompCard
              key={comp.id}
              comp={comp}
              index={idx}
              onSelect={(selected) => setSelectedComp(selected)}
            />
          ))}
        </div>
      ) : (
        <div className="clip-card bg-card border border-border p-12 flex flex-col items-center justify-center text-center gap-3">
          <SearchX className="w-12 h-12 text-muted-fg" />
          <h3 className="font-display text-[20px] font-bold text-white uppercase">
            {t.comps.emptyTitle}
          </h3>
          <p className="font-body text-[14px] text-muted-fg max-w-md">
            {t.comps.emptyDesc}
          </p>
          <button
            onClick={resetFilters}
            className="mt-2 clip-btn bg-purple-600 hover:bg-purple-500 text-white font-display text-[12px] font-bold px-4 py-2 uppercase tracking-wider transition-colors cursor-pointer"
          >
            {t.comps.clearAll}
          </button>
        </div>
      )}

      {/* Detailed Tactical Modal */}
      <CompDetailModal comp={selectedComp} onClose={() => setSelectedComp(null)} />
    </div>
  );
}
