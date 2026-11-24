import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Calendar,
  Swords,
  Trophy,
  Shield,
  Clock,
  Sparkles,
  Search,
} from "lucide-react";
import type { PlayerMatchCardData } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import {
  getMapImageUrl,
  getMapCdnFallbackSplash,
  getAgentCdnFallbackIcon,
  getTeamLogoUrl,
} from "@/lib/assets";
import { formatDate, formatRating } from "@/lib/formatters";

interface PlayerMatchesSectionProps {
  matches: PlayerMatchCardData[];
  playerIgn: string;
  isLoading?: boolean;
}

export default function PlayerMatchesSection({
  matches,
  playerIgn,
  isLoading = false,
}: PlayerMatchesSectionProps) {
  const { t } = useLanguage();

  const [activeFilter, setActiveFilter] = useState<"all" | "completed" | "upcoming">("all");
  const [expandedMatches, setExpandedMatches] = useState<Record<string, boolean>>({});

  const firstCompletedId = matches.find((m) => m.status === "completed")?.match_id;

  const isMatchExpanded = (matchId: string | number) => {
    const key = String(matchId);
    if (expandedMatches[key] !== undefined) {
      return expandedMatches[key];
    }
    return String(matchId) === String(firstCompletedId);
  };

  const toggleExpand = (matchId: string | number) => {
    const key = String(matchId);
    const currentlyExpanded = isMatchExpanded(matchId);
    setExpandedMatches((prev) => ({
      ...prev,
      [key]: !currentlyExpanded,
    }));
  };

  const upcomingMatches = matches.filter((m) => m.status === "upcoming");
  const completedMatches = matches.filter((m) => m.status === "completed");

  const displayedMatches =
    activeFilter === "upcoming"
      ? upcomingMatches
      : activeFilter === "completed"
      ? completedMatches
      : matches;

  return (
    <div className="flex flex-col gap-6">
      {/* Header with Filter Pills */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-red/40">
        <div className="flex items-center gap-2.5">
          <Swords className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide uppercase">
            {t.players.tabMatches}
          </h2>
          <span className="font-mono text-[11px] text-muted-fg px-2 py-0.5 rounded-xs bg-white/5 border border-white/10">
            {matches.length}
          </span>
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-1.5 p-1 rounded-sm bg-card-alt border border-white/10 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveFilter("all")}
            className={`font-display text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeFilter === "all"
                ? "bg-primary text-white shadow-xs"
                : "text-muted-fg hover:text-white"
            }`}
          >
            Todos ({matches.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("completed")}
            className={`font-display text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeFilter === "completed"
                ? "bg-primary text-white shadow-xs"
                : "text-muted-fg hover:text-white"
            }`}
          >
            {t.players.matchHistory} ({completedMatches.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveFilter("upcoming")}
            className={`font-display text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-xs transition-colors cursor-pointer ${
              activeFilter === "upcoming"
                ? "bg-primary text-white shadow-xs"
                : "text-muted-fg hover:text-white"
            }`}
          >
            {t.players.upcomingMatches} ({upcomingMatches.length})
          </button>
        </div>
      </div>

      {/* Loading state skeleton */}
      {isLoading && displayedMatches.length === 0 ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="clip-card bg-card/60 border border-white/5 p-5 animate-pulse flex flex-col gap-4"
            >
              <div className="h-4 bg-white/5 rounded-xs w-1/3" />
              <div className="h-12 bg-white/5 rounded-xs w-full" />
              <div className="h-4 bg-white/5 rounded-xs w-1/4" />
            </div>
          ))}
        </div>
      ) : displayedMatches.length > 0 ? (
        <div className="flex flex-col gap-4">
          {displayedMatches.map((match) => {
            const isUpcoming = match.status === "upcoming";
            const isExpanded = isMatchExpanded(match.match_id);
            const isWin = match.result === "win";

            const teamLogo = getTeamLogoUrl(match.team?.logo_url);
            const opponentLogo = getTeamLogoUrl(match.opponent.logo_url);

            const teamName = match.team?.name || "Meu Time";
            const teamTag = match.team?.tag || teamName.slice(0, 3).toUpperCase();

            const oppName = match.opponent.name;
            const oppTag = match.opponent.tag || oppName.slice(0, 3).toUpperCase();

            return (
              <div
                key={match.match_id}
                className="clip-card bg-card border border-border-red/50 hover:border-border-red transition-all duration-200 overflow-hidden shadow-sm"
              >
                {/* Match Summary Bar */}
                <div className="p-4 sm:p-5 flex flex-col gap-4">
                  {/* Top Bar: Tournament + Stage + Date */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Trophy className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="font-display text-[13px] sm:text-[14px] font-bold text-white tracking-wide truncate">
                        {match.tournament_name}
                      </span>
                      {match.stage_name && (
                        <>
                          <span className="text-white/20">•</span>
                          <span className="font-mono text-[11px] text-muted-fg truncate">
                            {match.stage_name}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-muted-fg">
                      <Calendar className="w-3 h-3 text-muted-fg" />
                      <span>{formatDate(match.date)}</span>
                    </div>
                  </div>

                  {/* Middle Bar: Head-to-Head Teams, Score and Outcome */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-3 border-y border-white/5">
                    {/* Head to Head Teams Presentation */}
                    <div className="flex items-center gap-3 sm:gap-5 flex-wrap sm:flex-nowrap">
                      {/* Player's Team */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-primary/40 flex items-center justify-center p-1.5 flex-shrink-0 shadow-inner">
                          {teamLogo ? (
                            <img
                              src={teamLogo}
                              alt={teamName}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <Shield className="w-5 h-5 text-primary" />
                          )}
                        </div>

                        <div className="flex flex-col min-w-0">
                          <span className="font-display text-lg sm:text-xl font-black text-white tracking-wide truncate">
                            {teamName}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[9px] text-primary uppercase font-bold tracking-wider px-1.5 py-0.2 rounded-xs bg-primary/10 border border-primary/20">
                              Time do Jogador
                            </span>
                            {teamTag && (
                              <span className="font-mono text-[9.5px] text-muted-fg">
                                {teamTag}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* VS Divider */}
                      <div className="flex flex-col items-center justify-center px-1">
                        <span className="font-mono text-[11px] text-muted-fg/60 font-black tracking-widest">
                          VS
                        </span>
                      </div>

                      {/* Opponent Team */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center p-1.5 flex-shrink-0">
                          {opponentLogo ? (
                            <img
                              src={opponentLogo}
                              alt={oppName}
                              className="w-full h-full object-contain"
                              onError={(e) => {
                                (e.currentTarget as HTMLElement).style.display = "none";
                              }}
                            />
                          ) : (
                            <Shield className="w-5 h-5 text-muted-fg" />
                          )}
                        </div>

                        <div className="flex flex-col min-w-0">
                          <span className="font-display text-lg sm:text-xl font-black text-white tracking-wide truncate">
                            {oppName}
                          </span>
                          <span className="font-mono text-[9.5px] text-muted-fg">
                            {oppTag}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Scoreboard & Series Stats */}
                    {!isUpcoming ? (
                      <div className="flex flex-wrap items-center gap-4 sm:gap-6 self-start lg:self-auto">
                        {/* Result Badge & Big Score */}
                        <div className="flex items-center gap-3">
                          <div
                            className={`clip-badge px-3 py-1 font-display text-[12px] font-black tracking-widest uppercase shadow-xs ${
                              isWin
                                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                                : "bg-rose-500/20 text-rose-400 border border-rose-500/40"
                            }`}
                          >
                            {isWin ? t.players.victory : t.players.defeat}
                          </div>

                          {match.score_team !== undefined && match.score_opponent !== undefined && (
                            <div className="font-display text-2xl sm:text-3xl font-black tracking-wider flex items-center gap-1.5">
                              <span className={isWin ? "text-emerald-400" : "text-white/80"}>
                                {match.score_team}
                              </span>
                              <span className="text-muted-fg/60 font-normal text-xl">-</span>
                              <span className={!isWin ? "text-rose-400" : "text-white/80"}>
                                {match.score_opponent}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Player's Performance in this Series */}
                        <div className="flex items-center gap-3 sm:gap-4 pl-4 border-l border-white/10">
                          <div className="flex flex-col items-center">
                            <span className="font-mono text-[9px] text-muted-fg uppercase font-bold">
                              {t.players.statRating}
                            </span>
                            <span className="font-display text-[17px] font-black text-amber-400 leading-tight">
                              {formatRating(match.avg_rating)}
                            </span>
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="font-mono text-[9px] text-muted-fg uppercase font-bold">
                              {t.players.statAcs}
                            </span>
                            <span className="font-display text-[17px] font-black text-white leading-tight">
                              {match.avg_acs || "—"}
                            </span>
                          </div>

                          <div className="flex flex-col items-center">
                            <span className="font-mono text-[9px] text-muted-fg uppercase font-bold">
                              {t.players.statKd}
                            </span>
                            <span className="font-display text-[17px] font-black text-emerald-400 leading-tight">
                              {match.avg_kd ? match.avg_kd.toFixed(2) : "—"}
                            </span>
                          </div>

                          <div className="hidden sm:flex flex-col items-center">
                            <span className="font-mono text-[9px] text-muted-fg uppercase font-bold">
                              {t.players.statAdr}
                            </span>
                            <span className="font-display text-[17px] font-black text-purple-400 leading-tight">
                              {match.avg_adr ? Math.round(match.avg_adr) : "—"}
                            </span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 px-3 py-1.5 rounded-xs bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Partida Agendada</span>
                      </div>
                    )}
                  </div>

                  {/* Bottom Bar: Accordion Toggle Button */}
                  {!isUpcoming && match.maps && match.maps.length > 0 && (
                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[11px] text-muted-fg font-medium">
                        {match.maps.length}{" "}
                        {match.maps.length === 1
                          ? "mapa disputado nesta série"
                          : "mapas disputados nesta série"}
                      </span>

                      <button
                        type="button"
                        onClick={() => toggleExpand(match.match_id)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xs bg-white/5 hover:bg-primary/20 border border-white/10 hover:border-primary/50 text-fg-dim hover:text-white font-display text-[11px] font-bold tracking-wider uppercase transition-all cursor-pointer shadow-xs"
                      >
                        <span>
                          {isExpanded
                            ? t.players.hideMapDetails
                            : `${t.players.inspectMapDetails} (${match.maps.length})`}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5 text-primary" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 text-primary" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* EXPANDABLE ACCORDION: Individual Map Performance */}
                {!isUpcoming && isExpanded && match.maps && match.maps.length > 0 && (
                  <div className="bg-[#090c10] border-t border-border-red/40 p-4 sm:p-5 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-primary" />
                        <span className="font-display text-[12px] font-extrabold uppercase tracking-widest text-fg-dim">
                          Detalhamento por Mapa & Agente · {playerIgn}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-muted-fg">
                        Série {match.score_team} - {match.score_opponent} ({match.maps.length}{" "}
                        {match.maps.length === 1 ? "mapa" : "mapas"})
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {match.maps.map((mapItem, idx) => {
                        const mapWin = mapItem.score_team > mapItem.score_opponent;
                        const mapImg = getMapImageUrl(mapItem.map_name);

                        return (
                          <div
                            key={idx}
                            className="clip-card relative bg-card-alt/90 border border-white/10 hover:border-white/20 p-3.5 sm:p-4 transition-colors"
                          >
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              {/* Map Thumbnail, Score and Agent */}
                              <div className="flex items-center gap-3.5">
                                {/* Map Thumbnail with Verified CDN Splash */}
                                <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xs overflow-hidden border border-white/10 flex-shrink-0 bg-black">
                                  <img
                                    src={mapImg}
                                    alt={mapItem.map_name}
                                    className="w-full h-full object-cover brightness-90 contrast-105"
                                    onError={(e) => {
                                      (e.currentTarget as HTMLImageElement).src =
                                        getMapCdnFallbackSplash(mapItem.map_name);
                                    }}
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                                  <span className="absolute bottom-1 left-1.5 font-display text-[11px] font-black text-white uppercase tracking-wider drop-shadow-md">
                                    {mapItem.map_name}
                                  </span>
                                </div>

                                {/* Map Score & Status */}
                                <div className="flex flex-col min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-[10px] text-primary font-bold uppercase tracking-wider px-2 py-0.5 rounded-xs bg-primary/10 border border-primary/20">
                                      MAPA {idx + 1}
                                    </span>
                                    <span className="font-display text-xl sm:text-2xl font-black text-white">
                                      <span className={mapWin ? "text-emerald-400" : "text-white"}>
                                        {mapItem.score_team}
                                      </span>
                                      {" - "}
                                      <span className={!mapWin ? "text-rose-400" : "text-white"}>
                                        {mapItem.score_opponent}
                                      </span>
                                    </span>
                                    <span
                                      className={`font-mono text-[9px] font-extrabold px-2 py-0.5 rounded-xs uppercase ${
                                        mapWin
                                          ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                                          : "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                      }`}
                                    >
                                      {mapWin ? "Vitória" : "Derrota"}
                                    </span>
                                  </div>

                                  {/* Agent Used Badge */}
                                  <div className="flex items-center gap-2 mt-1.5">
                                    <span className="font-mono text-[10px] text-muted-fg">
                                      {t.players.agentUsed}:
                                    </span>
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-xs bg-white/5 border border-white/10">
                                      {mapItem.agent.icon_url && (
                                        <img
                                          src={mapItem.agent.icon_url}
                                          alt={mapItem.agent.name}
                                          className="w-4 h-4 object-contain"
                                          onError={(e) => {
                                            (e.currentTarget as HTMLImageElement).src =
                                              getAgentCdnFallbackIcon(mapItem.agent.name);
                                          }}
                                        />
                                      )}
                                      <span className="font-display text-[12px] font-bold text-white tracking-wide uppercase">
                                        {mapItem.agent.name}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Per-map Detailed Numeric Metrics Table */}
                              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 lg:gap-3 py-2.5 px-3 rounded-xs bg-black/50 border border-white/5">
                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statKda}
                                  </span>
                                  <span className="font-display text-[15px] font-bold text-white">
                                    {mapItem.kills}/{mapItem.deaths}/{mapItem.assists}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statRating}
                                  </span>
                                  <span className="font-display text-[15px] font-black text-amber-400">
                                    {formatRating(mapItem.rating)}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statAcs}
                                  </span>
                                  <span className="font-display text-[15px] font-black text-white">
                                    {mapItem.acs}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statKd}
                                  </span>
                                  <span className="font-display text-[15px] font-black text-emerald-400">
                                    {mapItem.kd_ratio.toFixed(2)}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statAdr}
                                  </span>
                                  <span className="font-display text-[15px] font-black text-purple-400">
                                    {Math.round(mapItem.adr)}
                                  </span>
                                </div>

                                <div className="flex flex-col items-center">
                                  <span className="font-mono text-[8.5px] text-muted-fg uppercase font-bold">
                                    {t.players.statFk}
                                  </span>
                                  <span className="font-display text-[15px] font-bold text-sky-400">
                                    {mapItem.first_kills}
                                    {mapItem.fk_diff !== undefined && (
                                      <span className="text-[10px] text-muted-fg font-mono ml-1">
                                        ({mapItem.fk_diff >= 0 ? `+${mapItem.fk_diff}` : mapItem.fk_diff})
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="clip-card bg-card border border-border p-10 flex flex-col items-center justify-center text-center gap-2">
          <Search className="w-8 h-8 text-muted-fg" />
          <h3 className="font-display text-lg font-bold text-white uppercase">
            {activeFilter === "upcoming"
              ? t.players.noUpcomingMatches
              : t.players.noMatchesHistory}
          </h3>
        </div>
      )}
    </div>
  );
}
