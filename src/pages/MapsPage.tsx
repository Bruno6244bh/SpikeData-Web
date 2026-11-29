import React, { useState } from "react";
import { useMapsStats } from "@/api/hooks/useMapsStats";
import { useLanguage } from "@/context/LanguageContext";
import MapFilterBar from "@/components/maps/MapFilterBar";
import MapStatsSummary from "@/components/maps/MapStatsSummary";
import MapPickBanChartSection from "@/components/maps/MapPickBanChartSection";
import MapCard from "@/components/maps/MapCard";
import MapDetailModal from "@/components/maps/MapDetailModal";
import type { MapMetrics } from "@/api/mockMapsData";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";
import SpikeError from "@/components/ui/SpikeError";
import { SearchX } from "lucide-react";

export default function MapsPage() {
  const { t } = useLanguage();
  const {
    filters,
    maps,
    summary,
    availableTeams,
    setYearFilter,
    setTournamentFilter,
    setRegionFilter,
    setTeamFilter,
    setSearchQuery,
    setSortBy,
    resetFilters,
    isLoading,
    isError,
    refetch,
  } = useMapsStats();

  const [selectedMap, setSelectedMap] = useState<MapMetrics | null>(null);

  if (isError) {
    return <SpikeError onRetry={() => refetch()} />;
  }

  return (
    <div className="flex flex-col gap-6 pb-12 fade-in">
      {/* 1. Global Filter Bar */}
      <MapFilterBar
        filters={filters}
        availableTeams={availableTeams}
        totalMapsCount={11}
        filteredMapsCount={maps.length}
        onYearChange={setYearFilter}
        onTournamentChange={setTournamentFilter}
        onRegionChange={setRegionFilter}
        onTeamChange={setTeamFilter}
        onSearchChange={setSearchQuery}
        onSortByChange={setSortBy}
        onReset={resetFilters}
      />

      {/* 2. Top Summary KPI Cards */}
      <MapStatsSummary summary={summary} />

      {/* 3. Comparative Chart & Top 3 Podium */}
      <MapPickBanChartSection
        maps={maps}
        onSelectMap={(map) => setSelectedMap(map)}
      />

      {/* Maps Catalog Section Header */}
      <div className="flex items-center justify-between border-b border-primary/20 pb-2">
        <h3 className="font-display text-[15px] font-black text-white uppercase tracking-wider">
          {t.maps.title} ({maps.length})
        </h3>
        <span className="font-mono text-xs text-muted-fg">
          {t.maps.subtitle}
        </span>
      </div>

      {/* 4. Grid of Map Cards */}
      {isLoading ? (
        <Card padding="lg" className="p-12">
          <SpikeLoader label={t.common.loading} />
        </Card>
      ) : maps.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {maps.map((map, idx) => (
            <MapCard
              key={map.id}
              map={map}
              index={idx}
              onSelect={(m) => setSelectedMap(m)}
            />
          ))}
        </div>
      ) : (
        <Card padding="lg" className="p-12 flex flex-col items-center justify-center text-center gap-3">
          <SearchX className="w-12 h-12 text-muted-fg" />
          <h3 className="font-display text-[20px] font-bold text-white uppercase">
            {t.maps.emptyTitle}
          </h3>
          <p className="font-body text-[14px] text-muted-fg max-w-md">
            {t.maps.emptyDesc}
          </p>
          <Button variant="primary" size="md" onClick={resetFilters} className="mt-2">
            {t.maps.clearAll}
          </Button>
        </Card>
      )}

      {/* 5. Detailed Tactical Veto Modal */}
      <MapDetailModal map={selectedMap} onClose={() => setSelectedMap(null)} />
    </div>
  );
}
