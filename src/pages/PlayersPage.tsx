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
} from "lucide-react";
import { usePlayers, type UsePlayersFilters } from "@/api/hooks/usePlayers";
import { useLanguage } from "@/context/LanguageContext";
import { formatRating } from "@/lib/formatters";
import { getPlayerPhotoUrl } from "@/lib/assets";
import Skeleton from "@/components/ui/Skeleton";

export default function PlayersPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();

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

  const handleRowClick = (playerId: number, vlrId: string) => {
    navigate(`/players/${vlrId || playerId}`);
  };

  return (
    <div className="flex flex-col gap-8 pb-12 fade-in">
      {/* Top Banner / Hero Info */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <span className="clip-badge bg-primary px-2.5 py-0.5 font-display text-[10px] font-extrabold text-white tracking-[0.14em]">
            {t.players.badgeIntel}
          </span>
          <span className="font-mono text-[11px] text-muted-fg uppercase tracking-wider">
            Circuito VCT 2026
          </span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-black text-white tracking-wide uppercase leading-none">
          {t.players.hubTitle}
        </h1>
        <p className="font-body text-[15px] text-muted-fg max-w-3xl">
          {t.players.hubSubtitle}
        </p>
      </div>

      {/* TOP 3 SPOTLIGHT CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Spotlight 1: Highest Rating */}
        {spotlights.topRating && (
          <div
            onClick={() => handleRowClick(spotlights.topRating.id, spotlights.topRating.vlr_id)}
            className="clip-card relative bg-card border border-amber-500/40 hover:border-amber-400 p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 shadow-[0_0_20px_rgba(245,166,35,0.08)] group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-amber-400">
                  {t.players.spotlightRating}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-fg group-hover:text-white transition-colors">
                Ver Perfil â†—
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xs overflow-hidden bg-black/50 border border-amber-500/30 flex-shrink-0">
                <img
                  src={getPlayerPhotoUrl(spotlights.topRating.photo_url)}
                  alt={spotlights.topRating.ign}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-display text-2xl font-black text-white uppercase tracking-wide truncate">
                  {spotlights.topRating.ign}
                </span>
                <span className="font-mono text-[11px] text-muted-fg truncate">
                  {spotlights.topRating.real_name || spotlights.topRating.country || "VCT Pro"}
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="clip-badge px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono text-[9px] font-bold uppercase">
                    {spotlights.topRating.country || "PRO"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 font-mono text-[12px]">
              <span className="text-muted-fg">Rating MÃ©dio:</span>
              <span className="font-display text-2xl font-black text-amber-400">
                {formatRating(spotlights.topRating.rating)}
              </span>
            </div>
          </div>
        )}

        {/* Spotlight 2: Top ACS */}
        {spotlights.topAcs && (
          <div
            onClick={() => handleRowClick(spotlights.topAcs.id, spotlights.topAcs.vlr_id)}
            className="clip-card relative bg-card border border-border-red hover:border-primary p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 shadow-[0_0_20px_rgba(255,70,85,0.08)] group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-primary" />
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-primary">
                  {t.players.spotlightAcs}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-fg group-hover:text-white transition-colors">
                Ver Perfil â†—
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xs overflow-hidden bg-black/50 border border-primary/30 flex-shrink-0">
                <img
                  src={getPlayerPhotoUrl(spotlights.topAcs.photo_url)}
                  alt={spotlights.topAcs.ign}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-display text-2xl font-black text-white uppercase tracking-wide truncate">
                  {spotlights.topAcs.ign}
                </span>
                <span className="font-mono text-[11px] text-muted-fg truncate">
                  {spotlights.topAcs.real_name || spotlights.topAcs.country || "VCT Pro"}
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="clip-badge px-2 py-0.5 bg-primary/20 text-primary border border-primary/40 font-mono text-[9px] font-bold uppercase">
                    {spotlights.topAcs.country || "PRO"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 font-mono text-[12px]">
              <span className="text-muted-fg">Combat Score (ACS):</span>
              <span className="font-display text-2xl font-black text-white">
                {Math.round(spotlights.topAcs.acs)}
              </span>
            </div>
          </div>
        )}

        {/* Spotlight 3: Best K/D Ratio */}
        {spotlights.topKd && (
          <div
            onClick={() => handleRowClick(spotlights.topKd.id, spotlights.topKd.vlr_id)}
            className="clip-card relative bg-card border border-emerald-500/40 hover:border-emerald-400 p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all duration-200 hover:-translate-y-1 shadow-[0_0_20px_rgba(16,185,129,0.08)] group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-400" />
                <span className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-emerald-400">
                  {t.players.spotlightKd}
                </span>
              </div>
              <span className="font-mono text-[11px] text-muted-fg group-hover:text-white transition-colors">
                Ver Perfil â†—
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xs overflow-hidden bg-black/50 border border-emerald-500/30 flex-shrink-0">
                <img
                  src={getPlayerPhotoUrl(spotlights.topKd.photo_url)}
                  alt={spotlights.topKd.ign}
                  className="w-full h-full object-cover object-top"
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-display text-2xl font-black text-white uppercase tracking-wide truncate">
                  {spotlights.topKd.ign}
                </span>
                <span className="font-mono text-[11px] text-muted-fg truncate">
                  {spotlights.topKd.real_name || spotlights.topKd.country || "VCT Pro"}
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="clip-badge px-2 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-mono text-[9px] font-bold uppercase">
                    {spotlights.topKd.country || "PRO"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/10 font-mono text-[12px]">
              <span className="text-muted-fg">K/D Ratio:</span>
              <span className="font-display text-2xl font-black text-emerald-400">
                {spotlights.topKd.kd.toFixed(2)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* FILTER AND SEARCH BAR */}
      <div className="clip-card bg-card border border-border-red/60 p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Box */}
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.players.searchPlaceholder}
            className="w-full h-10 pl-9 pr-9 bg-card-alt border border-white/10 rounded-xs font-mono text-[12px] text-white placeholder:text-muted-fg/70 focus:outline-none focus:border-primary transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Region & Role Dropdowns */}
        <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap">
          {/* Region Select */}
          <div className="flex items-center gap-1.5 min-w-[140px]">
            <span className="font-mono text-[10px] text-muted-fg uppercase font-bold whitespace-nowrap">
              {t.players.filterRegion}
            </span>
            <select
              value={filters.region}
              onChange={(e) => setRegion(e.target.value as any)}
              className="h-10 px-2.5 bg-card-alt border border-white/10 rounded-xs font-display text-[12px] font-bold text-white uppercase focus:outline-none focus:border-primary cursor-pointer"
            >
              {regions.map((r) => (
                <option key={r.value} value={r.value} className="bg-card text-white">
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters */}
          {(filters.search || filters.region !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 px-3 font-display text-[11px] font-bold text-muted-fg hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              {t.players.clearFilters}
            </button>
          )}
        </div>
      </div>

      {/* RANKED PLAYERS LEADERBOARD TABLE */}
      <div className="clip-card bg-card border border-border-red/60 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border-red/40 bg-card-alt/80 font-mono text-[10px] text-muted-fg uppercase tracking-wider">
                <th className="py-3 px-4 w-12 text-center">{t.players.thRank}</th>
                <th className="py-3 px-4">{t.players.thPlayer}</th>
                <th className="py-3 px-4">{t.players.thCountry}</th>
                <th
                  onClick={() => setSortBy("rating")}
                  className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    {t.players.thRating}
                    {filters.sortBy === "rating" && (
                      <span className="text-primary">{filters.sortDirection === "desc" ? "â–¼" : "â–²"}</span>
                    )}
                  </span>
                </th>
                <th
                  onClick={() => setSortBy("acs")}
                  className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    {t.players.thAcs}
                    {filters.sortBy === "acs" && (
                      <span className="text-primary">{filters.sortDirection === "desc" ? "â–¼" : "â–²"}</span>
                    )}
                  </span>
                </th>
                <th
                  onClick={() => setSortBy("kd")}
                  className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    {t.players.thKd}
                    {filters.sortBy === "kd" && (
                      <span className="text-primary">{filters.sortDirection === "desc" ? "â–¼" : "â–²"}</span>
                    )}
                  </span>
                </th>
                <th className="py-3 px-4 text-center hidden md:table-cell">{t.players.thHs}</th>
                <th className="py-3 px-4 text-center hidden lg:table-cell">{t.players.thAdr}</th>
                <th
                  onClick={() => setSortBy("maps_played")}
                  className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors hidden sm:table-cell"
                >
                  <span className="inline-flex items-center gap-1">
                    {t.players.thMaps}
                    {filters.sortBy === "maps_played" && (
                      <span className="text-primary">{filters.sortDirection === "desc" ? "â–¼" : "â–²"}</span>
                    )}
                  </span>
                </th>
                <th className="py-3 px-4 text-right">{t.players.thAction}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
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
                      onClick={() => handleRowClick(p.id, p.vlr_id)}
                      className="hover:bg-primary/[0.04] transition-colors cursor-pointer group"
                    >
                      {/* Rank */}
                      <td className="py-3 px-4 text-center font-display font-extrabold text-[15px] text-muted-fg group-hover:text-white">
                        {rank <= 3 ? (
                          <span className="w-6 h-6 mx-auto rounded-full bg-primary/20 text-primary border border-primary/40 flex items-center justify-center font-black">
                            {rank}
                          </span>
                        ) : (
                          rank
                        )}
                      </td>

                      {/* Player Info */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xs bg-black/50 border border-white/10 overflow-hidden flex-shrink-0">
                            <img
                              src={getPlayerPhotoUrl(p.photo_url)}
                              alt={p.ign}
                              className="w-full h-full object-cover object-top"
                            />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-display text-[16px] font-black text-white group-hover:text-primary tracking-wide uppercase transition-colors truncate">
                              {p.ign}
                            </span>
                            <span className="font-mono text-[10px] text-muted-fg truncate">
                              {p.real_name || p.country || "â€”"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Country */}
                      <td className="py-3 px-4">
                        <span className="clip-badge px-2.5 py-0.5 bg-white/5 border border-white/10 font-display text-[11px] font-bold text-fg-dim uppercase tracking-wider">
                          {p.country || "â€”"}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="py-3 px-4 text-center font-display text-[17px] font-black text-amber-400">
                        {formatRating(p.rating)}
                      </td>

                      {/* ACS */}
                      <td className="py-3 px-4 text-center font-display text-[17px] font-black text-white">
                        {Math.round(p.acs)}
                      </td>

                      {/* K/D */}
                      <td className="py-3 px-4 text-center font-display text-[17px] font-black text-emerald-400">
                        {p.kd.toFixed(2)}
                      </td>

                      {/* HS% */}
                      <td className="py-3 px-4 text-center font-mono text-[12px] text-sky-400 hidden md:table-cell">
                        {p.hs_percent.toFixed(1)}%
                      </td>

                      {/* ADR */}
                      <td className="py-3 px-4 text-center font-mono text-[12px] text-purple-400 hidden lg:table-cell">
                        {Math.round(p.adr)}
                      </td>

                      {/* Maps */}
                      <td className="py-3 px-4 text-center font-mono text-[12px] text-muted-fg hidden sm:table-cell">
                        {p.maps_played}
                      </td>

                      {/* Action Button */}
                      <td className="py-3 px-4 text-right">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-white/5 group-hover:bg-primary group-hover:text-white border border-white/10 group-hover:border-primary font-display text-[11px] font-bold tracking-wider uppercase transition-colors">
                          <span>{t.players.viewProfile}</span>
                          <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-muted-fg">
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
          <div className="flex items-center justify-between p-4 border-t border-border-red/40 bg-card-alt/50 font-mono text-[11px]">
            <span className="text-muted-fg">
              {totalCount} atletas catalogados Â· PÃ¡gina {filters.page} {t.players.pageOf} {totalPages}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => setPage(filters.page - 1)}
                className="p-1.5 rounded-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none border border-white/10 text-white cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() => setPage(filters.page + 1)}
                className="p-1.5 rounded-xs bg-white/5 hover:bg-white/10 disabled:opacity-30 disabled:pointer-events-none border border-white/10 text-white cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
