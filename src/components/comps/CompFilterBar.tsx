import React from "react";
import type { CompFiltersState } from "@/api/hooks/useCompsStats";
import { MAPS_LIST, TOURNAMENTS_LIST, REGIONS_LIST } from "@/api/mockAgentsData";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useApiMaps } from "@/api/hooks/useApiAgents";
import { useLanguage } from "@/context/LanguageContext";
import { Filter, Search, RotateCcw, Trophy, MapPin, ArrowUpDown, Calendar, Users } from "lucide-react";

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

  const isFiltered =
    filters.tournament !== "all" ||
    filters.region !== "all" ||
    filters.map !== "all" ||
    filters.role !== "all" ||
    filters.timeRange !== "" ||
    filters.search !== "" ||
    filters.sortBy !== "pickRate";

  return (
    <div className="clip-card bg-card border border-purple-500/50 p-4 md:p-5 flex flex-col gap-4 shadow-xl">
      {/* Top Bar: Title + Cataloged Comps Badge (Left) & Region Pills (Right) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Left: Filter title & Cataloged Comps counter */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-purple-400" />
            <span className="font-display text-[14px] font-extrabold tracking-[0.1em] text-white uppercase">
              {t.comps.filterTitle || "Filter"}
            </span>
          </div>

          <div className="h-4 w-px bg-purple-500/30 hidden sm:block" />

          {/* Cataloged Comps Badge - counts all cataloged comps initially, updates with filters */}
          <div className="flex items-center gap-2 bg-purple-500/10 border border-purple-500/30 px-3 py-1 clip-badge">
            <Users className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <span className="font-mono text-[10px] text-muted-fg uppercase tracking-wider">
              {t.comps.kpiTotal}:
            </span>
            <span className="font-display text-[14px] font-black text-purple-300 leading-none">
              {filteredCompsCount}
            </span>
            {isFiltered && filteredCompsCount !== totalCompsCount && (
              <span className="font-mono text-[10px] text-muted-fg/70">
                / {totalCompsCount}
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
                    ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30 scale-[1.02]"
                    : "bg-card-alt text-muted-fg border border-border hover:text-white hover:border-purple-500/50"
                }`}
              >
                <span>{(t.regions as any)[reg.id] || reg.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />

      {/* Filter Controls Grid - Vertically aligned and responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 items-end">
        {/* Search */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.comps.searchLabel}
          >
            <Search className="w-3 h-3 text-purple-400 flex-shrink-0" />
            <span className="truncate">{t.comps.searchLabel}</span>
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.comps.searchPlaceholder}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-mono px-3 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Year Dropdown */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.comps.period}
          >
            <Calendar className="w-3 h-3 text-purple-400 flex-shrink-0" />
            <span className="truncate">{t.comps.period}</span>
          </label>
          <select
            value={filters.timeRange}
            onChange={(e) => handleYearChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
          >
            <option value="" className="bg-card text-muted-fg">
              {t.comps.selectYear}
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

        {/* Tournament Dropdown */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.comps.tournaments}
          >
            <Trophy className={`w-3 h-3 flex-shrink-0 ${isYearSelected ? "text-yellow-400" : "text-muted-fg/40"}`} />
            <span className="truncate">{t.comps.tournaments}</span>
          </label>
          <select
            value={filters.tournament}
            disabled={!isYearSelected}
            onChange={(e) => onTournamentChange(e.target.value)}
            className={`h-[38px] w-full text-[12px] font-body px-2.5 transition-colors border ${
              !isYearSelected
                ? "bg-card-alt/40 border-border/40 text-muted-fg/50 cursor-not-allowed opacity-60"
                : "bg-card-alt border-border text-fg focus:outline-none focus:border-purple-500 cursor-pointer"
            }`}
          >
            {!isYearSelected ? (
              <option value="all" className="bg-card text-muted-fg">
                {t.comps.selectYearFirst}
              </option>
            ) : (
              <>
                <option value="all" className="bg-card text-white">
                  {t.comps.allTournamentsYear
                    ? t.comps.allTournamentsYear.replace("{year}", filters.timeRange)
                    : `Todos os Campeonatos (${filters.timeRange})`}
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

        {/* Map Dropdown */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.comps.map}
          >
            <MapPin className="w-3 h-3 text-sky-400 flex-shrink-0" />
            <span className="truncate">{t.comps.map}</span>
          </label>
          <select
            value={filters.map}
            onChange={(e) => onMapChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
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

        {/* Sort By Selector */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.comps.sortBy}
          >
            <ArrowUpDown className="w-3 h-3 text-purple-400 flex-shrink-0" />
            <span className="truncate">{t.comps.sortBy}</span>
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onSortByChange(e.target.value as "pickRate" | "winRate" | "matchesPlayed" | "roundDiff")
            }
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
          >
            <option value="pickRate" className="bg-card text-white">{t.comps.sortPick}</option>
            <option value="winRate" className="bg-card text-white">{t.comps.sortWin}</option>
            <option value="matchesPlayed" className="bg-card text-white">{t.comps.sortMatches}</option>
            <option value="roundDiff" className="bg-card text-white">{t.comps.sortRoundDiff}</option>
          </select>
        </div>

        {/* Reset Button - Perfectly aligned with inputs */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="h-5 hidden xl:block" />
          <button
            onClick={onReset}
            disabled={!isFiltered}
            className={`h-[38px] w-full clip-btn flex items-center justify-center gap-1.5 px-3 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-200 ${
              isFiltered
                ? "bg-purple-600/30 text-purple-300 border border-purple-500 hover:bg-purple-600 hover:text-white cursor-pointer"
                : "bg-white/5 text-muted-fg border border-white/5 cursor-not-allowed opacity-50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.comps.reset}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
