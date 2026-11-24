import React, { useState } from "react";
import { useCompsStats } from "@/api/hooks/useCompsStats";
import { useLanguage } from "@/context/LanguageContext";
import CompFilterBar from "@/components/comps/CompFilterBar";
import CompCard from "@/components/comps/CompCard";
import CompDetailModal from "@/components/comps/CompDetailModal";
import type { TeamComposition } from "@/api/mockAgentsData";
import { SearchX } from "lucide-react";

export default function CompsPage() {
  const { t } = useLanguage();
  const {
    filters,
    compositions,
    totalCompsCount,
    filteredCompsCount,
    setTournamentFilter,
    setRegionFilter,
    setMapFilter,
    setRoleFilter,
    setTimeRangeFilter,
    setSearchQuery,
    setSortBy,
    resetFilters,
  } = useCompsStats();

  const [selectedComp, setSelectedComp] = useState<TeamComposition | null>(null);

  return (
    <div className="flex flex-col gap-6 pb-12 fade-in">
      {/* Filter Bar with Region, Tournament, Map, Search, Sort & Cataloged Comps */}
      <CompFilterBar
        filters={filters}
        totalCompsCount={totalCompsCount}
        filteredCompsCount={filteredCompsCount}
        onTournamentChange={setTournamentFilter}
        onRegionChange={setRegionFilter}
        onMapChange={setMapFilter}
        onRoleChange={setRoleFilter}
        onTimeRangeChange={setTimeRangeFilter}
        onSearchChange={setSearchQuery}
        onSortByChange={setSortBy}
        onReset={resetFilters}
      />

      {/* Comps List Header Info */}
      <div className="flex items-center justify-end border-b border-purple-500/20 pb-2">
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
      <CompDetailModal
        comp={selectedComp}
        filters={filters}
        onClose={() => setSelectedComp(null)}
      />
    </div>
  );
}
