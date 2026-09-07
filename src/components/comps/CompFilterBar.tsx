import React from "react";
import type { CompFiltersState } from "@/api/hooks/useCompsStats";
import { MAPS_LIST, TOURNAMENTS_LIST, REGIONS_LIST, ROLE_OPTIONS } from "@/api/mockAgentsData";
import { useLanguage } from "@/context/LanguageContext";
import { Filter, Search, RotateCcw, Trophy, Globe, MapPin, ArrowUpDown, Shield, Target, Compass, Cloud, Sparkles } from "lucide-react";

interface CompFilterBarProps {
  filters: CompFiltersState;
  onTournamentChange: (tournament: string) => void;
  onRegionChange: (region: string) => void;
  onMapChange: (map: string) => void;
  onRoleChange: (role: string) => void;
  onSearchChange: (search: string) => void;
  onSortByChange: (sortBy: "pickRate" | "winRate" | "matchesPlayed" | "roundDiff") => void;
  onReset: () => void;
}

export default function CompFilterBar({
  filters,
  onTournamentChange,
  onRegionChange,
  onMapChange,
  onRoleChange,
  onSearchChange,
  onSortByChange,
  onReset,
}: CompFilterBarProps) {
  const { t } = useLanguage();

  const isFiltered =
    filters.tournament !== "all" ||
    filters.region !== "all" ||
    filters.map !== "all" ||
    filters.role !== "all" ||
    filters.search !== "" ||
    filters.sortBy !== "pickRate";

  return (
    <div className="clip-card bg-card border border-purple-500/50 p-4 md:p-5 flex flex-col gap-4 shadow-xl">
      {/* Top Bar Header & Region Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-purple-400" />
          <span className="font-display text-[13px] font-extrabold tracking-[0.1em] text-white uppercase">
            {t.comps.filterRegion}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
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

      {/* Filter Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-center">
        {/* Search */}
        <div className="flex flex-col gap-1 lg:col-span-2">
          <label className="font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase flex items-center gap-1">
            <Search className="w-3 h-3 text-purple-400" /> {t.comps.searchLabel}
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.comps.searchPlaceholder}
              className="w-full bg-card-alt border border-border text-fg text-[12px] font-mono px-3 py-1.5 focus:outline-none focus:border-purple-500 transition-colors"
            />
          </div>
        </div>

        {/* Tournament Dropdown */}
        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase flex items-center gap-1">
            <Trophy className="w-3 h-3 text-yellow-400" /> {t.comps.tournaments}
          </label>
          <select
            value={filters.tournament}
            onChange={(e) => onTournamentChange(e.target.value)}
            className="bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 py-1.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
          >
            {TOURNAMENTS_LIST.map((tItem) => (
              <option key={tItem.id} value={tItem.id} className="bg-card text-white">
                {(t.tournaments as any)[tItem.id] || tItem.name}
              </option>
            ))}
          </select>
        </div>

        {/* Map Dropdown */}
        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase flex items-center gap-1">
            <MapPin className="w-3 h-3 text-sky-400" /> {t.comps.map}
          </label>
          <select
            value={filters.map}
            onChange={(e) => onMapChange(e.target.value)}
            className="bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 py-1.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
          >
            {MAPS_LIST.map((m) => (
              <option key={m.id} value={m.id} className="bg-card text-white">
                {m.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Selector */}
        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase flex items-center gap-1">
            <ArrowUpDown className="w-3 h-3 text-purple-400" /> {t.comps.sortBy}
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) =>
              onSortByChange(e.target.value as "pickRate" | "winRate" | "matchesPlayed" | "roundDiff")
            }
            className="bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 py-1.5 focus:outline-none focus:border-purple-500 cursor-pointer transition-colors"
          >
            <option value="pickRate" className="bg-card text-white">{t.comps.sortPick}</option>
            <option value="winRate" className="bg-card text-white">{t.comps.sortWin}</option>
            <option value="matchesPlayed" className="bg-card text-white">{t.comps.sortMatches}</option>
            <option value="roundDiff" className="bg-card text-white">{t.comps.sortRoundDiff}</option>
          </select>
        </div>

        {/* Reset Button */}
        <div className="flex items-end h-full pt-4 sm:pt-0">
          <button
            onClick={onReset}
            disabled={!isFiltered}
            className={`w-full clip-btn flex items-center justify-center gap-1.5 py-2 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-200 ${
              isFiltered
                ? "bg-purple-600/30 text-purple-300 border border-purple-500 hover:bg-purple-600 hover:text-white cursor-pointer"
                : "bg-white/5 text-muted-fg border border-white/5 cursor-not-allowed opacity-50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.comps.reset}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
