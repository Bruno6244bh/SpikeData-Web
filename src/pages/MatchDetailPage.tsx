import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  BarChart3,
  Calendar,
  CheckCircle2,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { useMatchDetail } from "@/api/hooks/useMatches";
import type { PlayerMapStatsResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  getAgentCdnFallbackIcon,
  getAgentIconUrl,
  getPlayerPhotoUrl,
  getTeamLogoUrl,
} from "@/lib/assets";
import { formatRating } from "@/lib/formatters";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import LiveDot from "@/components/ui/LiveDot";
import Skeleton from "@/components/ui/Skeleton";

interface AggregatedSeriesRow {
  player_id: number;
  vlr_id: string | null;
  ign: string;
  photo_url: string | null;
  team_id: number | null;
  agents: Array<{ name: string; icon_url: string | null }>;
  rating: number;
  acs: number;
  kills: number;
  deaths: number;
  assists: number;
  adr: number;
  kast: number;
  hs: number;
  fk: number;
  fd: number;
  clutches: number;
}

function aggregateSeriesStats(
  maps: Array<{ player_stats: PlayerMapStatsResponse[] }>,
  teamId: number | null | undefined
): AggregatedSeriesRow[] {
  const byPlayer = new Map<
    number,
    {
      player: PlayerMapStatsResponse["player"];
      team_id: number | null;
      agents: Map<string, string | null>;
      ratings: number[];
      acs: number[];
      kills: number;
      deaths: number;
      assists: number;
      adr: number[];
      kast: number[];
      hs: number[];
      fk: number;
      fd: number;
      clutches: number;
    }
  >();

  for (const mm of maps) {
    for (const ps of mm.player_stats) {
      if (teamId != null && ps.team_id !== teamId) continue;
      if (!byPlayer.has(ps.player_id)) {
        byPlayer.set(ps.player_id, {
          player: ps.player,
          team_id: ps.team_id,
          agents: new Map(),
          ratings: [],
          acs: [],
          kills: 0,
          deaths: 0,
          assists: 0,
          adr: [],
          kast: [],
          hs: [],
          fk: 0,
          fd: 0,
          clutches: 0,
        });
      }
      const acc = byPlayer.get(ps.player_id)!;
      if (ps.agent) {
        acc.agents.set(ps.agent.name, ps.agent.icon_url);
      }
      const rVal = ps.rating_3 != null ? Number(ps.rating_3) : ps.rating != null ? Number(ps.rating) : null;
      if (rVal != null && Number.isFinite(rVal)) acc.ratings.push(rVal);
      if (ps.acs != null) acc.acs.push(ps.acs);
      acc.kills += ps.kills || 0;
      acc.deaths += ps.deaths || 0;
      acc.assists += ps.assists || 0;
      if (ps.adr != null) acc.adr.push(Number(ps.adr));
      if (ps.kast_percent != null) acc.kast.push(Number(ps.kast_percent));
      if (ps.hs_percent != null) acc.hs.push(Number(ps.hs_percent));
      acc.fk += ps.first_kills || 0;
      acc.fd += ps.first_deaths || 0;
      acc.clutches += ps.clutches_won || 0;
    }
  }

  const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);

  return Array.from(byPlayer.entries())
    .map(([pid, acc]) => ({
      player_id: pid,
      vlr_id: acc.player.vlr_id,
      ign: acc.player.ign || acc.player.name || `Player #${pid}`,
      photo_url: acc.player.photo_url,
      team_id: acc.team_id,
      agents: Array.from(acc.agents.entries()).map(([name, icon_url]) => ({ name, icon_url })),
      rating: avg(acc.ratings),
      acs: avg(acc.acs),
      kills: acc.kills,
      deaths: acc.deaths,
      assists: acc.assists,
      adr: avg(acc.adr),
      kast: avg(acc.kast),
      hs: avg(acc.hs),
      fk: acc.fk,
      fd: acc.fd,
      clutches: acc.clutches,
    }))
    .sort((a, b) => b.rating - a.rating || b.acs - a.acs);
}

