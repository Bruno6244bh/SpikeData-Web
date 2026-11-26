import { useId, useMemo } from "react";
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
} from "lucide-react";
import { usePlayers, type UsePlayersFilters } from "@/api/hooks/usePlayers";
import { useLanguage } from "@/context/LanguageContext";
import { formatRating } from "@/lib/formatters";
import { getPlayerPhotoUrl } from "@/lib/assets";
import Skeleton from "@/components/ui/Skeleton";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import InfoTooltip from "@/components/ui/InfoTooltip";

export default function PlayersPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const searchInputId = useId();
  const regionSelectId = useId();

  const {
    players,
    totalCount,
    totalPages,
    filters,
    spotlights,
    isLoading,
    setSearch,
    setRegion,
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

  // Deduplicate spotlight leaders so the same player is not repeated across all 3 cards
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

  const spotlightCards = [
    distinctSpotlights.topRating && {
      key: "rating",
      player: distinctSpotlights.topRating,
      icon: Trophy,
      label: t.players.spotlightRating,
      metricLabel: t.players.avgRatingLabel,
      metricValue:
        distinctSpotlights.topRating.rating > 0
          ? formatRating(distinctSpotlights.topRating.rating)
          : "—",
      accentClass: "text-primary",
      borderClass: "border-border-red hover:border-primary",
    },
    distinctSpotlights.topAcs && {
      key: "acs",
      player: distinctSpotlights.topAcs,
      icon: Flame,
      label: t.players.spotlightAcs,
      metricLabel: "Combat Score (ACS)",
      metricValue:
        distinctSpotlights.topAcs.acs > 0
          ? String(Math.round(distinctSpotlights.topAcs.acs))
          : "—",
      accentClass: "text-white",
      borderClass: "border-border hover:border-primary/70",
    },
    distinctSpotlights.topThird && {
      key: distinctSpotlights.thirdMode,
      player: distinctSpotlights.topThird,
      icon: Target,
      label:
        distinctSpotlights.thirdMode === "kd"
          ? t.players.spotlightKd
          : t.players.thAdr,
      metricLabel:
        distinctSpotlights.thirdMode === "kd"
          ? "K/D Ratio"
          : "Damage / Round (ADR)",
      metricValue:
        distinctSpotlights.thirdMode === "kd"
          ? distinctSpotlights.topThird.kd > 0
            ? distinctSpotlights.topThird.kd.toFixed(2)
            : "—"
          : distinctSpotlights.topThird.adr > 0
          ? String(Math.round(distinctSpotlights.topThird.adr))
          : "—",
      accentClass: "text-accent",
      borderClass: "border-accent/35 hover:border-accent",
    },
  ].filter(Boolean) as Array<{
    key: string;
    player: PlayerRow;
    icon: typeof Trophy;
    label: string;
    metricLabel: string;
    metricValue: string;
    accentClass: string;
    borderClass: string;
  }>;

  return (
    <div className="flex flex-col gap-6 pb-12 fade-in">
      {/* Top Banner / Hero Info */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="clip-badge bg-[var(--color-primary-btn)] px-2.5 py-0.5 font-display text-xs font-extrabold text-white tracking-[0.12em] uppercase">
            {t.players.badgeIntel}
          </span>
          <span className="font-mono text-xs text-muted-fg uppercase tracking-wider">
            {t.players.circuitBadge}
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black text-white tracking-wide uppercase leading-none">
          {t.players.hubTitle}
        </h1>
        <p className="font-body text-[15px] text-muted-fg max-w-3xl">
          {t.players.hubSubtitle}
        </p>
      </div>

      {/* TOP 3 SPOTLIGHT CARDS (Deduplicated) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {spotlightCards.map((item) => {
          const Icon = item.icon;
          const { player } = item;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleRowClick(player.id, player.vlr_id)}
              className={`clip-card relative text-left w-full bg-card border ${item.borderClass} p-4 flex flex-col justify-between gap-3.5 cursor-pointer transition-colors duration-200 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-1.5">
                  <Icon className={`w-3.5 h-3.5 ${item.accentClass}`} />
                  <span className={`font-mono text-[11px] font-bold uppercase tracking-wider ${item.accentClass}`}>
                    {item.label}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-fg group-hover:text-white transition-colors">
                  {t.players.viewProfile}
                </span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 clip-badge overflow-hidden bg-card-alt border border-border flex-shrink-0">
                  <AssetImage
                    src={getPlayerPhotoUrl(player.photo_url)}
                    alt={player.ign}
                    className="w-full h-full object-cover object-top"
                    fallbackMode="icon"
                    fallbackClassName="w-full h-full bg-card-alt text-muted-fg"
                  />
                </div>

                <div className="flex flex-col min-w-0 flex-1">
                  <span className="font-display text-2xl font-extrabold text-white uppercase tracking-wide truncate group-hover:text-primary transition-colors">
                    {player.ign}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-mono text-xs text-muted-fg truncate">
                      {player.real_name || "VCT Pro"}
                    </span>
                    {player.country && (
                      <span className="clip-badge px-1.5 py-0.5 bg-card-alt text-fg-dim border border-border font-mono text-[10px] font-semibold uppercase flex-shrink-0">
                        {player.country}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between w-full pt-2.5 border-t border-border font-mono text-xs tabular-nums">
                <span className="text-muted-fg">{item.metricLabel}</span>
                <span className={`text-xl font-extrabold ${item.accentClass}`}>
                  {item.metricValue}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* FILTER AND SEARCH BAR */}
      <Card variant="accent" padding="md" className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3.5">
        <div className="relative flex-1 min-w-[220px]">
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
            className="w-full h-[38px] pl-9 pr-9 bg-card-alt border border-border font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              aria-label={t.common.close}
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          <div className="flex items-center gap-2 min-w-[140px]">
            <label htmlFor={regionSelectId} className="font-mono text-xs text-muted-fg uppercase font-semibold whitespace-nowrap">
              {t.players.filterRegion}
            </label>
            <select
              id={regionSelectId}
              value={filters.region}
              onChange={(e) => setRegion(e.target.value as UsePlayersFilters["region"])}
              className="h-[38px] px-2.5 bg-card-alt border border-border font-display text-xs font-bold text-white uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary cursor-pointer"
            >
              {regions.map((r) => (
                <option key={r.value} value={r.value} className="bg-card text-white">
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {(filters.search || filters.region !== "all") && (
            <Button variant="secondary" size="md" onClick={resetFilters} className="h-[38px]">
              {t.players.clearFilters}
            </Button>
          )}
        </div>
      </Card>

      {/* RANKED PLAYERS LEADERBOARD TABLE */}
      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-card-alt/85 font-mono text-[11px] text-muted-fg uppercase tracking-wider">
                <th className="py-3 px-3.5 w-12 text-center">{t.players.thRank}</th>
                <th className="py-3 px-3.5">{t.players.thPlayer}</th>
                <th className="py-3 px-3.5">{t.players.thCountry}</th>
                <th className="py-3 px-3.5 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => setSortBy("rating")}
                      className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white transition-colors cursor-pointer bg-transparent border-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      {t.players.thRating}
                      {filters.sortBy === "rating" && (
                        filters.sortDirection === "desc" ? (
                          <ChevronDown className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <ChevronUp className="w-3.5 h-3.5 text-primary" />
                        )
                      )}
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
                    className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white transition-colors cursor-pointer bg-transparent border-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t.players.thAcs}
                    {filters.sortBy === "acs" && (
                      filters.sortDirection === "desc" ? (
                        <ChevronDown className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-primary" />
                      )
                    )}
                  </button>
                </th>
                <th className="py-3 px-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => setSortBy("kd")}
                    className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white transition-colors cursor-pointer bg-transparent border-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t.players.thKd}
                    {filters.sortBy === "kd" && (
                      filters.sortDirection === "desc" ? (
                        <ChevronDown className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-primary" />
                      )
                    )}
                  </button>
                </th>
                <th className="py-3 px-3.5 text-right hidden md:table-cell">{t.players.thHs}</th>
                <th className="py-3 px-3.5 text-right hidden lg:table-cell">{t.players.thAdr}</th>
                <th className="py-3 px-3.5 text-right hidden sm:table-cell">
                  <button
                    type="button"
                    onClick={() => setSortBy("maps_played")}
                    className="inline-flex items-center gap-1 uppercase text-inherit hover:text-white transition-colors cursor-pointer bg-transparent border-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    {t.players.thMaps}
                    {filters.sortBy === "maps_played" && (
                      filters.sortDirection === "desc" ? (
                        <ChevronDown className="w-3.5 h-3.5 text-primary" />
                      ) : (
                        <ChevronUp className="w-3.5 h-3.5 text-primary" />
                      )
                    )}
                  </button>
                </th>
                <th className="py-3 px-3.5 text-right">{t.players.thAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-mono tabular-nums">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={10} className="p-4">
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
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleRowClick(p.id, p.vlr_id);
                        }
                      }}
                      className="even:bg-white/[0.018] hover:bg-primary/[0.05] transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                    >
                      {/* Rank */}
                      <td className="py-2.5 px-3.5 text-center text-xs font-bold text-muted-fg group-hover:text-white">
                        {rank <= 3 ? (
                          <span className="w-6 h-6 mx-auto clip-badge bg-primary/15 text-primary border border-border-red flex items-center justify-center font-extrabold">
                            {rank}
                          </span>
                        ) : (
                          String(rank).padStart(2, "0")
                        )}
                      </td>

                      {/* Player Info */}
                      <td className="py-2.5 px-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 clip-badge bg-card-alt border border-border overflow-hidden flex-shrink-0">
                            <AssetImage
                              src={getPlayerPhotoUrl(p.photo_url)}
                              alt={p.ign}
                              className="w-full h-full object-cover object-top"
                              fallbackMode="icon"
                              fallbackClassName="w-full h-full bg-card-alt text-muted-fg"
                            />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-display text-[16px] font-extrabold text-white group-hover:text-primary tracking-wide uppercase transition-colors truncate">
                              {p.ign}
                            </span>
                            <span className="font-mono text-[11px] text-muted-fg truncate">
                              {p.real_name || "—"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Country */}
                      <td className="py-2.5 px-3.5">
                        <span className="clip-badge px-2 py-0.5 bg-card-alt border border-border font-mono text-[11px] font-semibold text-fg-dim uppercase tracking-wider">
                          {p.country || "—"}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                        {renderMetric(p.rating, formatRating(p.rating), "text-primary")}
                      </td>

                      {/* ACS */}
                      <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                        {renderMetric(p.acs, String(Math.round(p.acs)), "text-white")}
                      </td>

                      {/* K/D */}
                      <td className="py-2.5 px-3.5 text-right text-sm font-bold">
                        {renderMetric(p.kd, p.kd.toFixed(2), p.kd >= 1.1 ? "text-accent" : "text-fg")}
                      </td>

                      {/* HS% */}
                      <td className="py-2.5 px-3.5 text-right text-xs hidden md:table-cell">
                        {renderMetric(p.hs_percent, `${p.hs_percent.toFixed(1)}%`, "text-fg-dim")}
                      </td>

                      {/* ADR */}
                      <td className="py-2.5 px-3.5 text-right text-xs hidden lg:table-cell">
                        {renderMetric(p.adr, String(Math.round(p.adr)), "text-fg-dim")}
                      </td>

                      {/* Maps */}
                      <td className="py-2.5 px-3.5 text-right text-xs hidden sm:table-cell">
                        {renderMetric(p.maps_played, String(p.maps_played), "text-muted-fg")}
                      </td>

                      {/* Action Button */}
                      <td className="py-2.5 px-3.5 text-right">
                        <span className="clip-btn inline-flex items-center gap-1 px-2.5 py-1 bg-card-alt group-hover:bg-[var(--color-primary-btn)] group-hover:text-white border border-border group-hover:border-primary font-display text-xs font-bold tracking-wider uppercase transition-colors">
                          <span>{t.players.viewProfile}</span>
                          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-muted-fg">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Search className="w-8 h-8 text-muted-fg" />
                      <h4 className="font-display text-lg font-bold text-white uppercase">
                        {t.players.emptyTitle}
                      </h4>
                      <p className="font-body text-[13px] text-muted-fg max-w-sm">
                        {t.players.emptyDesc}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-border bg-card-alt/50 font-mono text-xs tabular-nums">
            <span className="text-muted-fg">
              {totalCount} {t.players.athletesCataloged} · {t.players.pageLabel} {filters.page} {t.players.pageOf} {totalPages}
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
          </div>
        )}
      </Card>
    </div>
  );
}
