import React from "react";
import type { FilterState } from "@/api/hooks/useAgentsStats";
import { MAPS_LIST, TOURNAMENTS_LIST, REGIONS_LIST, ROLE_OPTIONS } from "@/api/mockAgentsData";
import { useApiMaps } from "@/api/hooks/useApiAgents";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useLanguage } from "@/context/LanguageContext";
import {
  Shield,
  Target,
  Compass,
  Cloud,
  Sparkles,
  Search,
  RotateCcw,
  Filter,
  Calendar,
  Trophy,
  Globe,
  MapPin,
} from "lucide-react";

interface AgentFilterBarProps {
  filters: FilterState;
  onRoleChange: (role: string) => void;
  onMapChange: (map: string) => void;
  onTournamentChange: (tournament: string) => void;
  onRegionChange: (region: string) => void;
  onTimeRangeChange: (timeRange: string) => void;
  onSearchChange: (search: string) => void;
  onReset: () => void;
}

export default function AgentFilterBar({
  filters,
  onRoleChange,
  onMapChange,
  onTournamentChange,
  onRegionChange,
  onTimeRangeChange,
  onSearchChange,
  onReset,
}: AgentFilterBarProps) {
  const { t, language } = useLanguage();

  const apiYear = /^\d{4}$/.test(filters.timeRange) ? filters.timeRange : undefined;
  const { data: apiTournaments } = useApiTournaments({
    year: apiYear,
    region: filters.region !== "all" ? filters.region : undefined,
  });
  const { data: apiMaps } = useApiMaps({ is_active: true, page_size: 100 });

  const availableTournaments = React.useMemo<Array<{ id: string; name: string }>>(() => {
    if (apiTournaments && apiTournaments.length > 0) {
      return apiTournaments.map((item) => ({ id: item.id, name: item.name }));
    }
    return TOURNAMENTS_LIST.filter(
      (item) => item.id !== "all" && (apiYear ? item.year === apiYear : true)
    ).map((item) => ({ id: item.id, name: item.name }));
  }, [apiTournaments, apiYear]);

  const mapOptions = React.useMemo<Array<{ id: string; name: string }>>(() => {
    const items = apiMaps?.items ?? [];
    if (items.length > 0) {
      return items.map((m) => ({ id: m.code || m.name, name: m.name }));
    }
    return MAPS_LIST.map((m) => ({ id: m.id, name: m.name }));
  }, [apiMaps]);

  const getRoleIcon = (roleId: string) => {
    switch (roleId) {
      case "Duelist":
        return <Target className="w-3.5 h-3.5" />;
      case "Initiator":
        return <Compass className="w-3.5 h-3.5" />;
      case "Controller":
        return <Cloud className="w-3.5 h-3.5" />;
      case "Sentinel":
        return <Shield className="w-3.5 h-3.5" />;
      default:
        return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  const getRoleLabel = (roleId: string) => {
    switch (roleId) {
      case "Duelist":
        return t.roles.Duelists;
      case "Initiator":
        return t.roles.Initiators;
      case "Controller":
        return t.roles.Controllers;
      case "Sentinel":
        return t.roles.Sentinels;
      default:
        return t.roles.all;
    }
  };

  const isFiltered =
    filters.role !== "all" ||
    filters.map !== "all" ||
    filters.tournament !== "all" ||
    filters.region !== "all" ||
    filters.timeRange !== "1m" ||
    filters.search !== "";

  return (
    <div className="clip-card bg-card border border-border-red p-4 md:p-5 flex flex-col gap-4 shadow-xl">
      {/* Top row: Role filter pills */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-primary" />
          <span className="font-display text-[13px] font-bold tracking-[0.1em] text-white uppercase">
            {t.agents.filterRole}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {ROLE_OPTIONS.map((r) => {
            const isActive = filters.role === r.id;
            return (
              <button
                key={r.id}
                onClick={() => onRoleChange(r.id)}
                className={`clip-btn flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 font-display text-[11px] sm:text-[12px] font-bold tracking-[0.08em] uppercase transition-all duration-200 cursor-pointer ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/30 scale-[1.02]"
                    : "bg-card-alt text-muted-fg border border-border hover:text-white hover:border-border-red"
                }`}
                style={
                  isActive && r.id !== "all"
                    ? { backgroundColor: r.color, borderColor: r.color }
                    : {}
                }
              >
                {getRoleIcon(r.id)}
                <span>{getRoleLabel(r.id)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-border-red to-transparent opacity-40" />

      {/* Bottom row: Dropdowns & Search - Vertically aligned and responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5 items-end">
        {/* Search */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.agents.searchLabel || t.agents.searchPlaceholder}
          >
            <Search className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.searchLabel || "BUSCAR AGENTE"}</span>
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-fg absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.agents.searchPlaceholder}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-mono pl-9 pr-3 focus:outline-none focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Period / Year */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.agents.period}
          >
            <Calendar className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.period}</span>
          </label>
          <select
            value={filters.timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            <option value="1m" className="bg-card text-white">
              {t.agents.period1m}
            </option>
            <option value="3m" className="bg-card text-white">
              {t.agents.period3m}
            </option>
            <option value="2025" className="bg-card text-white">
              {t.agents.period2025}
            </option>
            <option value="2024" className="bg-card text-white">
              {t.agents.period2024}
            </option>
            <option value="all" className="bg-card text-white">
              {t.agents.periodAll}
            </option>
          </select>
        </div>

        {/* Tournament */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.agents.tournament}
          >
            <Trophy className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.tournament}</span>
          </label>
          <select
            value={filters.tournament}
            onChange={(e) => onTournamentChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            <option value="all" className="bg-card text-white">
              {language === "pt" ? "Todos os Torneios" : "All Tournaments"}
            </option>
            {availableTournaments.map((tItem) => (
              <option key={tItem.id} value={tItem.id} className="bg-card text-white">
                {(t.tournaments as any)[tItem.id] || tItem.name}
              </option>
            ))}
          </select>
        </div>

        {/* Region */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.agents.region}
          >
            <Globe className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.region}</span>
          </label>
          <select
            value={filters.region}
            onChange={(e) => onRegionChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
          >
            {REGIONS_LIST.map((reg) => (
              <option key={reg.id} value={reg.id} className="bg-card text-white">
                {(t.regions as any)[reg.id] || reg.name}
              </option>
            ))}
          </select>
        </div>

        {/* Map */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            className="h-5 flex items-center gap-1.5 font-mono text-[10px] text-muted-fg tracking-[0.1em] uppercase truncate"
            title={t.agents.map}
          >
            <MapPin className="w-3 h-3 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.map}</span>
          </label>
          <select
            value={filters.map}
            onChange={(e) => onMapChange(e.target.value)}
            className="h-[38px] w-full bg-card-alt border border-border text-fg text-[12px] font-body px-2.5 focus:outline-none focus:border-primary cursor-pointer transition-colors"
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

        {/* Reset button - Perfectly aligned with inputs */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="h-5 hidden sm:block" />
          <button
            onClick={onReset}
            disabled={!isFiltered}
            className={`h-[38px] w-full clip-btn flex items-center justify-center gap-1.5 px-3 font-display text-[11px] font-bold tracking-[0.08em] uppercase transition-all duration-200 ${
              isFiltered
                ? "bg-primary/20 text-primary border border-border-red hover:bg-primary hover:text-white cursor-pointer"
                : "bg-white/5 text-muted-fg border border-white/5 cursor-not-allowed opacity-50"
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{t.agents.clearFilters}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
