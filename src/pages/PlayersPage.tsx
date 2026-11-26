import { useId, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Trophy,
  Flame,
  Target,
  ArrowRight,
  X,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  List,
  Compass,
  Cloud,
  Shield,
  Sparkles,
  Filter,
} from "lucide-react";
import { usePlayers, type UsePlayersFilters } from "@/api/hooks/usePlayers";
import { useLanguage } from "@/context/LanguageContext";
import { formatRating } from "@/lib/formatters";
import { getRoleColor } from "@/lib/constants";
import {
  getAgentCdnFallbackIcon,
  getAgentIconUrl,
  getPlayerPhotoUrl,
  getTeamLogoUrl,
} from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import Skeleton from "@/components/ui/Skeleton";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import InfoTooltip from "@/components/ui/InfoTooltip";

const ROLE_FILTERS: Array<{
  id: UsePlayersFilters["role"];
  color: string;
  icon: typeof Target;
}> = [
  { id: "all", color: "#ff4655", icon: Sparkles },
  { id: "Duelist", color: "#ff4655", icon: Target },
  { id: "Initiator", color: "#00d4aa", icon: Compass },
  { id: "Controller", color: "#b39ddb", icon: Cloud },
  { id: "Sentinel", color: "#f5a623", icon: Shield },
];

