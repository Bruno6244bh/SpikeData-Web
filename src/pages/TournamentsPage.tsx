import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Crown, Filter, Globe, Swords, Trophy } from "lucide-react";
import { useTournamentsCatalog } from "@/api/hooks/useTournaments";
import type { TournamentResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

const YEARS: Array<number | "all"> = ["all", 2026, 2025, 2024, 2023, 2022, 2021];
const REGIONS = [
  { id: "all", label: "All" },
  { id: "global", label: "Global" },
  { id: "americas", label: "Americas" },
  { id: "emea", label: "EMEA" },
  { id: "pacific", label: "Pacific" },
  { id: "china", label: "China" },
];

const TIER_ORDER: Record<string, number> = {
  kickoff: 1,
  stage_1: 2,
  masters: 3,
  stage_2: 4,
  regional: 5,
  ascension: 6,
  champions: 7,
};

function getTimelinePhaseKey(tr: TournamentResponse): { key: string; label: string; rank: number; isGlobal: boolean } {
  const tier = tr.event_tier || "regional";
  const isGlobal = (tr.region || "").toLowerCase() === "global" || tier === "champions" || tier === "masters";
  const nameLower = tr.name.toLowerCase();

  if (tier === "champions") return { key: "champions", label: "VALORANT Champions", rank: 90, isGlobal: true };
  if (tier === "masters") {
    // Diferencia Masters 1 / LOCK//IN vs Masters 2 pelo mês ou nome
    const m = tr.start_date ? new Date(tr.start_date).getMonth() + 1 : 0;
    if (nameLower.includes("lock") || nameLower.includes("madrid") || nameLower.includes("bangkok") || nameLower.includes("reykjav") || (m > 0 && m <= 4)) {
      return { key: `masters-early-${tr.id}`, label: tr.name, rank: 25, isGlobal: true };
    }
    return { key: `masters-mid-${tr.id}`, label: tr.name, rank: 55, isGlobal: true };
  }
  if (tier === "kickoff") return { key: "kickoff", label: "VCT Kickoff", rank: 10, isGlobal: false };
  if (tier === "stage_1") return { key: "stage_1", label: "VCT Stage 1", rank: 40, isGlobal: false };
  if (tier === "stage_2") return { key: "stage_2", label: "VCT Stage 2", rank: 70, isGlobal: false };
  if (tier === "ascension") return { key: "ascension", label: "VCT Ascension", rank: 80, isGlobal: false };
  return { key: isGlobal ? `global-${tr.id}` : "other", label: isGlobal ? tr.name : "Regional Circuit", rank: TIER_ORDER[tier] ?? 60, isGlobal };
}

function getRegionBadgeColor(region: string | null | undefined) {
  switch ((region || "").toLowerCase()) {
    case "americas":
      return "#ff4655";
    case "emea":
      return "#00d4aa";
    case "pacific":
      return "#b39ddb";
    case "china":
      return "#f5a623";
    default:
      return "#fbbf24";
  }
}

export default function TournamentsPage() {
  const { t, language } = useLanguage();
  const [year, setYear] = useState<number | "all">("all");
  const [region, setRegion] = useState("all");

  const { data, isLoading } = useTournamentsCatalog({
    year,
    region,
    page: 1,
    pageSize: 150,
  });

  const tournaments = data?.items || [];

  // Agrupa por ano (desc) e dentro de cada ano constrói a Linha do Tempo cronológica (início -> fim)
  const seasonTimelines = useMemo(() => {
    const byYear = new Map<number, TournamentResponse[]>();
    for (const tr of tournaments) {
      const y = tr.year || 2026;
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y)!.push(tr);
    }

    const yearsSorted = Array.from(byYear.keys()).sort((a, b) => b - a);
    return yearsSorted.map((yr) => {
      const list = byYear.get(yr)!;
      const phaseMap = new Map<
        string,
        { key: string; label: string; rank: number; isGlobal: boolean; items: TournamentResponse[] }
      >();

      for (const tr of list) {
        const meta = getTimelinePhaseKey(tr);
        if (!phaseMap.has(meta.key)) {
          phaseMap.set(meta.key, { ...meta, items: [] });
        }
        phaseMap.get(meta.key)!.items.push(tr);
      }

      const phases = Array.from(phaseMap.values()).sort((a, b) => {
        const dateA = a.items[0]?.start_date ? new Date(a.items[0].start_date).getTime() : Number.MAX_SAFE_INTEGER;
        const dateB = b.items[0]?.start_date ? new Date(b.items[0].start_date).getTime() : Number.MAX_SAFE_INTEGER;
        if (a.rank !== b.rank) return a.rank - b.rank;
        return dateA - dateB;
      });

      const regionOrder: Record<string, number> = { americas: 1, emea: 2, pacific: 3, china: 4, global: 0 };
      for (const ph of phases) {
        ph.items.sort(
          (a, b) =>
            (regionOrder[(a.region || "").toLowerCase()] ?? 9) -
            (regionOrder[(b.region || "").toLowerCase()] ?? 9)
        );
      }

      return { year: yr, totalCount: list.length, phases };
    });
  }, [tournaments]);

  const formatPeriod = (start?: string | null, end?: string | null) => {
    if (!start) return null;
    const fmt = (iso: string) =>
      new Date(iso).toLocaleDateString(language === "pt" ? "pt-BR" : "en-US", {
        day: "2-digit",
        month: "short",
      });
    return end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
  };

  return (
    <div className="flex flex-col gap-6 pb-12 fade-in">
      <VctSubNav />

      {/* Tactical Season Filter Bar */}
      <Card
        variant="accent"
        padding="md"
        className="flex flex-col gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 mr-1">
              <Filter className="w-3.5 h-3.5 text-primary" />
              <span className="font-display text-xs font-extrabold tracking-[0.1em] text-white uppercase">
                {t.vct.timelineTitle}
              </span>
              <Badge variant="primary" size="sm">
                {tournaments.length}
              </Badge>
            </div>

            {YEARS.map((y) => {
              const active = year === y;
              return (
                <button
                  key={String(y)}
                  type="button"
                  onClick={() => setYear(y)}
                  className={`clip-btn px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] cursor-pointer ${
                    active
                      ? "bg-[var(--color-primary-btn)] text-white"
                      : "bg-card-alt border border-border text-fg-dim hover:text-white hover:border-border-red"
                  }`}
                >
                  {y === "all" ? t.vct.allYears : y}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {REGIONS.map((r) => {
              const active = region === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRegion(r.id)}
                  className={`clip-badge px-2.5 py-1 font-display text-xs font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    active
                      ? "bg-primary/15 border-primary text-primary"
                      : "bg-card-alt border-border text-fg-dim hover:text-white"
                  }`}
                >
                  {r.id === "all" ? t.players.allRegions : r.label}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Season-by-Season Chronological Timeline */}
      {isLoading ? (
        <div className="flex flex-col gap-5">
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : seasonTimelines.length > 0 ? (
        <div className="flex flex-col gap-10">
          {seasonTimelines.map((season) => (
            <section key={season.year} className="flex flex-col gap-5">
              {/* Season Divider Header */}
              <div className="flex items-center justify-between border-b border-border-red/60 pb-2.5">
                <div className="flex items-center gap-3">
                  <span className="clip-badge bg-[var(--color-primary-btn)] px-3 py-1 font-display text-xl font-black text-white tracking-wider">
                    {season.year}
                  </span>
                  <div>
                    <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide leading-none">
                      {t.vct.seasonCircuitLabel} {season.year}
                    </h2>
                    <span className="font-mono text-[11px] text-muted-fg uppercase">
                      {season.totalCount} {t.hero.tournaments.toLowerCase()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Vertical Connected Timeline */}
              <div className="relative pl-6 sm:pl-8 space-y-6 before:content-[''] before:absolute before:left-[9px] sm:before:left-[13px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gradient-to-b before:from-primary before:via-border-red before:to-transparent">
                {season.phases.map((phase) => {
                  const isGlobalPhase = phase.isGlobal;
                  return (
                    <div key={phase.key} className="relative">
                      {/* Timeline Node Dot */}
                      <div
                        className={`absolute -left-6 sm:-left-8 top-1.5 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center bg-background ${
                          phase.key === "champions"
                            ? "border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.45)]"
                            : isGlobalPhase
                            ? "border-primary shadow-[0_0_10px_rgba(255,70,85,0.4)]"
                            : "border-white/30"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            phase.key === "champions"
                              ? "bg-amber-400"
                              : isGlobalPhase
                              ? "bg-primary"
                              : "bg-fg-dim"
                          }`}
                        />
                      </div>

                      {/* Phase Title */}
                      <div className="flex items-center gap-2 mb-2.5">
                        <span className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-fg-dim">
                          {phase.label}
                        </span>
                        {isGlobalPhase && (
                          <Badge variant={phase.key === "champions" ? "primary" : "accent"} size="sm">
                            Global
                          </Badge>
                        )}
                      </div>

                      {/* Phase Cards: Global Milestone or 4-Region Row */}
                      <div
                        className={
                          isGlobalPhase
                            ? "grid grid-cols-1 gap-3"
                            : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3"
                        }
                      >
                        {phase.items.map((tr) => {
                          const regColor = getRegionBadgeColor(tr.region);
                          const period = formatPeriod(tr.start_date, tr.end_date);
                          const isChampions = tr.event_tier === "champions";

                          return (
                            <Link
                              key={tr.id}
                              to={`/tournaments/${tr.vlr_id || tr.id}`}
                              className={`clip-card bg-card border shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] p-4 flex flex-col justify-between gap-3 no-underline transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.985] group ${
                                isChampions
                                  ? "border-amber-500/45 hover:border-amber-400 bg-gradient-to-r from-amber-500/[0.06] via-card to-card"
                                  : isGlobalPhase
                                  ? "border-border-red hover:border-primary bg-gradient-to-r from-primary/[0.06] via-card to-card"
                                  : "border-border hover:border-border-red"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      className="font-mono text-[10px] font-bold uppercase px-1.5 py-0.5 border"
                                      style={{
                                        color: regColor,
                                        borderColor: `${regColor}55`,
                                        backgroundColor: `${regColor}14`,
                                      }}
                                    >
                                      {(tr.region || "Global").toUpperCase()}
                                    </span>
                                    {period && (
                                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-fg">
                                        <Calendar className="w-3 h-3" />
                                        {period}
                                      </span>
                                    )}
                                  </div>

                                  <h3
                                    className={`font-display font-black uppercase tracking-wide group-hover:text-primary transition-colors mt-1.5 leading-snug ${
                                      isGlobalPhase ? "text-2xl text-white" : "text-lg text-white"
                                    }`}
                                  >
                                    {tr.name}
                                  </h3>
                                </div>

                                <Trophy
                                  className={`w-5 h-5 flex-shrink-0 ${
                                    isChampions
                                      ? "text-amber-400"
                                      : isGlobalPhase
                                      ? "text-primary"
                                      : "text-muted-fg group-hover:text-primary"
                                  }`}
                                />
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/5 font-mono text-xs">
                                <div className="flex items-center gap-3 text-muted-fg tabular-nums">
                                  <span className="inline-flex items-center gap-1">
                                    <Swords className="w-3.5 h-3.5 text-primary" />
                                    {tr.matches_count ?? 0}
                                  </span>
                                  {tr.champion_team ? (
                                    <span className="inline-flex items-center gap-1.5 text-amber-300 font-bold">
                                      <Crown className="w-3.5 h-3.5 text-amber-400" />
                                      {tr.champion_team.logo_url && (
                                        <AssetImage
                                          src={getTeamLogoUrl(tr.champion_team.logo_url)}
                                          alt={tr.champion_team.name}
                                          fallbackLabel={tr.champion_team.tag || "W"}
                                          className="w-4 h-4 object-contain"
                                        />
                                      )}
                                      <span>{tr.champion_team.tag || tr.champion_team.name}</span>
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-[11px]">
                                      <Globe className="w-3 h-3" />
                                      {tr.teams_count ?? 0} {t.nav.teams.toLowerCase()}
                                    </span>
                                  )}
                                </div>

                                <span className="inline-flex items-center gap-1 font-display font-bold uppercase text-primary">
                                  {t.vct.bracketsLabel}
                                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <Card padding="lg" className="text-center">
          <p className="font-mono text-xs text-muted-fg py-6">{t.vct.noDataYet}</p>
        </Card>
      )}
    </div>
  );
}
