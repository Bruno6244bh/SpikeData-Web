import React from "react";
import type { MapFiltersState } from "@/api/hooks/useMapsStats";
import { TOURNAMENTS_LIST, REGIONS_LIST } from "@/api/mockAgentsData";
import type { ProTeamItem } from "@/api/mockMapsData";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useLanguage } from "@/context/LanguageContext";
import { Filter, Search, RotateCcw, Trophy, MapPin, ArrowUpDown, Calendar, Shield } from "lucide-react";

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

  const isFiltered =
    filters.year !== "2026" ||
    filters.tournament !== "all" ||
    filters.region !== "all" ||
    filters.team !== "all" ||
    filters.search !== "" ||
    filters.sortBy !== "pickRate";

  return (
    <div className="clip-card bg-card border border-primary/40 p-4 md:p-5 flex flex-col gap-4 shadow-xl">
      {/* Top Bar: Title + Maps Counter Badge (Left) & Region Pills (Right) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Left: Filter title & Cataloged Maps counter */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-primary" />
            <span className="font-display text-[14px] font-extrabold tracking-[0.1em] text-white uppercase">
              {t.maps.filterTitle || "Filter"}
            </span>
          </div>

          <div className="h-4 w-px bg-primary/30 hidden sm:block" />

          {/* Maps Count Badge */}
          <div className="flex items-center gap-2 bg-primary/10 border border-primary/30 px-3 py-1 clip-badge">
            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="font-mono text-[10px] text-muted-fg uppercase tracking-wider">
              {t.maps.kpiTotalMaps}:
            </span>
            <span className="font-display text-[14px] font-black text-primary leading-none">
              {filteredMapsCount}
            </span>
            {filteredMapsCount !== totalMapsCount && (
              <span className="font-mono text-[10px] text-muted-fg/70">
                / {totalMapsCount}
              </span>
            )}
          </div>
        </div>

        {/* Right: Region Pills (All, Americas, EMEA, Pacific, China) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {REGIONS_LIST.map((reg) => {
            const isActive = filters.region === reg.id;
            return (
              <button
                key={reg.id}
                onClick={() => onRegionChange(reg.id)}
                className={`clip-btn flex items-center gap-1.5 px-3 py-1 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/30 scale-[1.02]"
                    : "bg-card-alt text-muted-fg border border-border hover:text-white hover:border-primary/50"
                }`}
              >
                <span>{(t.regions as any)[reg.id] || reg.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />

      {/* Filter Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 items-end">
        {/* Search */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.maps.searchLabel}
          >
            <Search className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.maps.searchLabel}</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.maps.searchPlaceholder}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-mono px-3 focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Year Dropdown */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.maps.year}
          >
            <Calendar className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.maps.year}</span>
          </label>
          <select
            value={filters.year}
            onChange={(e) => onYearChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            <option value="all" className="bg-card text-white">
              Todos os Anos (2023 - 2026)
            </option>
            <option value="2026" className="bg-card text-white">
              2026
            </option>
            <option value="2025" className="bg-card text-white">
              2025
            </option>
            <option value="2024" className="bg-card text-white">
              2024
            </option>
            <option value="2023" className="bg-card text-white">
              2023
            </option>
          </select>
        </div>

        {/* Tournament Dropdown (Dependent on Year) */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.maps.tournaments}
          >
            <Trophy className={`w-3 h-3 flex-shrink-0 ${isYearSelected ? "text-amber-400" : "text-muted-fg/40"}`} />
            <span className="truncate">{t.maps.tournaments}</span>
          </label>
          <select
            value={filters.tournament}
            disabled={!isYearSelected}
            onChange={(e) => onTournamentChange(e.target.value)}
            className={`h-[38px] w-full text-[12px] font-body px-2.5 transition-colors border ${
              !isYearSelected
                ? "bg-card-alt/40 border-border/40 text-muted-fg/50 cursor-not-allowed opacity-60"
                : "bg-card-alt border border-border text-fg focus:outline-none focus:border-primary cursor-pointer"
            }`}
          >
            {!isYearSelected ? (
              <option value="all" className="bg-card text-muted-fg">
                {t.maps.selectYearFirst}
              </option>
            ) : (
              <>
                <option value="all" className="bg-card text-white">
                  {t.maps.allTournamentsYear
                    ? t.maps.allTournamentsYear.replace("{year}", filters.year)
                    : `Todos os Campeonatos (${filters.year})`}
                </option>
                {availableTournaments.map((tItem) => (
                  <option key={tItem.id} value={tItem.id} className="bg-card text-white">
                    {(t.tournaments as any)[tItem.id] || tItem.name}
                  </option>
                ))}
              </>
            )}
          </select>
        </div>

        {/* Team Dropdown */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.maps.team}
          >
            <Shield className="w-3 h-3 text-emerald-400 flex-shrink-0" />
            <span className="truncate">{t.maps.team}</span>
          </label>
          <select
            value={filters.team}
            onChange={(e) => onTeamChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            <option value="all" className="bg-card text-white">
              {t.maps.allTeams}
            </option>
            {availableTeams.map((tm) => (
              <option key={tm.id} value={tm.id} className="bg-card text-white">
                [{tm.tag}] {tm.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Selector */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.maps.sortBy}
          >
            <ArrowUpDown className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.maps.sortBy}</span>
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onSortByChange(e.target.value as MapFiltersState["sortBy"])
            }
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            <option value="pickRate" className="bg-card text-white">{t.maps.sortPick}</option>
            <option value="banRate" className="bg-card text-white">{t.maps.sortBan}</option>
            <option value="deciderCount" className="bg-card text-white">{t.maps.sortDecider}</option>
            <option value="contestRate" className="bg-card text-white">{t.maps.sortContest}</option>
            <option value="matchesPlayed" className="bg-card text-white">{t.maps.sortMatches}</option>
          </select>
        </div>

        {/* Reset Button */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="h-5 hidden xl:block" />
          <button
            onClick={onReset}
            disabled={!isFiltered}
            className={`h-[38px] w-full clip-btn flex items-center justify-center gap-1.5 px-3 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-200 ${
              isFiltered
                ? "bg-primary/20 text-primary border border-primary hover:bg-primary hover:text-white cursor-pointer"
                : "bg-white/5 text-muted-fg border border-white/5 cursor-not-allowed opacity-50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.maps.reset}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