export default function PlayersPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const searchInputId = useId();
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");

  const {
    players,
    totalCount,
    totalPages,
    filters,
    spotlights,
    isLoading,
    setSearch,
    setRegion,
    setRole,
    setTimeframe,
    setSortBy,
    setPage,
    resetFilters,
  } = usePlayers();

  const regions: Array<{ value: UsePlayersFilters["region"]; label: string }> = [
    { value: "all", label: t.players.allRegions },
    { value: "Americas", label: "Americas" },
    { value: "EMEA", label: "EMEA" },
    { value: "Pacific", label: "Pacific" },
    { value: "China", label: "China" },
  ];

  const sortOptions: Array<{ value: UsePlayersFilters["sortBy"]; label: string }> = [
    { value: "rating", label: "Rating 3.0" },
    { value: "acs", label: "ACS" },
    { value: "kd", label: "K/D" },
    { value: "adr", label: "ADR" },
    { value: "maps_played", label: t.players.thMaps },
  ];

  type PlayerRow = (typeof players)[number];
  const distinctSpotlights = useMemo(() => {
    const usedIds = new Set<number>();

    const pickDistinct = (
      preferred: PlayerRow | null | undefined,
      sortKey: "rating" | "acs" | "kd" | "adr" | "maps_played"
    ): PlayerRow | null => {
      if (preferred && !usedIds.has(preferred.id) && preferred[sortKey] > 0) {
        usedIds.add(preferred.id);
        return preferred;
      }
      const nonZeroCandidates = [...players]
        .filter((p) => !usedIds.has(p.id) && p[sortKey] > 0)
        .sort((a, b) => b[sortKey] - a[sortKey]);
      if (nonZeroCandidates.length > 0) {
        usedIds.add(nonZeroCandidates[0].id);
        return nonZeroCandidates[0];
      }
      const anyUnused = players.find((p) => !usedIds.has(p.id));
      if (anyUnused) {
        usedIds.add(anyUnused.id);
        return anyUnused;
      }
      return preferred ?? null;
    };

    const topRating = pickDistinct(spotlights.topRating, "rating");
    const topAcs = pickDistinct(spotlights.topAcs, "acs");
    const hasKdData = players.some((p) => p.kd > 0) || (spotlights.topKd?.kd ?? 0) > 0;
    const topThird = hasKdData
      ? pickDistinct(spotlights.topKd, "kd")
      : pickDistinct(null, "adr");

    return {
      topRating,
      topAcs,
      topThird,
      thirdMode: hasKdData ? ("kd" as const) : ("adr" as const),
    };
  }, [spotlights, players]);

  const handleRowClick = (playerId: number, vlrId: string) => {
    navigate(`/players/${vlrId || playerId}`);
  };

  const renderMetric = (value: number, formatted: string, highlightClass = "text-fg") => {
    if (!Number.isFinite(value) || value <= 0) {
      return <span className="text-muted-fg/70">—</span>;
    }
    return <span className={highlightClass}>{formatted}</span>;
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

  const spotlightCards = [
    distinctSpotlights.topRating && {
      key: "rating",
      player: distinctSpotlights.topRating,
      icon: Trophy,
      label: t.players.spotlightRating,
      metricLabel: "Rating 3.0",
      metricValue:
        distinctSpotlights.topRating.rating > 0
          ? formatRating(distinctSpotlights.topRating.rating)
          : "—",
      accentColor: "#ff4655",
      accentClass: "text-primary",
    },
    distinctSpotlights.topAcs && {
      key: "acs",
      player: distinctSpotlights.topAcs,
      icon: Flame,
      label: t.players.spotlightAcs,
      metricLabel: "ACS",
      metricValue:
        distinctSpotlights.topAcs.acs > 0
          ? String(Math.round(distinctSpotlights.topAcs.acs))
          : "—",
      accentColor: "#38bdf8",
      accentClass: "text-sky-400",
    },
    distinctSpotlights.topThird && {
      key: distinctSpotlights.thirdMode,
      player: distinctSpotlights.topThird,
      icon: Target,
      label:
        distinctSpotlights.thirdMode === "kd"
          ? t.players.spotlightKd
          : t.players.thAdr,
      metricLabel: distinctSpotlights.thirdMode === "kd" ? "K/D" : "ADR",
      metricValue:
        distinctSpotlights.thirdMode === "kd"
          ? distinctSpotlights.topThird.kd > 0
            ? distinctSpotlights.topThird.kd.toFixed(2)
            : "—"
          : distinctSpotlights.topThird.adr > 0
          ? String(Math.round(distinctSpotlights.topThird.adr))
          : "—",
      accentColor: "#00d4aa",
      accentClass: "text-accent",
    },
  ].filter(Boolean) as Array<{
    key: string;
    player: PlayerRow;
    icon: typeof Trophy;
    label: string;
    metricLabel: string;
    metricValue: string;
    accentColor: string;
    accentClass: string;
  }>;

  const isFiltered =
    Boolean(filters.search) || filters.region !== "all" || filters.role !== "all";

  return (
    <div className="flex flex-col gap-5 pb-12 fade-in">
      <VctSubNav />

      {/* Tactical Filter Control Bar (Agents/Comps Style) */}
      <Card
        variant="accent"
        padding="md"
        className="flex flex-col gap-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        {/* Top Row: Role Pills + Timeframe + View Switch */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span className="font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase">
                {t.nav.players}
              </span>
              <Badge variant="primary" size="sm">
                {totalCount}
              </Badge>
            </div>

            {ROLE_FILTERS.map((r) => {
              const Icon = r.icon;
              const isActive = filters.role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`clip-btn inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-xs font-bold tracking-[0.06em] uppercase transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${
                    isActive
                      ? r.id === "all"
                        ? "bg-[var(--color-primary-btn)] text-white"
                        : "text-background font-extrabold"
                      : "bg-card-alt text-fg-dim border border-border hover:text-white hover:border-border-red"
                  }`}
                  style={
                    isActive && r.id !== "all"
                      ? { backgroundColor: r.color, borderColor: r.color }
                      : undefined
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{getRoleLabel(r.id)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-between lg:justify-end">
            {/* Timeframe Toggle */}
            <div className="flex items-center bg-card-alt border border-border p-0.5">
              {(
                [
                  { id: "season", label: t.vct.seasonStats },
                  { id: "weekly", label: t.vct.weeklyStats },
                ] as const
              ).map((tf) => (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => setTimeframe(tf.id)}
                  className={`px-2.5 py-1 font-display text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                    filters.timeframe === tf.id
                      ? "bg-[var(--color-primary-btn)] text-white"
                      : "text-muted-fg hover:text-white"
                  }`}
                >
                  {tf.label}
                </button>
              ))}
            </div>

            {/* View Toggle */}
            <div className="flex items-center bg-card-alt border border-border p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                aria-label="Cards view"
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === "cards"
                    ? "bg-primary/20 text-primary"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                aria-label="Table view"
                className={`p-1.5 transition-colors cursor-pointer ${
                  viewMode === "table"
                    ? "bg-primary/20 text-primary"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-border-red/60 to-transparent" />

        {/* Bottom Row: Search + Region Pills + Sort Pills */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <label htmlFor={searchInputId} className="sr-only">
              {t.players.searchPlaceholder}
            </label>
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg pointer-events-none" />
            <input
              id={searchInputId}
              type="text"
              value={filters.search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.players.searchPlaceholder}
              className="w-full h-[36px] pl-9 pr-9 bg-card-alt border border-border font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary transition-colors"
            />
            {filters.search && (
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Region Pills */}
            <div className="flex items-center gap-1 flex-wrap">
              {regions.map((r) => {
                const active = filters.region === r.value;
                return (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRegion(r.value)}
                    className={`clip-badge px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                      active
                        ? "bg-primary/15 border-primary text-primary"
                        : "bg-card-alt border-border text-fg-dim hover:text-white"
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            <div className="h-4 w-px bg-border hidden sm:block" />

            {/* Sort Pills */}
            <div className="flex items-center gap-1 bg-card-alt border border-border p-0.5">
              {sortOptions.map((opt) => {
                const isActive = filters.sortBy === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setSortBy(opt.value)}
                    className={`px-2 py-1 font-mono text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                      isActive
                        ? "bg-white/10 text-primary"
                        : "text-muted-fg hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {isFiltered && (
              <Button variant="secondary" size="sm" onClick={resetFilters}>
                {t.players.clearFilters}
              </Button>
            )}
          </div>
        </div>
      </Card>

      {/* TOP 3 SPOTLIGHT PODIUM */}
      {!filters.search && spotlightCards.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {spotlightCards.map((item) => {
            const Icon = item.icon;
            const { player } = item;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleRowClick(player.id, player.vlr_id)}
                className="clip-card relative text-left w-full bg-card border border-border hover:border-border-red shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col justify-between overflow-hidden cursor-pointer transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.985] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                style={{ borderTopColor: item.accentColor, borderTopWidth: "2px" }}
              >
                <div className="p-4 flex items-center justify-between gap-3 w-full">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-14 clip-badge overflow-hidden bg-card-alt border border-border flex-shrink-0">
                      <AssetImage
                        src={getPlayerPhotoUrl(player.photo_url)}
                        alt={player.ign}
                        className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                        fallbackMode="icon"
                        fallbackClassName="w-full h-full bg-card-alt text-muted-fg"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <Icon className={`w-3 h-3 ${item.accentClass}`} />
                        <span className={`font-mono text-[10px] font-bold uppercase tracking-wider ${item.accentClass}`}>
                          {item.label}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-black text-white uppercase tracking-wide truncate group-hover:text-primary transition-colors mt-0.5 leading-none">
                        {player.ign}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {player.team && (
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-fg-dim">
                            {player.team.logo_url && (
                              <img
                                src={getTeamLogoUrl(player.team.logo_url)}
                                alt={player.team.tag}
                                className="w-3.5 h-3.5 object-contain"
                              />
                            )}
                            {player.team.tag || player.team.name}
                          </span>
                        )}
                        {player.country && (
                          <span className="font-mono text-[10px] text-muted-fg uppercase">
                            {player.country}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <div className="font-mono text-[10px] text-muted-fg uppercase">
                      {item.metricLabel}
                    </div>
                    <div className={`font-display text-3xl font-black leading-none tabular-nums ${item.accentClass}`}>
                      {item.metricValue}
                    </div>
                  </div>
                </div>

                {/* 4-column bottom strip */}
                <div className="grid grid-cols-4 divide-x divide-border border-t border-border bg-card-alt/55 font-mono text-center tabular-nums">
                  <div className="py-1.5 px-1">
                    <div className="text-[10px] text-muted-fg">R3.0</div>
                    <div className="text-xs font-bold text-primary">
                      {player.rating > 0 ? formatRating(player.rating) : "—"}
                    </div>
                  </div>
                  <div className="py-1.5 px-1">
                    <div className="text-[10px] text-muted-fg">ACS</div>
                    <div className="text-xs font-bold text-white">
                      {player.acs > 0 ? Math.round(player.acs) : "—"}
                    </div>
                  </div>
                  <div className="py-1.5 px-1">
                    <div className="text-[10px] text-muted-fg">K/D</div>
                    <div className="text-xs font-bold text-accent">
                      {player.kd > 0 ? player.kd.toFixed(2) : "—"}
                    </div>
                  </div>
                  <div className="py-1.5 px-1">
                    <div className="text-[10px] text-muted-fg">ADR</div>
                    <div className="text-xs font-bold text-fg-dim">
                      {player.adr > 0 ? Math.round(player.adr) : "—"}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* ATHLETES GRID OR TACTICAL TABLE */}
      {viewMode === "cards" ? (
        isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <Skeleton key={idx} className="h-44 w-full" />
            ))}
          </div>
        ) : players.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {players.map((p, index) => {
              const rank = (filters.page - 1) * filters.pageSize + index + 1;
              const roleColor = p.role !== "—" ? getRoleColor(p.role) : "rgba(255,70,85,0.45)";
              const agents = p.top_agents || [];

              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleRowClick(p.id, p.vlr_id)}
                  className="clip-card text-left bg-card border border-border hover:border-border-red shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] flex flex-col justify-between overflow-hidden transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.985] group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  {/* Card Header: Photo + IGN + Team + Agents */}
                  <div className="p-3.5 flex flex-col gap-3 w-full">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-12 h-12 rounded-sm bg-card-alt border border-border overflow-hidden flex-shrink-0"
                        style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
                      >
                        <AssetImage
                          src={getPlayerPhotoUrl(p.photo_url)}
                          alt={p.ign}
                          className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                          fallbackMode="icon"
                          fallbackClassName="w-full h-full bg-card-alt text-muted-fg"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-[20px] font-black text-white uppercase tracking-wide leading-none truncate group-hover:text-primary transition-colors">
                            {p.ign}
                          </h3>
                          <span className="font-mono text-[11px] font-bold text-muted-fg tabular-nums flex-shrink-0">
                            #{String(rank).padStart(2, "0")}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          {p.team && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-card-alt border border-border font-mono text-[10px] font-bold text-white uppercase">
                              {p.team.logo_url && (
                                <img
                                  src={getTeamLogoUrl(p.team.logo_url)}
                                  alt={p.team.tag}
                                  className="w-3 h-3 object-contain"
                                />
                              )}
                              {p.team.tag || p.team.name}
                            </span>
                          )}
                          {p.role !== "—" && (
                            <span
                              className="font-mono text-[10px] font-bold uppercase tracking-wider"
                              style={{ color: roleColor }}
                            >
                              {p.role}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Top Agents + Country + Maps */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        {agents.slice(0, 3).map((ag) => (
                          <img
                            key={ag.id}
                            src={getAgentIconUrl(ag.icon_url || ag.name)}
                            alt={ag.name}
                            title={ag.name}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = getAgentCdnFallbackIcon(
                                ag.name
                              );
                            }}
                            className="w-6 h-6 rounded-full bg-card-alt border border-border object-cover"
                          />
                        ))}
                        {agents.length === 0 && (
                          <span className="font-mono text-[11px] text-muted-fg truncate">
                            {p.real_name || "VCT Pro"}
                          </span>
                        )}
                      </div>

                      <span className="font-mono text-[11px] text-muted-fg uppercase tabular-nums truncate">
                        {p.country ? `${p.country} · ` : ""}
                        {p.maps_played > 0 ? `${p.maps_played}m` : ""}
                      </span>
                    </div>
                  </div>

                  {/* 4 Key Metrics Divided by 1px Grid */}
                  <div className="grid grid-cols-4 divide-x divide-border border-t border-border bg-card-alt/60 font-mono tabular-nums text-center w-full">
                    <div className="py-2 px-1">
                      <div className="text-[10px] text-muted-fg uppercase">R3.0</div>
                      <div className="text-xs font-bold text-primary mt-0.5">
                        {p.rating > 0 ? formatRating(p.rating) : "—"}
                      </div>
                    </div>
                    <div className="py-2 px-1">
                      <div className="text-[10px] text-muted-fg uppercase">ACS</div>
                      <div className="text-xs font-bold text-white mt-0.5">
                        {p.acs > 0 ? Math.round(p.acs) : "—"}
                      </div>
                    </div>
                    <div className="py-2 px-1">
                      <div className="text-[10px] text-muted-fg uppercase">K/D</div>
                      <div
                        className={`text-xs font-bold mt-0.5 ${
                          p.kd >= 1.1 ? "text-accent" : "text-fg"
                        }`}
                      >
                        {p.kd > 0 ? p.kd.toFixed(2) : "—"}
                      </div>
                    </div>
                    <div className="py-2 px-1">
                      <div className="text-[10px] text-muted-fg uppercase">ADR</div>
                      <div className="text-xs font-bold text-fg-dim mt-0.5">
                        {p.adr > 0 ? Math.round(p.adr) : "—"}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <Card padding="lg" className="text-center">
            <div className="flex flex-col items-center justify-center gap-2 py-8">
              <Search className="w-8 h-8 text-muted-fg" />
              <h4 className="font-display text-lg font-bold text-white uppercase">
                {t.players.emptyTitle}
              </h4>
              <p className="font-body text-[13px] text-muted-fg max-w-sm">
                {t.players.emptyDesc}
              </p>
            </div>
          </Card>
        )
      ) : (
        <Card padding="none" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-card-alt/85 font-mono text-[11px] text-muted-fg uppercase tracking-wider">
                  <th className="py-3 px-3.5 w-12 text-center">{t.players.thRank}</th>
                  <th className="py-3 px-3.5">{t.players.thPlayer}</th>
                  <th className="py-3 px-3.5">{t.nav.teams}</th>
                  <th className="py-3 px-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setSortBy("rating")}
                        className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white cursor-pointer bg-transparent border-none"
                      >
                        {t.players.thRating}
                        {filters.sortBy === "rating" &&
                          (filters.sortDirection === "desc" ? (
                            <ChevronDown className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <ChevronUp className="w-3.5 h-3.5 text-primary" />
                          ))}
                      </button>
                      <InfoTooltip
                        title={t.common.glossary.ratingTitle}
                        description={t.common.glossary.ratingDesc}
                      />
                    </div>
                  </th>
                  <th className="py-3 px-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSortBy("acs")}
                      className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white cursor-pointer bg-transparent border-none"
                    >
                      {t.players.thAcs}
                    </button>
                  </th>
                  <th className="py-3 px-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSortBy("kd")}
                      className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white cursor-pointer bg-transparent border-none"
                    >
                      {t.players.thKd}
                    </button>
                  </th>
                  <th className="py-3 px-3.5 text-right hidden md:table-cell">{t.players.thAdr}</th>
                  <th className="py-3 px-3.5 text-right hidden sm:table-cell">
                    {t.players.thMaps}
                  </th>
                  <th className="py-3 px-3.5 text-right">{t.players.thAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono tabular-nums">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx}>
                      <td colSpan={9} className="p-4">
                        <Skeleton className="h-8 w-full" />
                      </td>
                    </tr>
                  ))
                ) : players.length > 0 ? (
                  players.map((p, index) => {
                    const rank = (filters.page - 1) * filters.pageSize + index + 1;
                    return (
                      <tr
                        key={p.id}
                        tabIndex={0}
                        onClick={() => handleRowClick(p.id, p.vlr_id)}
                        className="even:bg-white/[0.018] hover:bg-primary/[0.05] transition-colors cursor-pointer group"
                      >
                        <td className="py-2.5 px-3.5 text-center text-xs font-bold text-muted-fg">
                          {String(rank).padStart(2, "0")}
                        </td>
                        <td className="py-2.5 px-3.5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 clip-badge bg-card-alt border border-border overflow-hidden flex-shrink-0">
                              <AssetImage
                                src={getPlayerPhotoUrl(p.photo_url)}
                                alt={p.ign}
                                className="w-full h-full object-cover object-top"
                                fallbackMode="icon"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="font-display text-[16px] font-extrabold text-white group-hover:text-primary uppercase block truncate">
                                {p.ign}
                              </span>
                              <span className="font-mono text-[11px] text-muted-fg truncate">
                                {p.role !== "—" ? p.role : p.country || "—"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3.5">
                          {p.team ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                              {p.team.logo_url && (
                                <img
                                  src={getTeamLogoUrl(p.team.logo_url)}
                                  alt={p.team.tag}
                                  className="w-4 h-4 object-contain"
                                />
                              )}
                              {p.team.tag || p.team.name}
                            </span>
                          ) : (
                            <span className="text-muted-fg">—</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                          {renderMetric(p.rating, formatRating(p.rating), "text-primary")}
                        </td>
                        <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                          {renderMetric(p.acs, String(Math.round(p.acs)), "text-white")}
                        </td>
                        <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                          {renderMetric(p.kd, p.kd.toFixed(2), p.kd >= 1.1 ? "text-accent" : "text-fg")}
                        </td>
                        <td className="py-2.5 px-3.5 text-right text-xs hidden md:table-cell">
                          {renderMetric(p.adr, String(Math.round(p.adr)), "text-fg-dim")}
                        </td>
                        <td className="py-2.5 px-3.5 text-right text-xs hidden sm:table-cell">
                          {renderMetric(p.maps_played, String(p.maps_played), "text-muted-fg")}
                        </td>
                        <td className="py-2.5 px-3.5 text-right">
                          <span className="clip-btn inline-flex items-center gap-1 px-2.5 py-1 bg-card-alt group-hover:bg-[var(--color-primary-btn)] group-hover:text-white border border-border font-display text-xs font-bold uppercase transition-colors">
                            <span>{t.players.viewProfile}</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={9} className="py-12 text-center text-muted-fg">
                      {t.players.emptyTitle}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <Card padding="sm" className="flex items-center justify-between font-mono text-xs tabular-nums">
          <span className="text-muted-fg">
            {totalCount} {t.players.athletesCataloged} · {t.players.pageLabel} {filters.page}{" "}
            {t.players.pageOf} {totalPages}
          </span>

          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              aria-label="Previous page"
              disabled={filters.page <= 1}
              onClick={() => setPage(filters.page - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              aria-label="Next page"
              disabled={filters.page >= totalPages}
              onClick={() => setPage(filters.page + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
