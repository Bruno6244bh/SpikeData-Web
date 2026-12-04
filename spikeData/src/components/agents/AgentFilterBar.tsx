import React, { useId, useState } from "react";
import type { FilterState } from "@/api/hooks/useAgentsStats";
import { MAPS_LIST, TOURNAMENTS_LIST, REGIONS_LIST, ROLE_OPTIONS } from "@/api/mockAgentsData";
import { useApiMaps } from "@/api/hooks/useApiAgents";
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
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
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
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
  const [showMore, setShowMore] = useState(false);
  const drawerId = useId();
  const searchId = useId();
  const mapId = useId();
  const periodId = useId();
  const tournamentId = useId();
  const regionId = useId();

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

  const activeSecondaryCount =
    (filters.timeRange !== "1m" ? 1 : 0) +
    (filters.tournament !== "all" ? 1 : 0) +
    (filters.region !== "all" ? 1 : 0);

  const isFiltered =
    filters.role !== "all" ||
    filters.map !== "all" ||
    activeSecondaryCount > 0 ||
    filters.search !== "";

  return (
    <Card variant="accent" padding="md" className="flex flex-col gap-4 shadow-xl">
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
                type="button"
                onClick={() => onRoleChange(r.id)}
                className={`clip-btn flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 font-display text-xs font-bold tracking-[0.08em] uppercase transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? r.id === "all"
                      ? "bg-[var(--color-primary-btn)] text-white"
                      : "text-background font-extrabold"
                    : "bg-card-alt text-fg-dim border border-border hover:text-white hover:border-border-red"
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

      <div className="h-px bg-gradient-to-r from-transparent via-border-red to-transparent opacity-40" />

      {/* Primary controls row (3 primary controls + More filters toggle + Reset) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_auto_auto] gap-3.5 items-end">
        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={searchId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <Search className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.searchLabel}</span>
          </label>
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-fg absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id={searchId}
              type="text"
              value={filters.search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.agents.searchPlaceholder}
              className="h-[38px] w-full bg-card-alt border border-border text-fg placeholder:text-muted-fg text-xs font-mono pl-9 pr-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary transition-colors"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <label
            htmlFor={mapId}
            className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
          >
            <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
            <span className="truncate">{t.agents.map}</span>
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
          <span className="truncate">{t.agents.clearFilters}</span>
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
              htmlFor={periodId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Calendar className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{t.agents.period}</span>
            </label>
            <select
              id={periodId}
              value={filters.timeRange}
              onChange={(e) => onTimeRangeChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              <option value="1m" className="bg-card text-white">{t.agents.period1m}</option>
              <option value="3m" className="bg-card text-white">{t.agents.period3m}</option>
              <option value="2025" className="bg-card text-white">{t.agents.period2025}</option>
              <option value="2024" className="bg-card text-white">{t.agents.period2024}</option>
              <option value="all" className="bg-card text-white">{t.agents.periodAll}</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={tournamentId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Trophy className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{t.agents.tournament}</span>
            </label>
            <select
              id={tournamentId}
              value={filters.tournament}
              onChange={(e) => onTournamentChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              <option value="all" className="bg-card text-white">
                {language === "pt" ? "Todos os Torneios" : "All Tournaments"}
              </option>
              {availableTournaments.map((tItem) => (
                <option key={tItem.id} value={tItem.id} className="bg-card text-white">
                  {(t.tournaments as Record<string, string>)[tItem.id] || tItem.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 min-w-0">
            <label
              htmlFor={regionId}
              className="h-5 flex items-center gap-1.5 font-mono text-xs text-muted-fg tracking-[0.06em] uppercase"
            >
              <Globe className="w-3.5 h-3.5 text-primary flex-shrink-0" />
              <span className="truncate">{t.agents.region}</span>
            </label>
            <select
              id={regionId}
              value={filters.region}
              onChange={(e) => onRegionChange(e.target.value)}
              className="h-[38px] w-full bg-card-alt border border-border text-fg text-xs font-body px-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer transition-colors"
            >
              {REGIONS_LIST.map((reg) => (
                <option key={reg.id} value={reg.id} className="bg-card text-white">
                  {(t.regions as Record<string, string>)[reg.id] || reg.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </Card>
  );
}
