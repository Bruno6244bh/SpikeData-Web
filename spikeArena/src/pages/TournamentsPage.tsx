import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calendar, ChevronDown, ChevronUp, Crown, Filter, Globe, Swords, Trophy } from "lucide-react";
import { useTournamentsCatalog } from "@/api/hooks/useTournaments";
import type { TournamentResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import VctSubNav from "@/components/layout/VctSubNav";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import SpikeLoader from "@/components/ui/SpikeLoader";
import SpikeError from "@/components/ui/SpikeError";

const YEARS: number[] = [2027, 2026, 2025, 2024, 2023, 2022, 2021];

function getDefaultSeasonYear(): number {
  return new Date().getFullYear() >= 2027 ? 2027 : 2026;
}

const REGIONS = [
  { id: "all", label: "All" },
  { id: "global", label: "Global" },
  { id: "americas", label: "Americas" },
  { id: "emea", label: "EMEA" },
  { id: "pacific", label: "Pacific" },
  { id: "china", label: "China" },
];

interface PlaceholderTournament {
  id: string;
  name: string;
  region: "americas" | "emea" | "pacific" | "china";
  isPlaceholder: true;
  isPrimary: boolean;
}

type TimelineItem =
  | (TournamentResponse & { isPlaceholder?: false })
  | PlaceholderTournament;

const MAIN_REGIONAL_TIERS = new Set([
  "kickoff",
  "league_stage",
  "regional_playoffs",
  "regional_masters",
  "lcq",
  "ascension",
]);

const OPEN_QUALIFIER_REGIONS_2027: Array<{ region: "americas" | "emea" | "pacific"; label: string }> = [
  { region: "americas", label: "North America Open Qualifier" },
  { region: "americas", label: "Brazil Open Qualifier" },
  { region: "americas", label: "LATAM North Open Qualifier" },
  { region: "americas", label: "LATAM South Open Qualifier" },
  { region: "emea", label: "Europe Open Qualifier" },
  { region: "emea", label: "Türkiye Open Qualifier" },
  { region: "emea", label: "MENA Open Qualifier" },
  { region: "pacific", label: "Korea Open Qualifier" },
  { region: "pacific", label: "Japan Open Qualifier" },
  { region: "pacific", label: "SEA Open Qualifier" },
  { region: "pacific", label: "South Asia Open Qualifier" },
  { region: "pacific", label: "Oceania Open Qualifier" },
];

const CORE_REGIONS: Array<{ id: "americas" | "emea" | "pacific" | "china"; label: string }> = [
  { id: "americas", label: "Americas" },
  { id: "emea", label: "EMEA" },
  { id: "pacific", label: "Pacific" },
  { id: "china", label: "China" },
];

function getDisplayRegion(tr: TournamentResponse): string {
  const reg = (tr.region || "global").toLowerCase();
  if (reg === "global") {
    const n = tr.name.toLowerCase();
    if (n.includes("america")) return "AMERICAS";
    if (n.includes("emea")) return "EMEA";
    if (n.includes("pacific")) return "PACIFIC";
    if (n.includes("china")) return "CHINA";
  }
  return reg.toUpperCase();
}

function getTimelinePhaseKey(tr: TournamentResponse): {
  key: string;
  label: string;
  rank: number;
  isGlobal: boolean;
} {
  const stageGroup = (tr.stage_group || "").toLowerCase();
  const dbTier = (tr.tier || "").toLowerCase();
  const eventTier = (tr.event_tier || "regional").toLowerCase();
  const nameLower = tr.name.toLowerCase();
  const yr = tr.year || 2026;

  // 1. VALORANT Champions (sempre no topo da timeline)
  if (stageGroup === "champions" || dbTier === "champions" || eventTier === "champions") {
    return { key: "champions", label: "VALORANT Champions", rank: 100, isGlobal: true };
  }

  // 2. VCT 2027: Ciclos de Copa 1 e Copa 2 (entre Masters Seoul, Masters Valencia e Champions)
  if (yr === 2027) {
    if (nameLower.includes("cups 2") || nameLower.includes("cup 2") || nameLower.includes("copa 2")) {
      return { key: "cups_2", label: "Ciclo 3 — Copa 2 & Classificatórias", rank: 82, isGlobal: false };
    }
    if (
      nameLower.includes("cups 1") ||
      nameLower.includes("cup 1") ||
      nameLower.includes("copa 1") ||
      nameLower.includes("china national tournament")
    ) {
      return { key: "cups_1", label: "Ciclo 2 — Copa 1 & Classificatórias", rank: 52, isGlobal: false };
    }
  }

  // 3. VCT Ascension
  if (nameLower.includes("ascension") || eventTier === "ascension") {
    return { key: "ascension", label: "VCT Ascension", rank: 90, isGlobal: false };
  }

  // 4. Kickoff (inclui Kickoff LCQ e Qualifiers de Kickoff)
  if (stageGroup === "kickoff" || dbTier === "kickoff" || eventTier === "kickoff" || nameLower.includes("kickoff")) {
    return {
      key: "kickoff",
      label: yr === 2027 ? "Ciclo 1 — Kickoff & Classificatórias" : "VCT Kickoff",
      rank: 20,
      isGlobal: false,
    };
  }

  // 4. Last Chance Qualifier (fim de temporada, pré-Champions)
  if (
    (stageGroup === "lcq" || dbTier === "lcq" || nameLower.includes("last chance qualifier")) &&
    stageGroup !== "stage_1" &&
    stageGroup !== "stage_2"
  ) {
    return { key: "lcq", label: "Last Chance Qualifier", rank: 85, isGlobal: false };
  }

  // 5. Masters Globais & LOCK//IN (linha única na timeline)
  if (
    dbTier === "intl_masters" ||
    stageGroup === "masters" ||
    eventTier === "masters"
  ) {
    if (stageGroup === "stage_3" || nameLower.includes("berlin")) {
      return { key: `masters-3-${tr.id}`, label: tr.name, rank: 78, isGlobal: true };
    }
    const m = tr.start_date ? new Date(tr.start_date).getMonth() + 1 : 0;
    const isEarlyMasters =
      stageGroup === "stage_1" ||
      nameLower.includes("lock") ||
      nameLower.includes("madrid") ||
      nameLower.includes("bangkok") ||
      nameLower.includes("santiago") ||
      nameLower.includes("seoul") ||
      (nameLower.includes("reykjav") && yr === 2022) ||
      (m > 0 && m <= 4);

    if (isEarlyMasters) {
      return { key: `masters-early-${tr.id}`, label: tr.name, rank: 35, isGlobal: true };
    }
    return { key: `masters-mid-${tr.id}`, label: tr.name, rank: 65, isGlobal: true };
  }

  // 6. Stage 3 (2021)
  if (stageGroup === "stage_3") {
    return { key: "stage_3", label: "VCT Stage 3", rank: 72, isGlobal: false };
  }

  // 7. Stage 2 (2023+ fica acima do Masters 2; 2021-2022 fica abaixo do Masters 2)
  if (stageGroup === "stage_2" || eventTier === "stage_2") {
    return {
      key: "stage_2",
      label: yr <= 2022 ? "VCT Stage 2: Challengers" : "VCT Stage 2",
      rank: yr <= 2022 ? 58 : 74,
      isGlobal: false,
    };
  }

  // 8. Stage 1 (2021 Regional Masters vs Challengers; 2023+ acima do Masters 1)
  if (stageGroup === "stage_1" || eventTier === "stage_1") {
    if (dbTier === "regional_masters") {
      return { key: "stage_1_masters", label: "VCT Stage 1: Regional Masters", rank: 40, isGlobal: false };
    }
    return {
      key: "stage_1",
      label: yr <= 2022 ? "VCT Stage 1: Challengers" : "VCT Stage 1",
      rank: yr <= 2022 ? 30 : 50,
      isGlobal: false,
    };
  }

  // 9. Ligas de 2023 e China Qualifier
  if (yr === 2023 && stageGroup === "sub_regional") {
    if (nameLower.includes("china qualifier")) {
      return { key: "lcq", label: "Last Chance Qualifier", rank: 85, isGlobal: false };
    }
    return { key: "leagues_2023", label: "VCT International Leagues", rank: 50, isGlobal: false };
  }

  // 10. Circuito Regional / Qualificatórios
  const isGlobal = (tr.region || "").toLowerCase() === "global" && dbTier !== "sub_regional_qualifier";
  return {
    key: isGlobal ? `global-${tr.id}` : "regional_circuit",
    label: isGlobal ? tr.name : "Regional Circuit & Qualifiers",
    rank: isGlobal ? 55 : 10,
    isGlobal,
  };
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
  const [year, setYear] = useState<number>(() => getDefaultSeasonYear());
  const [region, setRegion] = useState("all");
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({});

  const { data, isLoading, isError, refetch } = useTournamentsCatalog({
    year,
    region,
    page: 1,
    pageSize: 300,
  });

  const tournaments = useMemo(() => data?.items || [], [data?.items]);

  // Agrupa por ano (desc) e dentro de cada ano constrói a Linha do Tempo reversa (Champions no topo -> início da temporada embaixo)
  const seasonTimelines = useMemo(() => {
    const byYear = new Map<number, TournamentResponse[]>();
    for (const tr of tournaments) {
      const y = tr.year || year;
      if (!byYear.has(y)) byYear.set(y, []);
      byYear.get(y)!.push(tr);
    }

    const yearsSorted = Array.from(byYear.keys()).sort((a, b) => b - a);
    return yearsSorted.map((yr) => {
      const list = byYear.get(yr)!;
      const phaseMap = new Map<
        string,
        { key: string; label: string; rank: number; isGlobal: boolean; items: TimelineItem[] }
      >();

      for (const tr of list) {
        const meta = getTimelinePhaseKey(tr);
        if (!phaseMap.has(meta.key)) {
          phaseMap.set(meta.key, { ...meta, items: [] });
        }
        phaseMap.get(meta.key)!.items.push(tr);
      }

      // Completa a estrutura de 2027 com placeholders TBD para Copas 1/2 e Classificatórias Abertas faltantes
      if (yr === 2027 && region !== "global") {
        const cupCycles: Array<{ key: string; label: string; rank: number; cupNumber: 1 | 2 }> = [
          { key: "cups_2", label: "Ciclo 3 — Copa 2 & Classificatórias", rank: 82, cupNumber: 2 },
          { key: "cups_1", label: "Ciclo 2 — Copa 1 & Classificatórias", rank: 52, cupNumber: 1 },
        ];

        for (const cycle of cupCycles) {
          if (!phaseMap.has(cycle.key)) {
            phaseMap.set(cycle.key, {
              key: cycle.key,
              label: cycle.label,
              rank: cycle.rank,
              isGlobal: false,
              items: [],
            });
          }
          const ph = phaseMap.get(cycle.key)!;

          for (const reg of CORE_REGIONS) {
            if (region !== "all" && region !== reg.id) continue;
            const hasRealForRegion = ph.items.some(
              (it) => !it.isPlaceholder && getDisplayRegion(it).toLowerCase() === reg.id
            );
            if (!hasRealForRegion) {
              ph.items.push({
                id: `tbd-cup-${cycle.cupNumber}-${reg.id}`,
                name: `VCT 2027: ${reg.label} Cup ${cycle.cupNumber}`,
                region: reg.id,
                isPlaceholder: true,
                isPrimary: true,
              });
            }
          }

          for (const oq of OPEN_QUALIFIER_REGIONS_2027) {
            if (region !== "all" && region !== oq.region) continue;
            ph.items.push({
              id: `tbd-oq-${cycle.cupNumber}-${oq.region}-${oq.label}`,
              name: `VCT 2027: Cup ${cycle.cupNumber} — ${oq.label}`,
              region: oq.region,
              isPlaceholder: true,
              isPrimary: false,
            });
          }
        }
      }

      const phases = Array.from(phaseMap.values()).sort((a, b) => {
        if (a.rank !== b.rank) return b.rank - a.rank;
        const firstRealA = a.items.find((it): it is TournamentResponse => !it.isPlaceholder);
        const firstRealB = b.items.find((it): it is TournamentResponse => !it.isPlaceholder);
        const dateA = firstRealA?.start_date ? new Date(firstRealA.start_date).getTime() : 0;
        const dateB = firstRealB?.start_date ? new Date(firstRealB.start_date).getTime() : 0;
        return dateB - dateA;
      });

      const regionOrder: Record<string, number> = { americas: 1, emea: 2, pacific: 3, china: 4, global: 0 };
      const isPrimaryItem = (it: TimelineItem) => {
        if (it.isPlaceholder) return it.isPrimary;
        if (it.name.toLowerCase().includes("pro qualifier")) return false;
        return MAIN_REGIONAL_TIERS.has((it.tier || "").toLowerCase());
      };

      for (const ph of phases) {
        ph.items.sort((a, b) => {
          const aMain = isPrimaryItem(a) ? 0 : 1;
          const bMain = isPrimaryItem(b) ? 0 : 1;
          if (aMain !== bMain) return aMain - bMain;
          const regA = a.isPlaceholder ? a.region : getDisplayRegion(a).toLowerCase();
          const regB = b.isPlaceholder ? b.region : getDisplayRegion(b).toLowerCase();
          return (regionOrder[regA] ?? 9) - (regionOrder[regB] ?? 9);
        });
      }

      return { year: yr, totalCount: list.length, phases };
    });
  }, [tournaments, year, region]);

  const togglePhaseExpand = (phaseId: string) => {
    setExpandedPhases((prev) => ({ ...prev, [phaseId]: !prev[phaseId] }));
  };

  const formatPeriod = (start?: string | null, end?: string | null) => {
    if (!start) return null;
    const fmt = (iso: string) =>
      new Date(iso).toLocaleDateString(language === "pt" ? "pt-BR" : "en-US", {
        day: "2-digit",
        month: "short",
      });
    return end && end !== start ? `${fmt(start)} – ${fmt(end)}` : fmt(start);
  };

  if (isError) {
    return <SpikeError onRetry={() => refetch()} />;
  }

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
                  {y}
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
        <Card padding="lg" className="p-12">
          <SpikeLoader label={t.common.loading} />
        </Card>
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

              {/* Vertical Connected Timeline (Champions no topo -> Início da temporada embaixo) */}
              <div className="relative pl-6 sm:pl-8 space-y-4 before:content-[''] before:absolute before:left-[9px] sm:before:left-[13px] before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-amber-400 via-primary/70 to-white/10">
                {season.phases.map((phase) => {
                  const isGlobalPhase = phase.isGlobal;
                  const phaseUid = `${season.year}-${phase.key}`;

                  if (isGlobalPhase) {
                    return (
                      <div key={phase.key} className="relative">
                        {/* Global Milestone Node Dot */}
                        <div
                          className={`absolute -left-6 sm:-left-8 top-4 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-2 flex items-center justify-center bg-background ${
                            phase.key === "champions"
                              ? "border-amber-400 shadow-[0_0_14px_rgba(251,191,36,0.5)]"
                              : "border-primary shadow-[0_0_10px_rgba(255,70,85,0.4)]"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              phase.key === "champions" ? "bg-amber-400" : "bg-primary"
                            }`}
                          />
                        </div>

                        {/* Global Single-Line Milestone */}
                        <div className="flex flex-col gap-2.5">
                          {phase.items
                            .filter((item): item is TournamentResponse => !item.isPlaceholder)
                            .map((tr) => {
                            const period = formatPeriod(tr.start_date, tr.end_date);
                            const isChampions = tr.event_tier === "champions" || phase.key === "champions";

                            return (
                              <Link
                                key={tr.id}
                                to={`/tournaments/${tr.vlr_id || tr.id}`}
                                className={`clip-card bg-card border shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 no-underline transition-[transform,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.99] group ${
                                  isChampions
                                    ? "border-amber-500/55 hover:border-amber-400 bg-gradient-to-r from-amber-500/[0.10] via-card to-card"
                                    : "border-border-red hover:border-primary bg-gradient-to-r from-primary/[0.08] via-card to-card"
                                }`}
                              >
                                <div className="flex items-center gap-3.5 min-w-0">
                                  <div
                                    className={`w-9 h-9 rounded-sm flex items-center justify-center flex-shrink-0 border ${
                                      isChampions
                                        ? "bg-amber-500/15 border-amber-400/40 text-amber-400"
                                        : "bg-primary/15 border-primary/40 text-primary"
                                    }`}
                                  >
                                    <Trophy className="w-4 h-4" />
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                      <Badge variant={isChampions ? "primary" : "accent"} size="sm">
                                        GLOBAL
                                      </Badge>
                                      {period && (
                                        <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-fg">
                                          <Calendar className="w-3 h-3" />
                                          {period}
                                        </span>
                                      )}
                                    </div>
                                    <h3 className="font-display text-xl sm:text-2xl font-black uppercase tracking-wide text-white group-hover:text-primary transition-colors mt-1 leading-tight truncate">
                                      {tr.name}
                                    </h3>
                                  </div>
                                </div>

                                <div className="flex items-center flex-wrap sm:flex-nowrap gap-4 font-mono text-xs flex-shrink-0 sm:pl-4 sm:border-l border-white/10">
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

                                  <span className="inline-flex items-center gap-1 font-display font-bold uppercase text-primary whitespace-nowrap">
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
                  }

                  // Lacuna menor entre torneios globais: Regionais & Classificatórios
                  const isItemPrimary = (item: TimelineItem) => {
                    if (item.isPlaceholder) return item.isPrimary;
                    if (item.name.toLowerCase().includes("pro qualifier")) return false;
                    return MAIN_REGIONAL_TIERS.has((item.tier || "").toLowerCase());
                  };
                  const primaryItems = phase.items.filter(isItemPrimary);
                  const secondaryItems = phase.items.filter((item) => !isItemPrimary(item));
                  const hasSplit = primaryItems.length > 0 && secondaryItems.length > 0;
                  const visiblePrimary = hasSplit ? primaryItems : phase.items.slice(0, 8);
                  const hiddenPool = hasSplit ? secondaryItems : phase.items.slice(8);
                  const isExpanded = Boolean(expandedPhases[phaseUid]);

                  return (
                    <div key={phase.key} className="relative">
                      {/* Compact Regional Node Dot */}
                      <div className="absolute -left-[21px] sm:-left-[27px] top-3 w-3.5 h-3.5 rounded-full border border-white/30 flex items-center justify-center bg-background">
                        <span className="w-1.5 h-1.5 rounded-full bg-fg-dim" />
                      </div>

                      {/* Compact Regional Gap Container */}
                      <div className="ml-1 sm:ml-2 clip-card bg-card/35 border border-white/10 p-3 sm:p-3.5">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-fg-dim">
                              {phase.label}
                            </span>
                            <span className="font-mono text-[10px] text-muted-fg bg-white/5 px-1.5 py-0.5 border border-white/10">
                              {phase.items.length}
                            </span>
                          </div>

                          {hiddenPool.length > 0 && (
                            <button
                              type="button"
                              onClick={() => togglePhaseExpand(phaseUid)}
                              className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-fg-dim hover:text-primary transition-colors cursor-pointer"
                            >
                              {isExpanded ? (
                                <>
                                  {language === "pt" ? "Ocultar classificatórios" : "Hide qualifiers"} ({hiddenPool.length})
                                  <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  +{hiddenPool.length} {language === "pt" ? "classificatórios" : "qualifiers"}
                                  <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2">
                          {(isExpanded ? [...visiblePrimary, ...hiddenPool] : visiblePrimary).map((item) => {
                            if (item.isPlaceholder) {
                              const displayReg = item.region.toUpperCase();
                              const regColor = getRegionBadgeColor(displayReg);
                              return (
                                <div
                                  key={item.id}
                                  className="clip-card bg-card/25 border border-dashed border-white/15 p-2.5 sm:p-3 flex flex-col justify-between gap-2 opacity-75"
                                >
                                  <div className="min-w-0">
                                    <div className="flex items-center justify-between gap-1.5">
                                      <span
                                        className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 border"
                                        style={{
                                          color: regColor,
                                          borderColor: `${regColor}44`,
                                          backgroundColor: `${regColor}10`,
                                        }}
                                      >
                                        {displayReg}
                                      </span>
                                      <span className="font-mono text-[10px] font-bold uppercase text-amber-400/80 bg-amber-500/10 border border-amber-500/25 px-1.5 py-0.5">
                                        TBD
                                      </span>
                                    </div>

                                    <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white/75 mt-1.5 leading-snug line-clamp-2">
                                      {item.name}
                                    </h4>
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5 font-mono text-[10px] text-muted-fg">
                                    <span>
                                      {language === "pt" ? "Sem informações ainda" : "No information yet"}
                                    </span>
                                    <span className="uppercase text-white/35">VLR</span>
                                  </div>
                                </div>
                              );
                            }

                            const tr = item;
                            const displayReg = getDisplayRegion(tr);
                            const regColor = getRegionBadgeColor(displayReg);
                            const period = formatPeriod(tr.start_date, tr.end_date);

                            return (
                              <Link
                                key={tr.id}
                                to={`/tournaments/${tr.vlr_id || tr.id}`}
                                className="clip-card bg-card/80 border border-border hover:border-border-red p-2.5 sm:p-3 flex flex-col justify-between gap-2 no-underline transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 group"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center justify-between gap-1.5">
                                    <span
                                      className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 border"
                                      style={{
                                        color: regColor,
                                        borderColor: `${regColor}55`,
                                        backgroundColor: `${regColor}14`,
                                      }}
                                    >
                                      {displayReg}
                                    </span>
                                    {period && (
                                      <span className="font-mono text-[10px] text-muted-fg truncate">
                                        {period}
                                      </span>
                                    )}
                                  </div>

                                  <h4 className="font-display text-sm font-bold uppercase tracking-wide text-white group-hover:text-primary transition-colors mt-1.5 leading-snug line-clamp-2">
                                    {tr.name}
                                  </h4>
                                </div>

                                <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5 font-mono text-[11px] text-muted-fg tabular-nums">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="inline-flex items-center gap-1">
                                      <Swords className="w-3 h-3 text-primary" />
                                      {tr.matches_count ?? 0}
                                    </span>
                                    {tr.champion_team ? (
                                      <span className="inline-flex items-center gap-1 text-amber-300 font-bold truncate">
                                        <Crown className="w-3 h-3 text-amber-400 flex-shrink-0" />
                                        <span className="truncate">{tr.champion_team.tag || tr.champion_team.name}</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1">
                                        <Globe className="w-3 h-3" />
                                        {tr.teams_count ?? 0}
                                      </span>
                                    )}
                                  </div>

                                  <ArrowRight className="w-3.5 h-3.5 text-primary flex-shrink-0 group-hover:translate-x-0.5 transition-transform" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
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