export default function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, language, formatDate } = useLanguage();
  const [selectedMapIdx, setSelectedMapIdx] = useState<number>(-1); // -1 = Geral da série
  const [viewOverride, setViewOverride] = useState<"auto" | "predict">("auto");

  const {
    match,
    isCompleted,
    isLoading,
    mapStats,
    prediction,
    isPredictionLoading,
    isPredictionError,
  } = useMatchDetail(id);

  const showPredictionView =
    viewOverride === "predict" || (!isCompleted && mapStats.length === 0);

  const activeScoreboardMaps = useMemo(() => {
    if (selectedMapIdx >= 0 && mapStats[selectedMapIdx]) {
      return [mapStats[selectedMapIdx]];
    }
    return mapStats;
  }, [mapStats, selectedMapIdx]);

  const teamARows = useMemo(
    () => aggregateSeriesStats(activeScoreboardMaps, match?.team_a?.id),
    [activeScoreboardMaps, match?.team_a?.id]
  );
  const teamBRows = useMemo(
    () => aggregateSeriesStats(activeScoreboardMaps, match?.team_b?.id),
    [activeScoreboardMaps, match?.team_b?.id]
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 py-6 pb-12 fade-in">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!match) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-primary" />
        <h2 className="font-display text-3xl font-black text-white uppercase">
          {t.common.notFoundTitle}
        </h2>
        <Link
          to="/matches"
          className="clip-btn bg-[var(--color-primary-btn)] text-white font-display text-xs font-bold px-5 py-2 uppercase tracking-wider no-underline"
        >
          {t.players.backToList}
        </Link>
      </div>
    );
  }

  const isLive = match.status === "ongoing";
  const teamAName = match.team_a?.name || "TBD";
  const teamBName = match.team_b?.name || "TBD";
  const teamAWon =
    isCompleted &&
    (match.winner_team_id === match.team_a?.id || match.score_team_a > match.score_team_b);
  const teamBWon =
    isCompleted &&
    (match.winner_team_id === match.team_b?.id || match.score_team_b > match.score_team_a);

  const renderScoreboardTable = (teamName: string, teamLogo: string | null | undefined, teamLinkId: string | number | undefined, rows: AggregatedSeriesRow[]) => (
    <Card padding="none" className="overflow-hidden">
      <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex items-center justify-between">
        <Link
          to={teamLinkId ? `/teams/${teamLinkId}` : "/teams"}
          className="flex items-center gap-2.5 no-underline group"
        >
          <div className="w-7 h-7 clip-badge bg-card border border-border p-1 flex items-center justify-center">
            <AssetImage
              src={teamLogo ? getTeamLogoUrl(teamLogo) : null}
              alt={teamName}
              fallbackLabel={teamName.slice(0, 3)}
              className="w-full h-full object-contain"
            />
          </div>
          <span className="font-display text-lg font-black text-white uppercase group-hover:text-primary transition-colors">
            {teamName}
          </span>
        </Link>
        <span className="font-mono text-[11px] text-muted-fg uppercase">
          {selectedMapIdx === -1 ? t.vct.seriesOverviewTab : mapStats[selectedMapIdx]?.map.name}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="table-fixed w-full min-w-[820px] text-left border-collapse">
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[14%]" />
            <col className="w-[7%]" />
            <col className="w-[7%]" />
            <col className="w-[15%]" />
            <col className="w-[7%]" />
            <col className="w-[7%]" />
            <col className="w-[7%]" />
            <col className="w-[6%]" />
            <col className="w-[8%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border bg-card-alt/40 font-mono text-[11px] text-muted-fg uppercase">
              <th className="py-2.5 px-4">{t.players.thPlayer}</th>
              <th className="py-2.5 px-3">{t.nav.agents}</th>
              <th className="py-2.5 px-3 text-right">R3.0</th>
              <th className="py-2.5 px-3 text-right">ACS</th>
              <th className="py-2.5 px-3 text-right">K / D / A</th>
              <th className="py-2.5 px-3 text-right">+/-</th>
              <th className="py-2.5 px-3 text-right">ADR</th>
              <th className="py-2.5 px-3 text-right">KAST%</th>
              <th className="py-2.5 px-3 text-right">HS%</th>
              <th className="py-2.5 px-4 text-right">FK / FD</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
            {rows.map((r) => {
              const kdDiff = r.kills - r.deaths;
              return (
                <tr key={r.player_id} className="even:bg-white/[0.015] hover:bg-primary/[0.04]">
                  <td className="py-2.5 px-4">
                    <Link
                      to={`/players/${r.vlr_id || r.player_id}`}
                      className="flex items-center gap-2.5 no-underline group min-w-0"
                    >
                      <div className="w-8 h-8 clip-badge bg-card-alt border border-border overflow-hidden flex-shrink-0">
                        <AssetImage
                          src={getPlayerPhotoUrl(r.photo_url)}
                          alt={r.ign}
                          className="w-full h-full object-cover object-top"
                          fallbackMode="icon"
                        />
                      </div>
                      <span className="font-display text-sm font-extrabold text-white uppercase truncate group-hover:text-primary transition-colors">
                        {r.ign}
                      </span>
                    </Link>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-1 overflow-hidden">
                      {r.agents.slice(0, 4).map((ag) => (
                        <img
                          key={ag.name}
                          src={getAgentIconUrl(ag.icon_url || ag.name)}
                          alt={ag.name}
                          title={ag.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = getAgentCdnFallbackIcon(ag.name);
                          }}
                          className="w-6 h-6 rounded-full bg-card-alt border border-border object-cover flex-shrink-0"
                        />
                      ))}
                    </div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-primary">
                    {r.rating > 0 ? formatRating(r.rating) : "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-white">
                    {r.acs > 0 ? Math.round(r.acs) : "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right text-fg whitespace-nowrap">
                    {r.kills} / <span className="text-red-400">{r.deaths}</span> / {r.assists}
                  </td>
                  <td
                    className={`py-2.5 px-3 text-right font-bold ${
                      kdDiff > 0 ? "text-emerald-400" : kdDiff < 0 ? "text-red-400" : "text-muted-fg"
                    }`}
                  >
                    {kdDiff > 0 ? `+${kdDiff}` : kdDiff}
                  </td>
                  <td className="py-2.5 px-3 text-right text-fg-dim">
                    {r.adr > 0 ? Math.round(r.adr) : "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right text-fg-dim">
                    {r.kast > 0 ? `${r.kast.toFixed(0)}%` : "—"}
                  </td>
                  <td className="py-2.5 px-3 text-right text-muted-fg">
                    {r.hs > 0 ? `${r.hs.toFixed(0)}%` : "—"}
                  </td>
                  <td className="py-2.5 px-4 text-right text-fg-dim whitespace-nowrap">
                    {r.fk} / {r.fd}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );

  return (
    <div className="flex flex-col gap-7 pb-16 fade-in">
      {/* Top Breadcrumb + Mode Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-xs text-muted-fg uppercase">
          <Link
            to="/matches"
            className="inline-flex items-center gap-1.5 hover:text-white no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-primary" />
            <span>{t.nav.matches}</span>
          </Link>
          {match.tournament && (
            <>
              <span>/</span>
              <Link
                to={`/tournaments/${match.tournament.id}`}
                className="text-primary hover:underline no-underline font-bold"
              >
                {match.tournament.name}
              </Link>
            </>
          )}
        </div>

        {(isCompleted || mapStats.length > 0) && (
          <div className="flex items-center gap-1 bg-card-alt border border-border p-1">
            <button
              type="button"
              onClick={() => setViewOverride("auto")}
              className={`px-3 py-1 font-display text-xs font-bold uppercase cursor-pointer ${
                !showPredictionView ? "bg-[var(--color-primary-btn)] text-white" : "text-fg-dim hover:text-white"
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5 inline mr-1" />
              {t.vct.openStatsBtn}
            </button>
            <button
              type="button"
              onClick={() => setViewOverride("predict")}
              className={`px-3 py-1 font-display text-xs font-bold uppercase cursor-pointer ${
                showPredictionView ? "bg-[var(--color-primary-btn)] text-white" : "text-fg-dim hover:text-white"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 inline mr-1" />
              Predict
            </button>
          </div>
        )}
      </div>

      {/* Series Matchup Hero Card */}
      <Card variant="accent" padding="lg">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/5 font-mono text-xs">
          <div className="flex items-center gap-2 text-muted-fg">
            <Trophy className="w-3.5 h-3.5 text-primary" />
            <span className="text-white font-bold">{match.tournament?.name || match.tournament_name || "VCT"}</span>
            {(match.round_name || match.stage_name) && (
              <span>· {match.round_name || match.stage_name}</span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isLive ? (
              <span className="inline-flex items-center gap-1.5 text-primary font-bold">
                <LiveDot size={5} />
                {t.schedule.live}
              </span>
            ) : isCompleted ? (
              <Badge variant="accent" size="sm">
                {t.schedule.completed}
              </Badge>
            ) : (
              <Badge variant="primary" size="sm">
                {t.schedule.scheduled}
              </Badge>
            )}
            <Badge variant="neutral" size="sm">
              BO{match.best_of || 3}
            </Badge>
            {match.scheduled_at && (
              <span className="text-muted-fg inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(match.scheduled_at)}
              </span>
            )}
          </div>
        </div>

        <div className="py-6 grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-6">
          {/* Team A */}
          <Link
            to={match.team_a ? `/teams/${match.team_a.vlr_id || match.team_a.id}` : "/teams"}
            className="flex items-center justify-center md:justify-end gap-4 no-underline group"
          >
            <div className="text-center md:text-right">
              <div className="font-display text-3xl sm:text-4xl font-black text-white uppercase group-hover:text-primary transition-colors">
                {teamAName}
              </div>
              {match.team_a?.tag && (
                <div className="font-mono text-xs text-muted-fg">{match.team_a.tag}</div>
              )}
            </div>
            <div className="w-16 h-16 sm:w-20 sm:h-20 clip-card bg-card-alt border border-border p-2.5 flex items-center justify-center flex-shrink-0">
              <AssetImage
                src={match.team_a?.logo_url ? getTeamLogoUrl(match.team_a.logo_url) : null}
                alt={teamAName}
                fallbackLabel={match.team_a?.tag || "TBD"}
                className="w-full h-full object-contain"
              />
            </div>
          </Link>

          {/* Center Score */}
          <div className="flex flex-col items-center justify-center px-4">
            {isCompleted || isLive ? (
              <div className="font-display text-5xl sm:text-6xl font-black tabular-nums leading-none">
                <span className={teamAWon ? "text-emerald-400" : "text-fg-dim"}>
                  {match.score_team_a}
                </span>
                <span className="mx-3 text-muted-fg">:</span>
                <span className={teamBWon ? "text-emerald-400" : "text-fg-dim"}>
                  {match.score_team_b}
                </span>
              </div>
            ) : (
              <div className="clip-badge px-5 py-2 bg-primary/15 border border-primary/40 font-display text-2xl font-black text-primary uppercase">
                VS
              </div>
            )}
          </div>

          {/* Team B */}
          <Link
            to={match.team_b ? `/teams/${match.team_b.vlr_id || match.team_b.id}` : "/teams"}
            className="flex items-center justify-center md:justify-start gap-4 no-underline group"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 clip-card bg-card-alt border border-border p-2.5 flex items-center justify-center flex-shrink-0">
              <AssetImage
                src={match.team_b?.logo_url ? getTeamLogoUrl(match.team_b.logo_url) : null}
                alt={teamBName}
                fallbackLabel={match.team_b?.tag || "TBD"}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="text-center md:text-left">
              <div className="font-display text-3xl sm:text-4xl font-black text-white uppercase group-hover:text-primary transition-colors">
                {teamBName}
              </div>
              {match.team_b?.tag && (
                <div className="font-mono text-xs text-muted-fg">{match.team_b.tag}</div>
              )}
            </div>
          </Link>
        </div>
      </Card>

      {/* ==================== COMPLETED MATCH VIEW ==================== */}
      {!showPredictionView ? (
        <>
          {/* Picks & Bans (Vetoes) */}
          {match.vetoes && match.vetoes.length > 0 ? (
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Ban className="w-4 h-4 text-primary" />
                <h2 className="font-display text-xl font-black text-white uppercase tracking-wide">
                  {t.vct.vetoSequenceTitle}
                </h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
                {match.vetoes.map((v) => (
                  <div
                    key={v.id}
                    className={`clip-badge p-3 border flex flex-col gap-1 ${
                      v.action_type === "ban"
                        ? "bg-red-500/5 border-red-500/30"
                        : v.action_type === "pick"
                        ? "bg-emerald-500/5 border-emerald-500/30"
                        : "bg-sky-500/5 border-sky-500/30"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                      <span className="text-muted-fg">#{v.order}</span>
                      <span
                        className={`font-bold ${
                          v.action_type === "ban"
                            ? "text-red-400"
                            : v.action_type === "pick"
                            ? "text-emerald-400"
                            : "text-sky-400"
                        }`}
                      >
                        {v.action_type}
                      </span>
                    </div>
                    <div className="font-display text-lg font-black text-white uppercase">
                      {v.map_name}
                    </div>
                    <div className="font-mono text-[11px] text-fg-dim truncate">
                      {v.team_tag || v.team_name || "Decider"}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : match.veto_summary ? (
            <Card padding="sm">
              <p className="font-mono text-xs text-fg-dim">{match.veto_summary}</p>
            </Card>
          ) : null}

          {/* Map Selector Tabs + Scoreboards */}
          {mapStats.length > 0 && (
            <section className="flex flex-col gap-4">
              <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                <button
                  type="button"
                  onClick={() => setSelectedMapIdx(-1)}
                  className={`clip-badge px-4 py-2 font-display text-xs font-bold uppercase tracking-wider border cursor-pointer transition-colors whitespace-nowrap ${
                    selectedMapIdx === -1
                      ? "bg-[var(--color-primary-btn)] border-primary text-white"
                      : "bg-card border-border text-fg-dim hover:text-white"
                  }`}
                >
                  {t.vct.seriesOverviewTab}
                </button>

                {mapStats.map((mm, idx) => (
                  <button
                    key={mm.map_id + "-" + mm.map_order}
                    type="button"
                    onClick={() => setSelectedMapIdx(idx)}
                    className={`clip-badge px-4 py-2 font-display text-xs font-bold uppercase tracking-wider border cursor-pointer transition-colors whitespace-nowrap ${
                      selectedMapIdx === idx
                        ? "bg-[var(--color-primary-btn)] border-primary text-white"
                        : "bg-card border-border text-fg-dim hover:text-white"
                    }`}
                  >
                    {t.players.mapNumber} {mm.map_order}: {mm.map.name} ({mm.score_team_a}-
                    {mm.score_team_b})
                  </button>
                ))}
              </div>

              {/* Map Half Splits when specific map selected */}
              {selectedMapIdx >= 0 && mapStats[selectedMapIdx] && (
                <Card padding="sm" className="flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
                  <div className="font-display text-base font-black text-white uppercase">
                    {mapStats[selectedMapIdx].map.name} ·{" "}
                    <span className="text-primary">
                      {mapStats[selectedMapIdx].score_team_a} - {mapStats[selectedMapIdx].score_team_b}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-fg-dim tabular-nums">
                    {mapStats[selectedMapIdx].score_team_a_t != null && (
                      <span>
                        {teamAName}: {mapStats[selectedMapIdx].score_team_a_t} ATK /{" "}
                        {mapStats[selectedMapIdx].score_team_a_ct} DEF
                      </span>
                    )}
                    {mapStats[selectedMapIdx].score_team_b_t != null && (
                      <span>
                        {teamBName}: {mapStats[selectedMapIdx].score_team_b_t} ATK /{" "}
                        {mapStats[selectedMapIdx].score_team_b_ct} DEF
                      </span>
                    )}
                  </div>
                </Card>
              )}

              <div className="flex flex-col gap-5">
                {renderScoreboardTable(
                  teamAName,
                  match.team_a?.logo_url,
                  match.team_a?.vlr_id || match.team_a?.id,
                  teamARows
                )}
                {renderScoreboardTable(
                  teamBName,
                  match.team_b?.logo_url,
                  match.team_b?.vlr_id || match.team_b?.id,
                  teamBRows
                )}
              </div>
            </section>
          )}
        </>
      ) : (
        /* ==================== UPCOMING / PREDICTION VIEW ==================== */
        <div className="flex flex-col gap-7">
          {isPredictionLoading ? (
            <Skeleton className="h-80 w-full" />
          ) : isPredictionError ? (
            <Card padding="lg" className="flex items-center gap-3 text-muted-fg">
              <AlertCircle className="w-5 h-5 text-primary shrink-0" />
              <p className="font-mono text-xs">
                {language === "pt"
                  ? "Não foi possível carregar a predição desta partida."
                  : "Could not load the prediction for this match."}
              </p>
            </Card>
          ) : prediction ? (
            <>
              {/* Post-match: Prediction vs Actual Result Analysis */}
              {prediction.post_match_analysis && (
                <Card
                  variant={prediction.post_match_analysis.prediction_correct ? "accent" : "default"}
                  padding="lg"
                  className="flex flex-col gap-5 border-border"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {prediction.post_match_analysis.prediction_correct ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-amber-400" />
                      )}
                      <h2 className="font-display text-xl font-black text-white uppercase tracking-wide">
                        {language === "pt"
                          ? "Predição Pré-Jogo × Resultado Real"
                          : "Pre-Match Prediction vs Actual Result"}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="neutral">
                        {language === "pt" ? "Dados anteriores à partida" : "Pre-match data only"}
                      </Badge>
                      <Badge
                        variant={
                          prediction.post_match_analysis.prediction_correct ? "accent" : "primary"
                        }
                      >
                        {prediction.post_match_analysis.prediction_correct
                          ? prediction.post_match_analysis.exact_score_correct
                            ? language === "pt"
                              ? "Acertou vencedor e placar"
                              : "Winner & exact score hit"
                            : language === "pt"
                            ? "Acertou vencedor"
                            : "Winner hit"
                          : language === "pt"
                          ? "Zebra / Predição errou"
                          : "Upset / Prediction missed"}
                      </Badge>
                    </div>
                  </div>

                  <p className="font-mono text-xs text-fg-dim">
                    {prediction.post_match_analysis.summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-surface-2 border border-border p-3.5 flex flex-col gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg">
                        {language === "pt" ? "Placar Previsto" : "Predicted Score"}
                      </span>
                      <span className="font-display text-2xl font-black text-white tabular-nums">
                        {prediction.predicted_score_a} - {prediction.predicted_score_b}
                      </span>
                    </div>
                    <div className="bg-surface-2 border border-border p-3.5 flex flex-col gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg">
                        {language === "pt" ? "Resultado Real" : "Actual Result"}
                      </span>
                      <span className="font-display text-2xl font-black text-white tabular-nums">
                        {prediction.post_match_analysis.actual_score_a} -{" "}
                        {prediction.post_match_analysis.actual_score_b}
                      </span>
                    </div>
                    <div className="bg-surface-2 border border-border p-3.5 flex flex-col gap-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg">
                        {language === "pt"
                          ? "Prob. Pré-Jogo do Vencedor"
                          : "Winner Pre-Match Prob."}
                      </span>
                      <span className="font-display text-2xl font-black text-primary tabular-nums">
                        {prediction.post_match_analysis.winner_predicted_prob}%
                      </span>
                    </div>
                  </div>

                  {prediction.post_match_analysis.key_factors.length > 0 && (
                    <div className="flex flex-col gap-2.5">
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-muted-fg">
                        {language === "pt"
                          ? "Fatores que explicam o resultado"
                          : "Key Factors Behind the Outcome"}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {prediction.post_match_analysis.key_factors.map((kf, idx) => (
                          <div
                            key={`${kf.category}-${idx}`}
                            className="bg-surface-2 border border-border p-3 flex flex-col gap-1"
                          >
                            <span className="font-mono text-xs font-bold text-white">
                              {kf.title}
                            </span>
                            <p className="font-mono text-[11px] text-muted-fg leading-relaxed">
                              {kf.detail}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {prediction.post_match_analysis.map_comparisons.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-muted-fg">
                        {language === "pt"
                          ? "Mapas Jogados vs Expectativa Pré-Jogo"
                          : "Played Maps vs Pre-Match Expectation"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                        {prediction.post_match_analysis.map_comparisons.map((mc) => (
                          <div
                            key={`${mc.map_order}-${mc.map_name}`}
                            className="bg-surface-2 border border-border px-3 py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="flex flex-col">
                              <span className="font-mono text-xs font-bold text-white">
                                {mc.map_name}
                              </span>
                              <span className="font-mono text-[10px] text-muted-fg">
                                WR pré: {mc.team_a_pre_wr}% vs {mc.team_b_pre_wr}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              {mc.was_upset && (
                                <Badge variant="primary">
                                  {language === "pt" ? "Virada" : "Upset"}
                                </Badge>
                              )}
                              <span className="font-mono text-xs font-bold text-white tabular-nums">
                                {mc.score_team_a}-{mc.score_team_b}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              )}

              {/* Win Probability & Projected Score */}
              <Card variant="accent" padding="lg" className="flex flex-col gap-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
                      {t.vct.predictBannerTitle}
                    </h2>
                  </div>
                  <Badge
                    variant={
                      prediction.confidence === "high"
                        ? "accent"
                        : prediction.confidence === "medium"
                        ? "primary"
                        : "neutral"
                    }
                  >
                    {prediction.confidence === "high"
                      ? t.vct.confidenceHigh
                      : prediction.confidence === "medium"
                      ? t.vct.confidenceMedium
                      : t.vct.confidenceLow}
                  </Badge>
                </div>

                {/* Probability Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between font-display text-lg font-black uppercase tabular-nums">
                    <span className="text-primary">
                      {teamAName} · {prediction.team_a_win_prob}%
                    </span>
                    <span className="font-mono text-xs text-muted-fg uppercase">
                      {t.vct.predictedScoreLabel}:{" "}
                      <strong className="text-white text-base">
                        {prediction.predicted_score_a} - {prediction.predicted_score_b}
                      </strong>
                    </span>
                    <span className="text-sky-400">
                      {prediction.team_b_win_prob}% · {teamBName}
                    </span>
                  </div>

                  <div className="h-4 w-full bg-card-alt border border-border overflow-hidden flex">
                    <div
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${prediction.team_a_win_prob}%` }}
                    />
                    <div
                      className="h-full bg-sky-500 transition-all duration-500"
                      style={{ width: `${prediction.team_b_win_prob}%` }}
                    />
                  </div>
                </div>

                {/* 4 Pillars Breakdown */}
                <div className="pt-3 border-t border-white/5 space-y-3">
                  <h3 className="font-display text-sm font-extrabold text-fg-dim uppercase tracking-wider">
                    {t.vct.predictionFactorsTitle}
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {prediction.factors.map((f) => (
                      <div key={f.key} className="bg-card-alt/70 border border-border p-3 space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-xs">
                          <span className="font-bold text-white">{f.label}</span>
                          <span className="text-muted-fg">{Math.round(f.weight * 100)}%</span>
                        </div>
                        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                          <span className="text-primary font-bold w-11">{f.team_a_score}%</span>
                          <div className="flex-1 h-2 bg-background overflow-hidden flex">
                            <div className="bg-primary" style={{ width: `${f.team_a_score}%` }} />
                            <div className="bg-sky-500" style={{ width: `${f.team_b_score}%` }} />
                          </div>
                          <span className="text-sky-400 font-bold w-11 text-right">
                            {f.team_b_score}%
                          </span>
                        </div>
                        <p className="font-mono text-[11px] text-muted-fg">{f.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              {/* Predicted Picks & Bans */}
              <section className="flex flex-col gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
                      {t.vct.predictedVetoTitle}
                    </h2>
                  </div>
                  <p className="font-body text-sm text-muted-fg mt-0.5">
                    {t.vct.predictedVetoSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-2.5">
                  {prediction.predicted_veto.map((step) => {
                    const isPlayable = step.action_type === "pick" || step.action_type === "decider";
                    return (
                      <div
                        key={step.order}
                        className={`clip-card p-3 border flex flex-col justify-between gap-2 ${
                          step.action_type === "ban"
                            ? "bg-red-500/5 border-red-500/25"
                            : step.action_type === "pick"
                            ? "bg-emerald-500/10 border-emerald-500/35"
                            : "bg-sky-500/10 border-sky-500/35"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between font-mono text-[10px] uppercase">
                            <span className="text-muted-fg">#{step.order}</span>
                            <span
                              className={`font-bold ${
                                step.action_type === "ban"
                                  ? "text-red-400"
                                  : step.action_type === "pick"
                                  ? "text-emerald-400"
                                  : "text-sky-400"
                              }`}
                            >
                              {step.action_type}
                            </span>
                          </div>
                          <div className="font-display text-xl font-black text-white uppercase mt-1">
                            {step.map_name}
                          </div>
                          <div className="font-mono text-[11px] font-bold text-fg-dim">
                            {step.team_tag || step.team_name || "Decider"}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-white/5 font-mono text-[10px] text-muted-fg">
                          {isPlayable ? (
                            <div className="flex items-center justify-between text-white font-bold tabular-nums">
                              <span className="text-primary">{step.team_a_win_rate}%</span>
                              <span>vs</span>
                              <span className="text-sky-400">{step.team_b_win_rate}%</span>
                            </div>
                          ) : (
                            <span>{step.reason}</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* Expected Rosters (5v5 without match stats) */}
              <section className="flex flex-col gap-3.5">
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" />
                  <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
                    {t.vct.expectedRostersTitle}
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {[
                    { name: teamAName, team: match.team_a, list: prediction.team_a_players, accent: "text-primary" },
                    { name: teamBName, team: match.team_b, list: prediction.team_b_players, accent: "text-sky-400" },
                  ].map((side) => (
                    <Card key={side.name} padding="md" className="flex flex-col gap-3">
                      <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
                        <Shield className={`w-4 h-4 ${side.accent}`} />
                        <span className="font-display text-lg font-black text-white uppercase">
                          {side.name}
                        </span>
                      </div>
                      <div className="flex flex-col gap-2">
                        {side.list.map((p) => (
                          <Link
                            key={p.player_id}
                            to={`/players/${p.vlr_id || p.player_id}`}
                            className="flex items-center justify-between gap-3 p-2 bg-card-alt/60 hover:bg-white/[0.04] border border-border no-underline transition-colors"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-9 h-9 clip-badge bg-card border border-border overflow-hidden flex-shrink-0">
                                <AssetImage
                                  src={getPlayerPhotoUrl(p.photo_url)}
                                  alt={p.ign}
                                  className="w-full h-full object-cover object-top"
                                  fallbackMode="icon"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-display text-base font-extrabold text-white uppercase truncate">
                                  {p.ign}
                                </div>
                                <div className="font-mono text-[10px] text-muted-fg truncate">
                                  {p.signature_agent || "Flex"} · {p.maps_sample}M
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-4 font-mono text-xs tabular-nums flex-shrink-0">
                              <div className="text-right">
                                <div className="text-[10px] text-muted-fg">R3.0</div>
                                <div className={`font-bold ${side.accent}`}>
                                  {formatRating(p.recent_rating)}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-[10px] text-muted-fg">ACS</div>
                                <div className="font-bold text-white">{Math.round(p.recent_acs)}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-[10px] text-muted-fg">K/D</div>
                                <div className="font-bold text-fg-dim">{p.recent_kd.toFixed(2)}</div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </section>

              {/* Head-to-Head History */}
              <section className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <Swords className="w-5 h-5 text-primary" />
                  <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
                    {t.vct.h2hTitle}
                  </h2>
                </div>
                {prediction.head_to_head.total_matches > 0 ? (
                  <Card padding="md" className="flex flex-col gap-3">
                    <div className="flex items-center justify-between font-display text-lg font-black uppercase">
                      <span className="text-primary">
                        {teamAName}: {prediction.head_to_head.team_a_wins}
                      </span>
                      <span className="font-mono text-xs text-muted-fg">
                        {prediction.head_to_head.total_matches} {t.hero.matches.toLowerCase()}
                      </span>
                      <span className="text-sky-400">
                        {teamBName}: {prediction.head_to_head.team_b_wins}
                      </span>
                    </div>
                    <div className="divide-y divide-border">
                      {prediction.head_to_head.recent_matches.map((hm) => (
                        <Link
                          key={hm.match_id}
                          to={`/matches/${hm.vlr_id || hm.match_id}`}
                          className="py-2.5 flex items-center justify-between font-mono text-xs no-underline hover:bg-white/[0.02] px-2"
                        >
                          <span className="text-muted-fg">
                            {hm.date ? formatDate(hm.date) : "—"} · {hm.tournament_name || "VCT"}
                          </span>
                          <span className="font-bold text-white tabular-nums">
                            {hm.team_a_score} - {hm.team_b_score}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </Card>
                ) : (
                  <Card padding="md">
                    <p className="font-mono text-xs text-muted-fg">{t.vct.h2hEmpty}</p>
                  </Card>
                )}
              </section>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
