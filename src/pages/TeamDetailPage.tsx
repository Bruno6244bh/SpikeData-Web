import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Ban,
  Calendar,
  CheckCircle2,
  Layers,
  Shield,
  Swords,
  Trophy,
  Users,
} from "lucide-react";
import { useTeamDetail } from "@/api/hooks/useTeams";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackIcon, getAgentIconUrl, getPlayerPhotoUrl, getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t, formatDate } = useLanguage();
  const [matchTab, setMatchTab] = useState<"all" | "upcoming" | "completed">("all");

  const {
    team,
    isLoading,
    roster,
    vetoes,
    isVetoesLoading,
    compositions,
    matches,
  } = useTeamDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 py-6 pb-12 fade-in">
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-80 w-full" />
      </div>
    );
  }

  if (!team) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-primary" />
        <h2 className="font-display text-3xl font-black text-white uppercase">
          {t.common.notFoundTitle}
        </h2>
        <Link
          to="/teams"
          className="clip-btn bg-[var(--color-primary-btn)] text-white font-display text-xs font-bold px-5 py-2 uppercase tracking-wider no-underline"
        >
          {t.players.backToList}
        </Link>
      </div>
    );
  }

  const upcomingMatches = matches.filter((m) => m.status !== "completed");
  const completedMatches = matches.filter((m) => m.status === "completed");
  const visibleMatches =
    matchTab === "upcoming"
      ? upcomingMatches
      : matchTab === "completed"
      ? completedMatches
      : matches;

  return (
    <div className="flex flex-col gap-8 pb-16 fade-in">
      {/* Back link */}
      <div>
        <Link
          to="/teams"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-fg hover:text-white uppercase tracking-wider no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-primary" />
          <span>{t.nav.teams}</span>
        </Link>
      </div>

      {/* Team Hero Header */}
      <Card variant="accent" padding="lg" className="relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 clip-card bg-card-alt border border-border-red p-3 flex items-center justify-center flex-shrink-0">
              <AssetImage
                src={team.logo_url ? getTeamLogoUrl(team.logo_url) : null}
                alt={team.name}
                fallbackLabel={team.tag || team.name.slice(0, 3)}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                {team.tag && <Badge variant="primary">{team.tag}</Badge>}
                {team.region && <Badge variant="neutral">{team.region}</Badge>}
                {team.country && (
                  <span className="font-mono text-xs text-muted-fg uppercase">
                    {team.country}
                  </span>
                )}
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-black text-white uppercase tracking-wide leading-none">
                {team.name}
              </h1>
              {vetoes && (
                <p className="font-mono text-xs text-muted-fg">
                  {vetoes.total_series_analyzed} {t.vct.seriesAnalyzed} · {vetoes.total_maps_played}{" "}
                  {t.players.mapsPlural}
                </p>
              )}
            </div>
          </div>

          {/* Trophies Highlight */}
          {team.trophies && team.trophies.length > 0 && (
            <div className="flex flex-wrap gap-2 max-w-md md:justify-end">
              {team.trophies.slice(0, 4).map((trophy) => (
                <div
                  key={trophy.id}
                  className="clip-badge bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 flex items-center gap-2"
                >
                  <Trophy className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <div className="font-mono text-[11px] leading-tight">
                    <div className="text-white font-bold truncate max-w-[180px]">
                      {trophy.tournament_name}
                    </div>
                    <div className="text-amber-300/80 text-[10px]">
                      {trophy.year || "VCT"} · 1º
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Active Roster */}
      <section className="flex flex-col gap-3.5">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
            {t.vct.rosterTitle}
          </h2>
        </div>

        {roster?.players?.length ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {roster.players.map((rp) => (
              <Link
                key={rp.player_id}
                to={`/players/${rp.player.vlr_id || rp.player.id}`}
                className="clip-card bg-card border border-border hover:border-border-red p-3.5 flex items-center gap-3 no-underline group transition-colors"
              >
                <div className="w-11 h-11 clip-badge bg-card-alt border border-border overflow-hidden flex-shrink-0">
                  <AssetImage
                    src={getPlayerPhotoUrl(rp.player.photo_url)}
                    alt={rp.player.ign}
                    className="w-full h-full object-cover object-top"
                    fallbackMode="icon"
                    fallbackClassName="w-full h-full text-muted-fg"
                  />
                </div>
                <div className="min-w-0">
                  <div className="font-display text-lg font-extrabold text-white uppercase truncate group-hover:text-primary transition-colors">
                    {rp.player.ign}
                  </div>
                  <div className="font-mono text-[11px] text-muted-fg truncate">
                    {rp.player.country || rp.role || "Starter"}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <Card padding="md">
            <p className="font-mono text-xs text-muted-fg">{t.vct.noRoster}</p>
          </Card>
        )}
      </section>

      {/* RAIO-X DE PICKS & VETOS */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Ban className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
              {t.vct.vetoXrayTitle}
            </h2>
          </div>
          <p className="font-body text-sm text-muted-fg">{t.vct.vetoXraySubtitle}</p>
        </div>

        {isVetoesLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : vetoes ? (
          <>
            {/* 4 Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <Card padding="md" className="border-red-500/30">
                <div className="font-mono text-[11px] text-red-400 uppercase font-bold flex items-center gap-1.5">
                  <Ban className="w-3.5 h-3.5" />
                  {t.vct.permabanLabel}
                </div>
                <div className="font-display text-2xl font-black text-white uppercase mt-1.5">
                  {vetoes.permaban_map?.map_name || "—"}
                </div>
                <div className="font-mono text-xs text-muted-fg mt-1">
                  {vetoes.permaban_map
                    ? `${vetoes.permaban_map.ban_rate}% Ban (${vetoes.permaban_map.first_ban_count}x 1st ban)`
                    : "—"}
                </div>
              </Card>

              <Card padding="md" className="border-emerald-500/30">
                <div className="font-mono text-[11px] text-emerald-400 uppercase font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {t.vct.favoritePickLabel}
                </div>
                <div className="font-display text-2xl font-black text-white uppercase mt-1.5">
                  {vetoes.favorite_pick_map?.map_name || "—"}
                </div>
                <div className="font-mono text-xs text-muted-fg mt-1">
                  {vetoes.favorite_pick_map
                    ? `${vetoes.favorite_pick_map.pick_rate}% Pick · ${vetoes.favorite_pick_map.win_rate}% WR`
                    : "—"}
                </div>
              </Card>

              <Card padding="md">
                <div className="font-mono text-[11px] text-primary uppercase font-bold">
                  {t.vct.ownPickWrLabel}
                </div>
                <div className="font-display text-2xl font-black text-white mt-1.5 tabular-nums">
                  {vetoes.overall_own_pick.win_rate}%
                </div>
                <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
                  {vetoes.overall_own_pick.wins}W -{" "}
                  {vetoes.overall_own_pick.played - vetoes.overall_own_pick.wins}L (
                  {vetoes.overall_own_pick.played})
                </div>
              </Card>

              <Card padding="md">
                <div className="font-mono text-[11px] text-sky-400 uppercase font-bold">
                  {t.vct.oppPickWrLabel}
                </div>
                <div className="font-display text-2xl font-black text-white mt-1.5 tabular-nums">
                  {vetoes.overall_opponent_pick.win_rate}% / {vetoes.overall_decider.win_rate}%
                </div>
                <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
                  Pick Adv. ({vetoes.overall_opponent_pick.played}) · Decider (
                  {vetoes.overall_decider.played})
                </div>
              </Card>
            </div>

            {/* Map-by-Map Veto Matrix */}
            {vetoes.maps.length > 0 && (
              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-border bg-card-alt/85 font-mono text-[11px] text-muted-fg uppercase tracking-wider">
                        <th className="py-3 px-4">{t.vct.mapColumn}</th>
                        <th className="py-3 px-3 text-right">{t.vct.banRateCol}</th>
                        <th className="py-3 px-3 text-right">{t.vct.pickRateCol}</th>
                        <th className="py-3 px-3 text-right">{t.vct.overallWrCol}</th>
                        <th className="py-3 px-3 text-right">{t.vct.ownPickCol}</th>
                        <th className="py-3 px-3 text-right">{t.vct.oppPickCol}</th>
                        <th className="py-3 px-3 text-right">{t.vct.deciderCol}</th>
                        <th className="py-3 px-4 text-right hidden md:table-cell">
                          {t.vct.atkDefCol}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                      {vetoes.maps.map((mp) => (
                        <tr key={mp.map_id} className="even:bg-white/[0.015] hover:bg-white/[0.03]">
                          <td className="py-3 px-4 font-display text-sm font-extrabold text-white uppercase">
                            {mp.map_name}
                            <span className="ml-2 font-mono text-[11px] font-normal text-muted-fg">
                              ({mp.maps_played}J)
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-red-400 font-bold">
                            {mp.ban_rate}%{" "}
                            <span className="text-muted-fg font-normal">({mp.times_banned})</span>
                          </td>
                          <td className="py-3 px-3 text-right text-emerald-400 font-bold">
                            {mp.pick_rate}%{" "}
                            <span className="text-muted-fg font-normal">({mp.times_picked})</span>
                          </td>
                          <td className="py-3 px-3 text-right font-bold text-white">
                            {mp.maps_played > 0 ? `${mp.win_rate}%` : "—"}{" "}
                            <span className="text-muted-fg font-normal">
                              ({mp.wins}-{mp.losses})
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right text-primary font-bold">
                            {mp.own_pick.played > 0
                              ? `${mp.own_pick.win_rate}% (${mp.own_pick.wins}/${mp.own_pick.played})`
                              : "—"}
                          </td>
                          <td className="py-3 px-3 text-right text-fg-dim">
                            {mp.opponent_pick.played > 0
                              ? `${mp.opponent_pick.win_rate}% (${mp.opponent_pick.wins}/${mp.opponent_pick.played})`
                              : "—"}
                          </td>
                          <td className="py-3 px-3 text-right text-sky-400">
                            {mp.decider.played > 0
                              ? `${mp.decider.win_rate}% (${mp.decider.wins}/${mp.decider.played})`
                              : "—"}
                          </td>
                          <td className="py-3 px-4 text-right text-muted-fg hidden md:table-cell">
                            {mp.atk_rounds_total > 0 || mp.def_rounds_total > 0
                              ? `${mp.atk_win_rate}% / ${mp.def_win_rate}%`
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Recent Series Veto Sequence */}
            {vetoes.recent_series_vetoes.length > 0 && (
              <div className="flex flex-col gap-3">
                <h3 className="font-display text-lg font-extrabold text-white uppercase tracking-wide">
                  {t.vct.recentVetoesTitle}
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                  {vetoes.recent_series_vetoes.map((series) => (
                    <Link
                      key={series.match_id}
                      to={`/matches/${series.match_vlr_id || series.match_id}`}
                      className="clip-card bg-card border border-border hover:border-border-red p-3.5 flex flex-col gap-2.5 no-underline transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-muted-fg truncate">
                          {series.tournament_name || "VCT"} · vs{" "}
                          <strong className="text-white">
                            {series.opponent_tag || series.opponent_name || "TBD"}
                          </strong>
                        </span>
                        <span
                          className={`font-bold ${
                            series.won ? "text-emerald-400" : "text-red-400"
                          }`}
                        >
                          {series.score_for} - {series.score_against}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {series.steps.map((step) => (
                          <span
                            key={step.order}
                            className={`px-2 py-0.5 border font-mono text-[11px] ${
                              step.action_type === "ban"
                                ? "bg-red-500/10 border-red-500/30 text-red-300"
                                : step.action_type === "pick"
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                                : "bg-sky-500/10 border-sky-500/30 text-sky-300"
                            }`}
                          >
                            {step.team_tag ? `${step.team_tag} ` : ""}
                            {step.action_type.toUpperCase()} {step.map_name}
                          </span>
                        ))}
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : null}
      </section>

      {/* Most Played Compositions */}
      {compositions && compositions.items.length > 0 && (
        <section className="flex flex-col gap-3.5">
          <div>
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
                {t.vct.teamCompsTitle}
              </h2>
            </div>
            <p className="font-body text-sm text-muted-fg mt-0.5">{t.vct.teamCompsSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {compositions.items.slice(0, 6).map((comp) => (
              <Link
                key={comp.id}
                to={`/comps?search=${encodeURIComponent(team.name)}`}
                className="clip-card bg-card border border-border hover:border-border-red p-4 flex flex-col gap-3 no-underline transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center -space-x-1.5">
                    {comp.agents.map((ag) => (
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
                        className="w-8 h-8 rounded-full bg-card-alt border border-border object-cover"
                      />
                    ))}
                  </div>
                  <Badge variant="neutral" size="sm">
                    {comp.best_map || comp.archetype}
                  </Badge>
                </div>

                <div className="flex items-center justify-between font-mono text-xs tabular-nums pt-2 border-t border-white/5">
                  <span className="text-muted-fg">
                    {comp.matches_played} {t.players.mapsPlural} ({comp.pick_rate}%)
                  </span>
                  <span className="font-bold text-emerald-400">{comp.win_rate}% WR</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Team Matches */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
              {t.vct.teamMatchesTitle}
            </h2>
          </div>

          <div className="flex items-center gap-1 bg-card-alt border border-border p-1 self-start">
            {(
              [
                { id: "all", label: `${t.players.allFilter} (${matches.length})` },
                { id: "upcoming", label: `${t.schedule.scheduled} (${upcomingMatches.length})` },
                { id: "completed", label: `${t.schedule.completed} (${completedMatches.length})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMatchTab(tab.id)}
                className={`px-3 py-1 font-display text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  matchTab === tab.id
                    ? "bg-[var(--color-primary-btn)] text-white"
                    : "text-fg-dim hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleMatches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleMatches.map((m) => {
              const isComp = m.status === "completed";
              const isA = m.team_a?.id === team.id;
              const opp = isA ? m.team_b : m.team_a;
              const scoreFor = isA ? m.score_team_a : m.score_team_b;
              const scoreAgainst = isA ? m.score_team_b : m.score_team_a;
              const won = m.winner_team_id === team.id || (isComp && scoreFor > scoreAgainst);

              return (
                <Link
                  key={m.id}
                  to={`/matches/${m.vlr_id || m.id}`}
                  className="clip-card bg-card border border-border hover:border-border-red p-4 flex items-center justify-between gap-3 no-underline group transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 clip-badge bg-card-alt border border-border p-1.5 flex items-center justify-center flex-shrink-0">
                      {opp?.logo_url ? (
                        <AssetImage
                          src={getTeamLogoUrl(opp.logo_url)}
                          alt={opp.name}
                          fallbackLabel={opp.tag || "TBD"}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <Shield className="w-4 h-4 text-muted-fg" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] text-muted-fg truncate flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        <span>
                          {m.scheduled_at ? formatDate(m.scheduled_at) : "—"} ·{" "}
                          {m.tournament?.name || m.tournament_name || "VCT"}
                        </span>
                      </div>
                      <div className="font-display text-lg font-extrabold text-white uppercase truncate group-hover:text-primary transition-colors">
                        vs {opp?.name || "TBD"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    {isComp ? (
                      <span
                        className={`font-display text-xl font-black tabular-nums ${
                          won ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {scoreFor} - {scoreAgainst}
                      </span>
                    ) : (
                      <Badge variant="primary" size="sm">
                        {t.vct.openPredictBtn}
                      </Badge>
                    )}
                    <ArrowRight className="w-4 h-4 text-muted-fg group-hover:text-primary" />
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <Card padding="md">
            <p className="font-mono text-xs text-muted-fg">{t.vct.noDataYet}</p>
          </Card>
        )}
      </section>
    </div>
  );
}
