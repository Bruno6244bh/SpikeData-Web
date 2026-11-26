import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  Shield,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useTeamsCatalog } from "@/api/hooks/useTeams";
import { useLanguage } from "@/context/LanguageContext";
import { getPlayerPhotoUrl, getTeamLogoUrl } from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

const LEAGUES = [
  { id: "all", label: "All Leagues", color: "#ff4655" },
  { id: "Americas", label: "VCT Americas", color: "#ff4655" },
  { id: "EMEA", label: "VCT EMEA", color: "#00d4aa" },
  { id: "Pacific", label: "VCT Pacific", color: "#b39ddb" },
  { id: "China", label: "VCT China", color: "#f5a623" },
];

export default function TeamsPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("all");
  const [sortBy, setSortBy] = useState<"trophies" | "win_rate" | "matches">("trophies");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useTeamsCatalog({
    name: search,
    region,
    sortBy,
    page,
    pageSize: 24,
  });

  const teams = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.total_pages || Math.ceil(total / 24) || 1;

  const getRegionAccent = (reg?: string | null) => {
    switch ((reg || "").toLowerCase()) {
      case "americas":
        return "#ff4655";
      case "emea":
        return "#00d4aa";
      case "pacific":
        return "#b39ddb";
      case "china":
        return "#f5a623";
      default:
        return "rgba(255,255,255,0.2)";
    }
  };

  return (
    <div className="flex flex-col gap-5 pb-12 fade-in">
      <VctSubNav />

      {/* Tactical Filter Bar */}
      <Card
        variant="accent"
        padding="md"
        className="flex flex-col gap-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span className="font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase">
                {t.nav.teams}
              </span>
              <Badge variant="primary" size="sm">
                {total}
              </Badge>
            </div>

            {LEAGUES.map((lg) => {
              const active = region === lg.id;
              return (
                <button
                  key={lg.id}
                  type="button"
                  onClick={() => {
                    setRegion(lg.id);
                    setPage(1);
                  }}
                  className={`clip-btn px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition-[transform,background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${
                    active
                      ? lg.id === "all"
                        ? "bg-[var(--color-primary-btn)] text-white"
                        : "text-background font-extrabold"
                      : "bg-card-alt border border-border text-fg-dim hover:text-white hover:border-border-red"
                  }`}
                  style={
                    active && lg.id !== "all"
                      ? { backgroundColor: lg.color, borderColor: lg.color }
                      : undefined
                  }
                >
                  {lg.id === "all" ? t.players.allRegions : lg.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-[200px] sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.vct.teamsSearchPlaceholder}
                className="w-full h-[36px] pl-9 pr-8 bg-card-alt border border-border font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center bg-card-alt border border-border p-0.5">
              {(
                [
                  { id: "trophies", label: t.vct.sortTrophies },
                  { id: "win_rate", label: t.vct.sortWinRate },
                  { id: "matches", label: t.vct.sortMatches },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSortBy(s.id);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 font-mono text-[11px] font-bold uppercase transition-colors cursor-pointer ${
                    sortBy === s.id
                      ? "bg-white/10 text-primary"
                      : "text-muted-fg hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Rich Organization Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full" />
          ))}
        </div>
      ) : teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {teams.map((team) => {
            const accent = getRegionAccent(team.region);
            const rosterPreview = team.roster_preview || [];
            const wins = team.wins ?? 0;
            const losses = team.losses ?? 0;
            const winRate = team.win_rate ?? 0;
            const trophies = team.trophies_count ?? 0;

            return (
              <Link
                key={team.id}
                to={`/teams/${team.vlr_id || team.id}`}
                className="clip-card bg-card border border-border hover:border-border-red shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col justify-between overflow-hidden no-underline transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.985] group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* Header */}
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-14 h-14 rounded-sm bg-card-alt border border-border p-2 flex items-center justify-center flex-shrink-0"
                      style={{ borderLeftColor: accent, borderLeftWidth: "3px" }}
                    >
                      <AssetImage
                        src={team.logo_url ? getTeamLogoUrl(team.logo_url) : null}
                        alt={team.name}
                        fallbackLabel={team.tag || team.name.slice(0, 3)}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                        fallbackClassName="text-xs font-bold text-muted-fg"
                      />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {team.tag && (
                          <span className="font-mono text-[11px] font-extrabold text-primary uppercase">
                            {team.tag}
                          </span>
                        )}
                        {team.region && (
                          <span
                            className="font-mono text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 border"
                            style={{
                              color: accent,
                              borderColor: `${accent}55`,
                              backgroundColor: `${accent}14`,
                            }}
                          >
                            {team.region}
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide truncate group-hover:text-primary transition-colors mt-0.5 leading-none">
                        {team.name}
                      </h2>
                      <p className="font-mono text-[11px] text-muted-fg truncate mt-1">
                        {team.country || "Valorant Pro"}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-muted-fg group-hover:text-primary group-hover:translate-x-0.5 transition-[transform,color] flex-shrink-0" />
                </div>

                {/* Roster Preview Strip */}
                <div className="px-4 pb-3 flex items-center justify-between gap-2">
                  {rosterPreview.length > 0 ? (
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <div className="flex items-center -space-x-2 flex-shrink-0">
                        {rosterPreview.slice(0, 5).map((rp) => (
                          <div
                            key={rp.id}
                            title={rp.ign}
                            className="w-7 h-7 rounded-full bg-card-alt border border-card overflow-hidden ring-1 ring-white/15"
                          >
                            <AssetImage
                              src={getPlayerPhotoUrl(rp.photo_url)}
                              alt={rp.ign}
                              className="w-full h-full object-cover object-top"
                              fallbackMode="icon"
                            />
                          </div>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-fg-dim truncate">
                        {rosterPreview.map((rp) => rp.ign).join(" · ")}
                      </span>
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-fg">
                      <Users className="w-3.5 h-3.5" />
                      {t.vct.viewTeamProfile}
                    </span>
                  )}
                </div>

                {/* 3-Column Metrics Strip */}
                <div className="grid grid-cols-3 divide-x divide-border border-t border-border bg-card-alt/60 font-mono tabular-nums text-center">
                  <div className="py-2.5 px-2">
                    <div className="text-[10px] text-muted-fg uppercase tracking-wider">
                      {t.vct.recordLabel}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5">
                      <span className="text-accent">{wins}W</span>
                      <span className="text-muted-fg mx-1">-</span>
                      <span className="text-fg-dim">{losses}L</span>
                    </div>
                  </div>

                  <div className="py-2.5 px-2">
                    <div className="text-[10px] text-muted-fg uppercase tracking-wider">
                      {t.vct.winRateLabel}
                    </div>
                    <div
                      className={`text-xs font-bold mt-0.5 ${
                        winRate >= 55 ? "text-accent" : winRate >= 45 ? "text-white" : "text-primary"
                      }`}
                    >
                      {(team.matches_played ?? 0) > 0 ? `${winRate}%` : "—"}
                    </div>
                  </div>

                  <div className="py-2.5 px-2">
                    <div className="text-[10px] text-muted-fg uppercase tracking-wider">
                      {t.vct.trophiesCountLabel}
                    </div>
                    <div className="text-xs font-bold text-amber-400 mt-0.5 inline-flex items-center justify-center gap-1">
                      <Trophy className="w-3 h-3" />
                      {trophies}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card padding="lg" className="text-center">
          <div className="flex flex-col items-center gap-2 py-8 text-muted-fg">
            <Shield className="w-8 h-8" />
            <p className="font-mono text-xs">{t.vct.noDataYet}</p>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Card padding="sm" className="flex items-center justify-between font-mono text-xs tabular-nums">
          <span className="text-muted-fg">
            {total} {t.nav.teams.toLowerCase()} · {t.players.pageLabel} {page} {t.players.pageOf}{" "}
            {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
