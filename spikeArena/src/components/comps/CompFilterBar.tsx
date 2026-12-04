import React, { useId, useState } from "react";
import type { CompFiltersState } from "@/api/hooks/useCompsStats";
import { MAPS_LIST, TOURNAMENTS_LIST, REGIONS_LIST } from "@/api/mockAgentsData";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useApiMaps } from "@/api/hooks/useApiAgents";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import {
  Filter,
  Search,
  RotateCcw,
  Trophy,
  MapPin,
  ArrowUpDown,
  Calendar,
  Users,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface CompFilterBarProps {
  filters: CompFiltersState;
  totalCompsCount: number;
  filteredCompsCount: number;
  onTournamentChange: (tournament: string) => void;
  onRegionChange: (region: string) => void;
  onMapChange: (map: string) => void;
  onRoleChange: (role: string) => void;
  onTimeRangeChange: (timeRange: string) => void;
  onSearchChange: (search: string) => void;
  onSortByChange: (sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff") => void;
  onReset: () => void;
}

export default function CompFilterBar({
  filters,
  totalCompsCount,
  filteredCompsCount,
  onTournamentChange,
  onRegionChange,
  onMapChange,
  onTimeRangeChange,
  onSearchChange,
  onSortByChange,
  onReset,
}: CompFilterBarProps) {
  const { t, language } = useLanguage();
  const [showMore, setShowMore] = useState(false);
  const drawerId = useId();
  const searchId = useId();
  const mapId = useId();
  const sortId = useId();
  const yearId = useId();
  const tournamentId = useId();

  const isYearSelected = Boolean(filters.timeRange && filters.timeRange !== "all");

  const { data: apiTournaments } = useApiTournaments({
    year: filters.timeRange,
    region: filters.region !== "all" ? filters.region : undefined,
  });

  const availableTournaments = React.useMemo<Array<{ id: string; name: string; year: string }>>(() => {
    if (!isYearSelected) return [];
    if (apiTournaments && Array.isArray(apiTournaments) && apiTournaments.length > 0) {
      return apiTournaments;
    }
    return TOURNAMENTS_LIST.filter((tItem) => tItem.id !== "all" && tItem.year === filters.timeRange);
  }, [isYearSelected, apiTournaments, filters.timeRange]);

  const { data: apiMaps } = useApiMaps({ is_active: true, page_size: 100 });

  const mapOptions = React.useMemo<Array<{ id: string; name: string }>>(() => {
    const items = apiMaps?.items ?? [];
    if (items.length > 0) {
      return items.map((m) => ({ id: m.code || m.name, name: m.name }));
    }
    return MAPS_LIST.map((m) => ({ id: m.id, name: m.name }));
  }, [apiMaps]);

  const handleYearChange = (year: string) => {
    onTimeRangeChange(year);
    if (filters.tournament !== "all") {
      onTournamentChange("all");
    }
  };

  const activeSecondaryCount =
    (filters.timeRange !== "" ? 1 : 0) + (filters.tournament !== "all" ? 1 : 0);

  const isFiltered =
    activeSecondaryCount > 0 ||
    filters.region !== "all" ||
    filters.map !== "all" ||
    filters.role !== "all" ||
    filters.search !== "" ||
    filters.sortBy !== "pickRate";

  return (
    <Card variant="accent" padding="md" className="flex flex-col gap-4 shadow-xl">
      {/* Top Bar: Title + Cataloged Comps Badge (Left) & Region Pills (Right) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="font-display text-[14px] font-extrabold tracking-[0.1em] text-white uppercase">
              {t.comps.filterTitle || "Filter"}
            </span>
          </div>

          <div className="h-4 w-px bg-border-red hidden sm:block" />

          <Badge variant="primary" size="md">
            <Users className="w-3.5 h-3.5 text-[#ff8590] flex-shrink-0" />
            <span className="text-muted-fg">{t.comps.kpiTotal}:</span>
            <span className="font-display text-[14px] font-black text-white leading-none">
              {filteredCompsCount}
            </span>
            {isFiltered && filteredCompsCount !== totalCompsCount && (
              <span className="text-muted-fg">/ {totalCompsCount}</span>
            )}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {REGIONS_LIST.map((reg) => {
            const isActive = filters.region === reg.id;
            return (
              <Button
                key={reg.id}
                variant={isActive ? "primary" : "secondary"}
                size="sm"
                onClick={() => onRegionChange(reg.id)}
              >
                {(t.regions as Record<string, string>)[reg.id] || reg.name}
              </Button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-border-red to-transparent" />

      {/* Primary Filter Controls (3 upfront + More filters + Reset) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_auto_auto] gap-3.5 items-end">
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={searchId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <Search className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.comps.searchLabel}</span>
          </label>
          <input
            id={searchId}
            type="text"
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.comps.searchPlaceholder}
            className="h-[38px] w-full bg-card-alt border border-border text-fg placeholder:text-muted-fg text-xs font-mono px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={mapId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <MapPin className="w-3.5 h-3.5 text-accent flex-shrink-0" />
            <span className="truncate">{t.comps.map}</span>
          </label>
          <select
            id={mapId}
            value={filters.map}
            onChange={(e) => onMapChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
          >
            <option value="all" className="bg-card text-white">
              {language === "pt" ? "Todos os Mapas" : "All Maps"}
            </option>
            {mapOptions.map((m) => (
              <option key={m.id} value={m.id} className="bg-card text-white">
                {m.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={sortId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.comps.sortBy}</span>
          </label>
          <select
            id={sortId}
            value={filters.sortBy}
            onChange={(e) =>
              onSortByChange(e.target.value as "pickRate" | "winRate" | "matchesPlayed" | "roundDiff")
            }
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
          >
            <option value="pickRate" className="bg-card text-white">{t.comps.sortPick}</option>
            <option value="winRate" className="bg-card text-white">{t.comps.sortWin}</option>
            <option value="matchesPlayed" className="bg-card text-white">{t.comps.sortMatches}</option>
            <option value="roundDiff" className="bg-card text-white">{t.comps.sortRoundDiff}</option>
          </select>
        </div>

        <Button
          variant={showMore || activeSecondaryCount > 0 ? "secondary" : "ghost"}
          onClick={() => setShowMore((prev) => !prev)}
          aria-expanded={showMore}
          aria-controls={drawerId}
          className="h-[38px]"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
          <span>
            {showMore ? t.common.hideFilters : t.common.moreFilters}
            {activeSecondaryCount > 0 ? ` (+${activeSecondaryCount})` : " (+2)"}
          </span>
          {showMore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </Button>

        <Button
          variant={isFiltered ? "danger" : "secondary"}
          onClick={onReset}
          disabled={!isFiltered}
          className="h-[38px]"
        >
          <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="truncate">{t.comps.reset}</span>
        </Button>
      </div>

      {/* Collapsible Secondary Filters Drawer */}
      {showMore && (
        <div
          id={drawerId}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-border/70 fade-in"
        >
          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={yearId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{t.comps.period}</span>
            </label>
            <select
              id={yearId}
              value={filters.timeRange}
              onChange={(e) => handleYearChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              <option value="" className="bg-card text-muted-fg">{t.comps.selectYear}</option>
              <option value="2026" className="bg-card text-white">2026</option>
              <option value="2025" className="bg-card text-white">2025</option>
              <option value="2024" className="bg-card text-white">2024</option>
              <option value="2023" className="bg-card text-white">2023</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={tournamentId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Trophy className={`w-3.5 h-3.5 flex-shrink-0 ${isYearSelected ? "text-warn" : "text-muted-fg"}`} />
              <span className="truncate">{t.comps.tournaments}</span>
            </label>
            <select
              id={tournamentId}
              value={filters.tournament}
              disabled={!isYearSelected}
              onChange={(e) => onTournamentChange(e.target.value)}
              className={`h-[38px] w-full text-xs font-body px-2.5 transition-colors border ${
                !isYearSelected
                  ? "bg-card-alt/40 border-border/40 text-muted-fg cursor-not-allowed opacity-60"
                  : "bg-card-alt border-border text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer"
              }`}
            >
              {!isYearSelected ? (
                <option value="all" className="bg-card text-muted-fg">{t.comps.selectYearFirst}</option>
              ) : (
                <>
                  <option value="all" className="bg-card text-white">
                    {t.comps.allTournamentsYear
                      ? t.comps.allTournamentsYear.replace("{year}", filters.timeRange)
                      : `All Tournaments (${filters.timeRange})`}
                  </option>
                  {availableTournaments.map((tItem) => (
                    <option key={tItem.id} value={tItem.id} className="bg-card text-white">
                      {(t.tournaments as Record<string, string>)[tItem.id] || tItem.name}
                    </option>
                  ))}
                </>
              )}
            </select>
          </div>
        </div>
      )}
    </Card>
  );
}
