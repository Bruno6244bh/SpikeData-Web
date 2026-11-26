import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  Swords,
  X,
} from "lucide-react";
import { useMatchesExplorer } from "@/api/hooks/useMatches";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import LiveDot from "@/components/ui/LiveDot";
import Skeleton from "@/components/ui/Skeleton";

const REGIONS = [
  { id: "all", label: "All" },
  { id: "global", label: "Global" },
  { id: "americas", label: "Americas" },
  { id: "emea", label: "EMEA" },
  { id: "pacific", label: "Pacific" },
  { id: "china", label: "China" },
];

export default function MatchesPage() {
  const { t, formatDate } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<"all" | "upcoming" | "completed">("all");
  const [region, setRegion] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useMatchesExplorer({
    status: statusFilter,
    region,
    search,
    page,
    pageSize: 20,
  });

  const matches = data?.items || [];
  const total = data?.total || 0;
  const totalPages = data?.total_pages || Math.ceil(total / 20) || 1;

  return (
    <div className="flex flex-col gap-5 pb-12 fade-in">
      <VctSubNav />

      {/* Tactical Filter Bar */}
      <Card
        variant="accent"
        padding="md"
        className="flex flex-col gap-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase">
              {t.nav.matches}
            </span>
            <Badge variant="primary" size="sm">
              {total}
            </Badge>
            <div className="relative flex-1 min-w-[210px] sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-fg pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={t.vct.matchesSearchPlaceholder}
                className="w-full h-[36px] pl-9 pr-9 bg-card-alt border border-border font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 bg-card-alt border border-border p-1 self-start lg:self-auto flex-wrap">
            {(
              [
                { id: "all", label: t.vct.matchesFilterAll },
                { id: "upcoming", label: t.vct.matchesFilterUpcoming },
                { id: "completed", label: t.vct.matchesFilterCompleted },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  statusFilter === opt.id
                    ? "bg-[var(--color-primary-btn)] text-white"
                    : "text-fg-dim hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-white/5">
          <span className="font-mono text-[11px] text-muted-fg uppercase mr-1">
            {t.players.filterRegion}
          </span>
          {REGIONS.map((r) => {
            const active = region === r.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setRegion(r.id);
                  setPage(1);
                }}
                className={`clip-badge px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                  active
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-card-alt border-border text-fg-dim hover:text-white hover:border-border-red"
                }`}
              >
                {r.id === "all" ? t.players.allRegions : r.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Match List */}
      {isLoading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : matches.length > 0 ? (
        <div className="flex flex-col gap-3">
          {matches.map((m) => {
            const isLive = m.status === "ongoing";
            const isComp = m.status === "completed";
            const teamAName = m.team_a?.name || "TBD";
            const teamBName = m.team_b?.name || "TBD";
            const teamAWon = isComp && (m.winner_team_id === m.team_a?.id || m.score_team_a > m.score_team_b);
            const teamBWon = isComp && (m.winner_team_id === m.team_b?.id || m.score_team_b > m.score_team_a);

            return (
              <Link
                key={m.id}
                to={`/matches/${m.vlr_id || m.id}`}
                className={`clip-card bg-card border shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-underline transition-[transform,border-color,background-color] duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.99] group ${
                  isLive ? "border-primary bg-primary/[0.04]" : "border-border hover:border-border-red"
                }`}
              >
                {/* Tournament & Date */}
                <div className="flex flex-col gap-1 lg:w-64 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    {isLive ? (
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-primary uppercase">
                        <LiveDot size={5} />
                        {t.schedule.live}
                      </span>
                    ) : isComp ? (
                      <Badge variant="accent" size="sm">
                        {t.schedule.completed}
                      </Badge>
                    ) : (
                      <Badge variant="primary" size="sm">
                        {t.schedule.scheduled}
                      </Badge>
                    )}
                    <span className="font-mono text-[11px] text-muted-fg uppercase">
                      BO{m.best_of || 3}
                    </span>
                  </div>
                  <div className="font-display text-sm font-bold text-white uppercase truncate">
                    {m.tournament?.name || m.tournament_name || "VCT"}
                  </div>
                  <div className="font-mono text-[11px] text-muted-fg flex items-center gap-1.5 truncate">
                    <Calendar className="w-3 h-3 flex-shrink-0" />
                    <span>
                      {m.scheduled_at ? formatDate(m.scheduled_at) : "—"}
                      {m.round_name || m.stage_name ? ` · ${m.round_name || m.stage_name}` : ""}
                    </span>
                  </div>
                </div>

                {/* Teams Scoreboard Center */}
                <div className="flex-1 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                  <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
                    <span
                      className={`font-display text-lg sm:text-xl font-black uppercase truncate ${
                        teamAWon ? "text-white" : isComp ? "text-fg-dim" : "text-white"
                      }`}
                    >
                      {teamAName}
                    </span>
                    <div className="w-9 h-9 clip-badge bg-card-alt border border-border p-1 flex items-center justify-center flex-shrink-0">
                      <AssetImage
                        src={m.team_a?.logo_url ? getTeamLogoUrl(m.team_a.logo_url) : null}
                        alt={teamAName}
                        fallbackLabel={m.team_a?.tag || "TBD"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>

                  <div className="px-3 py-1.5 bg-card-alt border border-border font-display text-xl font-black tabular-nums text-center min-w-[76px]">
                    {isComp || isLive ? (
                      <>
                        <span className={teamAWon ? "text-emerald-400" : "text-fg-dim"}>
                          {m.score_team_a}
                        </span>
                        <span className="mx-1.5 text-muted-fg">:</span>
                        <span className={teamBWon ? "text-emerald-400" : "text-fg-dim"}>
                          {m.score_team_b}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-primary">VS</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 clip-badge bg-card-alt border border-border p-1 flex items-center justify-center flex-shrink-0">
                      <AssetImage
                        src={m.team_b?.logo_url ? getTeamLogoUrl(m.team_b.logo_url) : null}
                        alt={teamBName}
                        fallbackLabel={m.team_b?.tag || "TBD"}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span
                      className={`font-display text-lg sm:text-xl font-black uppercase truncate ${
                        teamBWon ? "text-white" : isComp ? "text-fg-dim" : "text-white"
                      }`}
                    >
                      {teamBName}
                    </span>
                  </div>
                </div>

                {/* Maps / CTA */}
                <div className="flex items-center justify-between lg:justify-end gap-2 lg:w-56 flex-shrink-0">
                  {isComp && m.maps && m.maps.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {m.maps.slice(0, 3).map((mm, idx) => (
                        <span
                          key={mm.id || idx}
                          className="px-1.5 py-0.5 bg-card-alt border border-border font-mono text-[10px] text-fg-dim uppercase"
                        >
                          {mm.map_name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-xs text-primary font-bold">
                      <Sparkles className="w-3.5 h-3.5" />
                      {t.vct.openPredictBtn}
                    </span>
                  )}
                  <ArrowRight className="w-4 h-4 text-muted-fg group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <Card padding="lg" className="text-center">
          <div className="flex flex-col items-center gap-2 py-8 text-muted-fg">
            <Swords className="w-8 h-8" />
            <p className="font-mono text-xs">{t.vct.noDataYet}</p>
          </div>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Card padding="sm" className="flex items-center justify-between font-mono text-xs tabular-nums">
          <span className="text-muted-fg">
            {total} {t.hero.matches.toLowerCase()} · {t.players.pageLabel} {page} {t.players.pageOf}{" "}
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
