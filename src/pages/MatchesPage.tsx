import { useEffect, useMemo, useState } from "react";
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
import { useApiTournaments } from "@/api/hooks/useApiTournaments";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import LiveDot from "@/components/ui/LiveDot";
import Skeleton from "@/components/ui/Skeleton";

const YEARS = [2027, 2026, 2025, 2024, 2023, 2022, 2021];

export default function MatchesPage() {
  const { t, language, formatDate } = useLanguage();
  const [preset, setPreset] = useState<"recent" | "upcoming" | "today" | "tomorrow">("recent");
  const [filterMode, setFilterMode] = useState<"presets" | "dates" | "tournament">("presets");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedYear, setSelectedYear] = useState<number | "">("");
  const [selectedTournamentId, setSelectedTournamentId] = useState<number | "">("");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data: yearTournaments } = useApiTournaments(
    selectedYear ? { is_tracked: true, year: Number(selectedYear) } : { is_tracked: true }
  );

  const dateRangeError = useMemo(() => {
    if (filterMode !== "dates" || (!dateFrom && !dateTo)) return null;
    if (!dateFrom || !dateTo) {
      return language === "pt" ? "Informe as duas datas." : "Select both start and end dates.";
    }
    const diffDays = (new Date(dateTo).getTime() - new Date(dateFrom).getTime()) / 86400000;
    if (diffDays < 0) {
      return language === "pt" ? "Data final deve ser após a inicial." : "End date must be after start date.";
    }
    if (diffDays > 30) {
      return language === "pt" ? "Intervalo máximo de 30 dias." : "Maximum range is 30 days.";
    }
    return null;
  }, [filterMode, dateFrom, dateTo, language]);

  const isCustomValid =
    filterMode === "presets" ||
    (filterMode === "dates" && Boolean(dateFrom && dateTo && !dateRangeError)) ||
    (filterMode === "tournament" && Boolean(selectedYear && selectedTournamentId));

  const hasTournamentSelection = filterMode === "tournament" && Boolean(selectedYear && selectedTournamentId);

  const { data, isLoading } = useMatchesExplorer({
    preset: filterMode === "presets" ? preset : undefined,
    year: hasTournamentSelection ? Number(selectedYear) : undefined,
    tournamentId: hasTournamentSelection ? Number(selectedTournamentId) : undefined,
    dateFrom: filterMode === "dates" && !dateRangeError ? dateFrom : undefined,
    dateTo: filterMode === "dates" && !dateRangeError ? dateTo : undefined,
    search: debouncedSearch,
    page,
    pageSize: 20,
    enabled: isCustomValid || Boolean(debouncedSearch.trim()),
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
                    setDebouncedSearch("");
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
                { id: "recent", label: language === "pt" ? "20 Recentes" : "20 Recent" },
                { id: "upcoming", label: language === "pt" ? "20 Próximas" : "20 Upcoming" },
                { id: "today", label: language === "pt" ? "Hoje" : "Today" },
                { id: "tomorrow", label: language === "pt" ? "Amanhã" : "Tomorrow" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setFilterMode("presets");
                  setPreset(opt.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  filterMode === "presets" && preset === opt.id
                    ? "bg-[var(--color-primary-btn)] text-white"
                    : "text-fg-dim hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-white/5">
          <button
            type="button"
            onClick={() => {
              setFilterMode("dates");
              setPage(1);
            }}
            className={`clip-badge px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
              filterMode === "dates"
                ? "bg-primary/15 border-primary text-primary"
                : "bg-card-alt border-border text-fg-dim hover:text-white"
            }`}
          >
            {language === "pt" ? "Por Data (máx 30d)" : "By Date (max 30d)"}
          </button>
          <button
            type="button"
            onClick={() => {
              setFilterMode("tournament");
              setPage(1);
            }}
            className={`clip-badge px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
              filterMode === "tournament"
                ? "bg-primary/15 border-primary text-primary"
                : "bg-card-alt border-border text-fg-dim hover:text-white"
            }`}
          >
            {language === "pt" ? "Ano + Campeonato" : "Year + Tournament"}
          </button>

          {filterMode === "dates" && (
            <div className="flex items-center gap-2 flex-wrap">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="h-[32px] px-2.5 bg-card-alt border border-border font-mono text-xs text-white"
              />
              <span className="font-mono text-xs text-muted-fg">→</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="h-[32px] px-2.5 bg-card-alt border border-border font-mono text-xs text-white"
              />
              {dateRangeError && (
                <span className="font-mono text-[11px] text-primary">{dateRangeError}</span>
              )}
            </div>
          )}

          {filterMode === "tournament" && (
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={selectedYear}
                onChange={(e) => {
                  const yr = e.target.value ? Number(e.target.value) : "";
                  setSelectedYear(yr);
                  setSelectedTournamentId("");
                  setPage(1);
                }}
                className="h-[32px] px-2.5 bg-card-alt border border-border font-mono text-xs text-white"
              >
                <option value="">{language === "pt" ? "Selecione o Ano" : "Select Year"}</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select
                value={selectedTournamentId}
                disabled={!selectedYear}
                onChange={(e) => {
                  setSelectedTournamentId(e.target.value ? Number(e.target.value) : "");
                  setPage(1);
                }}
                className="h-[32px] px-2.5 bg-card-alt border border-border font-mono text-xs text-white max-w-[280px] disabled:opacity-50"
              >
                <option value="">
                  {language === "pt" ? "Selecione o Campeonato" : "Select Tournament"}
                </option>
                {(yearTournaments || [])
                  .filter((tr) => !selectedYear || Number(tr.year) === Number(selectedYear))
                  .map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
                    </option>
                  ))}
              </select>
            </div>
          )}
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
