import { useState } from "react";
import { CalendarDays, Swords, Trophy, ArrowRight } from "lucide-react";
import { useSchedule } from "@/api/hooks/useSchedule";
import LiveDot from "@/components/ui/LiveDot";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import SpikeLoader from "@/components/ui/SpikeLoader";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import type { MatchResponse } from "@/api/types";

interface ScheduleStripProps {
  days?: number;
  tournamentId?: number;
}

type ScheduleTab = "today" | "tomorrow" | "completed";

function isMatchCompleted(m: MatchResponse): boolean {
  return m.status === "completed" || (m.winner_team_id != null && m.status !== "ongoing");
}

function isToday(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isTomorrow(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return (
    d.getFullYear() === tomorrow.getFullYear() &&
    d.getMonth() === tomorrow.getMonth() &&
    d.getDate() === tomorrow.getDate()
  );
}

function formatMatchTime(dateStr: string | null | undefined, language: string): string {
  if (!dateStr) return "--:--";
  const date = new Date(dateStr);
  return date.toLocaleTimeString(language === "pt" ? "pt-BR" : "en-US", { hour: "2-digit", minute: "2-digit" });
}

function formatShortDate(dateStr: string | null | undefined, language: string): string {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString(language === "pt" ? "pt-BR" : "en-US", { day: "2-digit", month: "2-digit" });
}

export default function ScheduleStrip({ days = 30, tournamentId }: ScheduleStripProps) {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<ScheduleTab>("today");
  const [selectedMatch, setSelectedMatch] = useState<MatchResponse | null>(null);
  const [showAllModal, setShowAllModal] = useState(false);

  const { data: schedule = [], isLoading } = useSchedule({
    days,
    tournament_id: tournamentId,
  });

  const ongoingMatches = schedule.filter((m) => {
    if (m.status !== "ongoing") return false;
    if (isToday(m.scheduled_at)) return true;
    if (m.scheduled_at) {
      const diffHours = (Date.now() - new Date(m.scheduled_at).getTime()) / (1000 * 60 * 60);
      return diffHours >= 0 && diffHours <= 6;
    }
    return false;
  });
  const liveCount = ongoingMatches.length;

  // Filtragem e ordenação por aba (completa e top-5 do carrossel)
  let tabMatches: MatchResponse[] = [];

  if (activeTab === "today") {
    const todayMatches = schedule.filter((m) => {
      if (isMatchCompleted(m)) return false;
      if (isToday(m.scheduled_at)) return true;
      if (m.status === "ongoing" && m.scheduled_at) {
        const diffHours = (Date.now() - new Date(m.scheduled_at).getTime()) / (1000 * 60 * 60);
        return diffHours >= 0 && diffHours <= 6;
      }
      return false;
    });

    tabMatches = todayMatches.sort((a, b) => {
      if (a.status === "ongoing" && b.status !== "ongoing") return -1;
      if (a.status !== "ongoing" && b.status === "ongoing") return 1;
      if (!a.scheduled_at) return 1;
      if (!b.scheduled_at) return -1;
      return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
    });
  } else if (activeTab === "tomorrow") {
    const tomorrowMatches = schedule.filter(
      (m) => !isMatchCompleted(m) && isTomorrow(m.scheduled_at)
    );

    tabMatches = tomorrowMatches.sort((a, b) => {
      if (!a.scheduled_at) return 1;
      if (!b.scheduled_at) return -1;
      return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
    });
  } else if (activeTab === "completed") {
    const completedMatches = schedule.filter((m) => isMatchCompleted(m));

    tabMatches = completedMatches.sort((a, b) => {
      const timeA = new Date(a.completed_at || a.scheduled_at || 0).getTime();
      const timeB = new Date(b.completed_at || b.scheduled_at || 0).getTime();
      return timeB - timeA;
    });
  }

  const displayedMatches = tabMatches.slice(0, 3);
  const fullModalMatches = tabMatches.length > 0 ? tabMatches : schedule.slice(0, 20);

  const handleMatchClick = (match: MatchResponse) => {
    setSelectedMatch(match);
  };

  return (
    <div className="border-b border-border-red bg-[#0f1014]">
      <div className="max-w-[1480px] mx-auto px-3 sm:px-6">
        {/* Header row com abas e link Ver Todas as Partidas */}
        <div className="flex items-center justify-between gap-1.5 border-b border-white/4">
          <div className="flex items-center min-w-0 flex-1 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1.5 sm:gap-2 pr-2 sm:pr-5 border-r border-border-red flex-shrink-0 h-9">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0">
                <circle cx="6" cy="6" r="5" stroke="rgba(255,70,85,0.5)" strokeWidth="1" />
                <line x1="6" y1="2" x2="6" y2="6" stroke="#ff4655" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="6" y1="6" x2="9" y2="8" stroke="#ff4655" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="hidden sm:inline font-display text-xs font-bold tracking-[0.1em] uppercase text-muted-fg whitespace-nowrap">
                {t.schedule.title}
              </span>
              {liveCount > 0 && (
                <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-xs">
                  <LiveDot size={5} />
                  <span className="font-mono text-[11px] sm:text-xs text-primary font-bold tabular-nums">{liveCount}</span>
                </div>
              )}
            </div>

            {/* 3 Tabs: Today, Tomorrow, Completed */}
            <div className="flex gap-0 pl-0.5 sm:pl-1 flex-nowrap">
              {[
                { id: "today" as const, label: t.schedule.tabToday },
                { id: "tomorrow" as const, label: t.schedule.tabTomorrow },
                { id: "completed" as const, label: t.schedule.tabCompleted },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`font-display text-[11px] sm:text-xs font-semibold tracking-[0.06em] sm:tracking-[0.08em] px-2.5 sm:px-4 h-9 cursor-pointer border-none bg-transparent uppercase whitespace-nowrap transition-colors duration-150 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? "text-primary font-bold border-b-2 border-primary"
                        : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Botão Ver Todas as Partidas abre modal de agenda completa */}
          <button
            type="button"
            onClick={() => setShowAllModal(true)}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 h-9 flex-shrink-0 font-display text-[11px] sm:text-xs font-bold tracking-[0.08em] sm:tracking-[0.1em] uppercase text-muted-fg hover:text-white transition-colors group bg-transparent border-none cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span className="hidden sm:inline">{t.schedule.viewAll}</span>
            <span className="sm:hidden">{language === "pt" ? "Todas" : "All"}</span>
            <ArrowRight className="w-3.5 h-3.5 text-primary transform group-hover:translate-x-0.5 transition-transform duration-150" />
          </button>
        </div>

        {/* Match cards list */}
        <div className="flex items-stretch overflow-x-auto min-h-[64px] scrollbar-none divide-x divide-white/5 snap-x snap-mandatory lg:snap-none">
          {isLoading && (
            <div className="flex items-center justify-center w-full py-2">
              <SpikeLoader size="sm" className="py-1" />
            </div>
          )}

          {!isLoading && displayedMatches.length === 0 && (
            <div className="flex-1 py-3 px-4 font-mono text-xs text-muted-fg flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-white/20"></span>
              <span>
                {activeTab === "today"
                  ? t.schedule.emptyToday
                  : activeTab === "tomorrow"
                  ? t.schedule.emptyTomorrow
                  : t.schedule.emptyCompleted}
              </span>
            </div>
          )}

          {!isLoading &&
            displayedMatches.map((match) => {
              const isLive = match.status === "ongoing";
              const isCompleted = isMatchCompleted(match);
              const time = formatMatchTime(match.scheduled_at, language);
              const dateStr = formatShortDate(match.scheduled_at || match.completed_at, language);
              const teamAName = match.team_a?.name || match.team_a?.tag || "TBD";
              const teamBName = match.team_b?.name || match.team_b?.tag || "TBD";
              const tournamentLabel = match.tournament?.name || match.tournament_name || "VCT";
              const tournamentLogoUrl = match.tournament?.logo_url
                ? getTeamLogoUrl(match.tournament.logo_url)
                : "";
              const stageLabel = match.stage?.name || match.stage_name;

              const isTeamAWinner = match.winner_team_id === match.team_a?.id && match.team_a?.id != null;
              const isTeamBWinner = match.winner_team_id === match.team_b?.id && match.team_b?.id != null;

              return (
                <button
                  key={match.id}
                  type="button"
                  onClick={() => handleMatchClick(match)}
                  title={`${teamAName} vs ${teamBName} - ${tournamentLabel}${stageLabel ? ` (${stageLabel})` : ""}`}
                  className={`flex flex-col justify-center gap-1 px-3.5 sm:px-4 py-2.5 flex-shrink-0 snap-start w-[82vw] max-w-[300px] sm:w-[290px] lg:flex-1 lg:min-w-[300px] lg:w-auto lg:max-w-[calc(100%/3)] text-left cursor-pointer transition-colors duration-150 group select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isLive
                      ? "bg-primary/10 border-b-2 border-b-primary hover:bg-primary/15"
                      : "hover:bg-white/5"
                  }`}
                >
                  {/* Card top row */}
                  <div className="flex items-center justify-between gap-1.5 w-full">
                    {isLive ? (
                      <div className="flex items-center gap-1">
                        <LiveDot size={5} />
                        <span className="font-mono text-xs text-primary tracking-[0.06em] font-bold">
                          {t.schedule.live}
                        </span>
                      </div>
                    ) : isCompleted ? (
                      <span className="font-mono text-xs text-accent uppercase tracking-wider font-semibold">
                        {t.schedule.completed}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-muted-fg font-medium">
                        {activeTab === "today" ? time : `${dateStr} · ${time}`}
                      </span>
                    )}

                    <div className="flex items-center justify-end gap-1.5 min-w-0 flex-1" title={tournamentLabel}>
                      {tournamentLogoUrl && (
                        <img
                          src={tournamentLogoUrl}
                          alt={match.tournament?.region || tournamentLabel}
                          className="w-3.5 h-3.5 object-contain flex-shrink-0 opacity-85 group-hover:opacity-100 transition-opacity"
                          loading="lazy"
                        />
                      )}
                      <span className="font-mono text-xs text-muted-fg truncate">
                        {tournamentLabel}
                      </span>
                    </div>
                  </div>

                  {/* Teams and score */}
                  <div className="flex items-center justify-between gap-2 my-0.5 w-full">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span
                        className={`font-display text-[14px] font-bold truncate ${
                          isLive
                            ? "text-white group-hover:text-primary transition-colors"
                            : isTeamAWinner
                            ? "text-white"
                            : isCompleted
                            ? "text-fg-dim"
                            : "text-fg group-hover:text-white transition-colors"
                        }`}
                      >
                        {teamAName}
                      </span>
                    </div>

                    {isCompleted || isLive ? (
                      <div
                        className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded flex-shrink-0 tabular-nums ${
                          isLive
                            ? "bg-primary/15 border border-primary/30 text-white"
                            : "bg-white/8 text-primary"
                        }`}
                      >
                        <span className={isLive || isTeamAWinner ? "text-white" : "text-muted-fg"}>
                          {match.score_team_a}
                        </span>
                        <span className="mx-1 text-muted-fg">-</span>
                        <span className={isLive || isTeamBWinner ? "text-white" : "text-muted-fg"}>
                          {match.score_team_b}
                        </span>
                      </div>
                    ) : (
                      <span className="font-mono text-xs text-muted-fg font-semibold flex-shrink-0 px-1">
                        VS
                      </span>
                    )}

                    <div className="flex items-center justify-end gap-1.5 min-w-0 flex-1 text-right">
                      <span
                        className={`font-display text-[14px] font-bold truncate ${
                          isLive
                            ? "text-white group-hover:text-primary transition-colors"
                            : isTeamBWinner
                            ? "text-white"
                            : isCompleted
                            ? "text-fg-dim"
                            : "text-fg group-hover:text-white transition-colors"
                        }`}
                      >
                        {teamBName}
                      </span>
                    </div>
                  </div>

                  {/* Card bottom info */}
                  <div className="flex items-center justify-between text-xs font-mono w-full">
                    <span className="text-primary font-semibold tracking-wider">
                      BO{match.best_of || 3}
                    </span>
                    <span className="text-muted-fg group-hover:text-primary transition-colors">
                      {t.schedule.viewDetails}
                    </span>
                  </div>
                </button>
              );
            })}
        </div>
      </div>

      {/* Match Detail Modal */}
      <Modal
        isOpen={Boolean(selectedMatch)}
        onClose={() => setSelectedMatch(null)}
        size="md"
        showCloseButton
        closeLabel={t.common.close}
        ariaLabel={t.schedule.modalTitle}
      >
        {selectedMatch && (() => {
          const isLive = selectedMatch.status === "ongoing";
          const isCompleted = isMatchCompleted(selectedMatch);
          const teamAName = selectedMatch.team_a?.name || selectedMatch.team_a?.tag || "TBD";
          const teamBName = selectedMatch.team_b?.name || selectedMatch.team_b?.tag || "TBD";
          const teamATag = selectedMatch.team_a?.tag || teamAName;
          const teamBTag = selectedMatch.team_b?.tag || teamBName;
          const tournamentLabel = selectedMatch.tournament?.name || selectedMatch.tournament_name || "VCT";
          const stageLabel = selectedMatch.stage?.name || selectedMatch.stage_name || "—";
          const dateVal = selectedMatch.scheduled_at || selectedMatch.completed_at;
          const winnerName =
            selectedMatch.winner_team_id === selectedMatch.team_a?.id
              ? teamAName
              : selectedMatch.winner_team_id === selectedMatch.team_b?.id
              ? teamBName
              : null;

          return (
            <div className="p-4 sm:p-6 pr-11 sm:pr-12 space-y-4 sm:space-y-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isLive ? "primary" : isCompleted ? "accent" : "neutral"} size="sm">
                  {isLive ? t.schedule.live : isCompleted ? t.schedule.completed : t.schedule.scheduled}
                </Badge>
                <Badge variant="neutral" size="sm">
                  BO{selectedMatch.best_of || 3}
                </Badge>
              </div>

              <div className="clip-card bg-card-alt border border-border p-3 sm:p-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3">
                <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                  <AssetImage
                    src={selectedMatch.team_a?.logo_url ? getTeamLogoUrl(selectedMatch.team_a.logo_url) : null}
                    alt={teamATag}
                    fallbackLabel={teamATag.slice(0, 3)}
                    className="w-8 h-8 sm:w-10 sm:h-10 object-contain flex-shrink-0"
                    fallbackClassName="clip-badge text-xs"
                  />
                  <div className="min-w-0">
                    <div className="font-display text-base sm:text-lg font-black text-white uppercase truncate">
                      {teamATag}
                    </div>
                    <div className="font-mono text-[11px] sm:text-xs text-muted-fg truncate">{teamAName}</div>
                  </div>
                </div>

                <div className="text-center px-1 sm:px-2 tabular-nums">
                  {isCompleted || isLive ? (
                    <div className="font-display text-xl sm:text-3xl font-black text-white whitespace-nowrap">
                      {selectedMatch.score_team_a} <span className="text-muted-fg">:</span> {selectedMatch.score_team_b}
                    </div>
                  ) : (
                    <span className="font-display text-sm sm:text-base font-extrabold text-muted-fg uppercase">
                      VS
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 sm:gap-2.5 min-w-0 text-right">
                  <div className="min-w-0">
                    <div className="font-display text-base sm:text-lg font-black text-white uppercase truncate">
                      {teamBTag}
                    </div>
                    <div className="font-mono text-[11px] sm:text-xs text-muted-fg truncate">{teamBName}</div>
                  </div>
                  <AssetImage
                    src={selectedMatch.team_b?.logo_url ? getTeamLogoUrl(selectedMatch.team_b.logo_url) : null}
                    alt={teamBTag}
                    fallbackLabel={teamBTag.slice(0, 3)}
                    className="w-8 h-8 sm:w-10 sm:h-10 object-contain flex-shrink-0"
                    fallbackClassName="clip-badge text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                <div className="bg-background/70 border border-border p-3 clip-badge">
                  <div className="text-muted-fg uppercase flex items-center gap-1.5 mb-1">
                    <Trophy className="w-3.5 h-3.5 text-primary" />
                    {t.schedule.tournamentLabel}
                  </div>
                  <div className="text-white font-bold">{tournamentLabel}</div>
                </div>

                <div className="bg-background/70 border border-border p-3 clip-badge">
                  <div className="text-muted-fg uppercase flex items-center gap-1.5 mb-1">
                    <Swords className="w-3.5 h-3.5 text-accent" />
                    {t.schedule.stageLabel}
                  </div>
                  <div className="text-white font-bold">{stageLabel}</div>
                </div>

                <div className="bg-background/70 border border-border p-3 clip-badge">
                  <div className="text-muted-fg uppercase flex items-center gap-1.5 mb-1">
                    <CalendarDays className="w-3.5 h-3.5 text-sky-400" />
                    {t.schedule.dateLabel}
                  </div>
                  <div className="text-white font-bold tabular-nums">
                    {dateVal
                      ? `${formatShortDate(dateVal, language)} · ${formatMatchTime(dateVal, language)}`
                      : "—"}
                  </div>
                </div>

                <div className="bg-background/70 border border-border p-3 clip-badge">
                  <div className="text-muted-fg uppercase mb-1">{t.schedule.winnerLabel}</div>
                  <div className="text-accent font-bold">{winnerName || "—"}</div>
                </div>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Full Schedule Modal */}
      <Modal
        isOpen={showAllModal}
        onClose={() => setShowAllModal(false)}
        size="lg"
        showCloseButton
        closeLabel={t.common.close}
        ariaLabel={t.schedule.allMatchesTitle}
      >
        <div className="p-4 sm:p-6 pr-11 sm:pr-12 space-y-4">
          <div className="border-b border-border pb-3">
            <h2 className="font-display text-xl sm:text-2xl font-black text-white uppercase tracking-wide">
              {t.schedule.allMatchesTitle}
            </h2>
            <p className="font-mono text-xs text-muted-fg mt-0.5">
              {t.schedule.allMatchesSubtitle}
            </p>
          </div>

          {fullModalMatches.length === 0 ? (
            <p className="py-8 text-center font-mono text-xs text-muted-fg">
              {t.schedule.noMatchesInTab}
            </p>
          ) : (
            <div className="divide-y divide-border/70 max-h-[62dvh] overflow-y-auto pr-1">
              {fullModalMatches.map((m) => {
                const isLive = m.status === "ongoing";
                const isCompleted = isMatchCompleted(m);
                const teamATag = m.team_a?.tag || m.team_a?.name || "TBD";
                const teamBTag = m.team_b?.tag || m.team_b?.name || "TBD";
                const tournamentLabel = m.tournament?.name || m.tournament_name || "VCT";
                const tournamentLogoUrl = m.tournament?.logo_url
                  ? getTeamLogoUrl(m.tournament.logo_url)
                  : "";
                const time = formatMatchTime(m.scheduled_at, language);
                const dateStr = formatShortDate(m.scheduled_at || m.completed_at, language);

                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setShowAllModal(false);
                      setSelectedMatch(m);
                    }}
                    className="w-full py-3 px-2 flex flex-wrap items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant={isLive ? "primary" : isCompleted ? "accent" : "neutral"} size="sm">
                        {isLive ? t.schedule.live : isCompleted ? t.schedule.completed : `${dateStr} ${time}`}
                      </Badge>
                      <span className="font-display text-sm font-bold text-white uppercase">
                        {teamATag}
                      </span>
                      <span className="font-mono text-xs text-muted-fg">
                        {isCompleted || isLive ? `${m.score_team_a} - ${m.score_team_b}` : "vs"}
                      </span>
                      <span className="font-display text-sm font-bold text-white uppercase">
                        {teamBTag}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 font-mono text-xs text-muted-fg">
                      {tournamentLogoUrl && (
                        <img
                          src={tournamentLogoUrl}
                          alt={m.tournament?.region || tournamentLabel}
                          className="w-3.5 h-3.5 object-contain flex-shrink-0 opacity-85"
                          loading="lazy"
                        />
                      )}
                      <span className="truncate max-w-[180px]">{tournamentLabel}</span>
                      <span className="text-primary font-bold">BO{m.best_of || 3}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
