import React, { useId, useState } from "react";
import type { MapFiltersState } from "@/api/hooks/useMapsStats";
import { TOURNAMENTS_LIST, REGIONS_LIST } from "@/api/mockAgentsData";
import type { ProTeamItem } from "@/api/mockMapsData";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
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
  Shield,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface MapFilterBarProps {
  filters: MapFiltersState;
  availableTeams: ProTeamItem[];
  totalMapsCount: number;
  filteredMapsCount: number;
  onYearChange: (year: string) => void;
  onTournamentChange: (tournament: string) => void;
  onRegionChange: (region: string) => void;
  onTeamChange: (team: string) => void;
  onSearchChange: (search: string) => void;
  onSortByChange: (sortBy: MapFiltersState["sortBy"]) => void;
  onReset: () => void;
}

export default function MapFilterBar({
  filters,
  availableTeams,
  totalMapsCount,
  filteredMapsCount,
  onYearChange,
  onTournamentChange,
  onRegionChange,
  onTeamChange,
  onSearchChange,
  onSortByChange,
  onReset,
}: MapFilterBarProps) {
  const { t } = useLanguage();
  const [showMore, setShowMore] = useState(false);
  const drawerId = useId();
  const searchId = useId();
  const sortId = useId();
  const yearId = useId();
  const tournamentId = useId();
  const teamId = useId();

  const isYearSelected = Boolean(filters.year && filters.year !== "all");

  const { data: apiTournaments } = useApiTournaments({
    year: filters.year,
    region: filters.region !== "all" ? filters.region : undefined,
  });

  const availableTournaments = React.useMemo<Array<{ id: string; name: string; year: string }>>(() => {
    if (!isYearSelected) return [];
    if (apiTournaments && Array.isArray(apiTournaments) && apiTournaments.length > 0) {
      return apiTournaments;
    }
    return TOURNAMENTS_LIST.filter((tItem) => tItem.id !== "all" && tItem.year === filters.year);
  }, [isYearSelected, apiTournaments, filters.year]);

  const activeSecondaryCount =
    (filters.year !== "2026" ? 1 : 0) +
    (filters.tournament !== "all" ? 1 : 0) +
    (filters.team !== "all" ? 1 : 0);

  const isFiltered =
    activeSecondaryCount > 0 ||
    filters.region !== "all" ||
    filters.search !== "" ||
    filters.sortBy !== "pickRate";

  return (
    <Card variant="accent" padding="md" className="flex flex-col gap-4 shadow-xl">
      {/* Top Bar: Title + Maps Counter Badge (Left) & Region Pills (Right) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="font-display text-[14px] font-extrabold tracking-[0.1em] text-white uppercase">
              {t.maps.filterTitle || "Filter"}
            </span>
          </div>

          <div className="h-4 w-px bg-primary/30 hidden sm:block" />

          <Badge variant="primary" size="md">
            <MapPin className="w-3.5 h-3.5 text-[#ff8590] flex-shrink-0" />
            <span className="text-muted-fg">{t.maps.kpiTotalMaps}:</span>
            <span className="font-display text-[14px] font-black text-white leading-none tabular-nums">
              {filteredMapsCount}
            </span>
            {filteredMapsCount !== totalMapsCount && (
              <span className="font-mono text-xs text-muted-fg tabular-nums">
                / {totalMapsCount}
              </span>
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

      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Primary Filter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_auto_auto] gap-3.5 items-end">
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={searchId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <Search className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.maps.searchLabel}</span>
          </label>
          <input
            id={searchId}
            type="text"
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.maps.searchPlaceholder}
            className="h-[38px] w-full bg-card-alt border border-border text-fg placeholder:text-muted-fg text-xs font-mono px-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary transition-colors"
          />
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={sortId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.maps.sortBy}</span>
          </label>
          <select
            id={sortId}
            value={filters.sortBy}
            onChange={(e) => onSortByChange(e.target.value as MapFiltersState["sortBy"])}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
          >
            <option value="pickRate" className="bg-card text-white">{t.maps.sortPick}</option>
            <option value="banRate" className="bg-card text-white">{t.maps.sortBan}</option>
            <option value="deciderCount" className="bg-card text-white">{t.maps.sortDecider}</option>
            <option value="contestRate" className="bg-card text-white">{t.maps.sortContest}</option>
            <option value="matchesPlayed" className="bg-card text-white">{t.maps.sortMatches}</option>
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
            {activeSecondaryCount > 0 ? ` (+${activeSecondaryCount})` : " (+3)"}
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
          <span className="truncate">{t.maps.reset}</span>
        </Button>
      </div>

      {/* Collapsible Secondary Filters Drawer */}
      {showMore && (
        <div
          id={drawerId}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-3 border-t border-border/70 fade-in"
        >
          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={yearId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{t.maps.year}</span>
            </label>
            <select
              id={yearId}
              value={filters.year}
              onChange={(e) => onYearChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              <option value="all" className="bg-card text-white">{t.maps.allYears}</option>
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
              <Trophy className={`w-3.5 h-3.5 flex-shrink-0 ${isYearSelected ? "text-amber-400" : "text-muted-fg"}`} />
              <span className="truncate">{t.maps.tournaments}</span>
            </label>
            <select
              id={tournamentId}
              value={filters.tournament}
              disabled={!isYearSelected}
              onChange={(e) => onTournamentChange(e.target.value)}
              className={`h-[38px] w-full text-xs font-body px-2.5 transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                !isYearSelected
                  ? "bg-card-alt/50 border-border text-muted-fg cursor-not-allowed opacity-70"
                  : "bg-card-alt border-border text-fg focus:border-primary cursor-pointer"
              }`}
            >
              {!isYearSelected ? (
                <option value="all" className="bg-card text-muted-fg">{t.maps.selectYearFirst}</option>
              ) : (
                <>
                  <option value="all" className="bg-card text-white">
                    {t.maps.allTournamentsYear
                      ? t.maps.allTournamentsYear.replace("{year}", filters.year)
                      : `All Tournaments (${filters.year})`}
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

          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={teamId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
              <span className="truncate">{t.maps.team}</span>
            </label>
            <select
              id={teamId}
              value={filters.team}
              onChange={(e) => onTeamChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              <option value="all" className="bg-card text-white">{t.maps.allTeams}</option>
              {availableTeams.map((tm) => (
                <option key={tm.id} value={tm.id} className="bg-card text-white">
                  [{tm.tag}] {tm.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </Card>
  );
}
