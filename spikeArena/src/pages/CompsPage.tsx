import { useState } from "react";
import { useCompsStats } from "@/api/hooks/useCompsStats";
import { useLanguage } from "@/context/LanguageContext";
import CompFilterBar from "@/components/comps/CompFilterBar";
import CompCard from "@/components/comps/CompCard";
import CompDetailModal from "@/components/comps/CompDetailModal";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";
import SpikeError from "@/components/ui/SpikeError";
import type { TeamComposition } from "@/api/mockAgentsData";
import { SearchX } from "lucide-react";

export default function CompsPage() {
  const { t, language } = useLanguage();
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
    isLoading,
    isError,
    refetch,
    canLoadMore,
    loadMoreComps,
  } = useCompsStats();

  const [selectedComp, setSelectedComp] = useState<TeamComposition | null>(null);

  if (isError) {
    return <SpikeError onRetry={() => refetch()} />;
  }

  return (
    <div className="flex flex-col gap-5 pb-12 fade-in">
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

      {/* Tactical Matrix Table */}
      {isLoading ? (
        <Card padding="lg" className="p-12">
          <SpikeLoader label={t.common.loading} />
        </Card>
      ) : compositions.length > 0 ? (
        <Card className="overflow-hidden">
          {/* Matrix Header */}
          <div className="hidden lg:grid lg:grid-cols-[52px_1fr_160px_84px_160px_36px] items-center gap-4 px-4 py-2.5 bg-card-alt/80 border-b border-border font-mono text-[11px] font-semibold text-muted-fg uppercase tracking-wider">
            <span>#</span>
            <span>{language === "pt" ? "Composição (5 Agentes)" : "Composition (5 Agents)"}</span>
            <span>{t.comps.modalPick}</span>
            <span className="text-right">{t.comps.timesUsed}</span>
            <span>{t.comps.modalWin}</span>
            <span className="sr-only">Details</span>
          </div>

          <div className="divide-y divide-border">
            {compositions.map((comp, idx) => (
              <CompCard
                key={comp.id}
                comp={comp}
                index={idx}
                onSelect={(selected) => setSelectedComp(selected)}
              />
            ))}
          </div>
          {canLoadMore && (
            <div className="p-4 border-t border-border bg-card-alt/40 flex justify-center">
              <Button variant="secondary" onClick={loadMoreComps}>
                {language === "pt" ? "Mostrar mais 20" : "Load 20 more"}
              </Button>
            </div>
          )}
        </Card>
      ) : (
        <Card padding="lg" className="flex flex-col items-center justify-center text-center gap-3 p-12">
          <SearchX className="w-12 h-12 text-muted-fg" />
          <h3 className="font-display text-[20px] font-bold text-white uppercase">
            {t.comps.emptyTitle}
          </h3>
          <p className="font-body text-[14px] text-muted-fg max-w-md">
            {t.comps.emptyDesc}
          </p>
          <Button onClick={resetFilters} className="mt-2">
            {t.comps.clearAll}
          </Button>
        </Card>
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
