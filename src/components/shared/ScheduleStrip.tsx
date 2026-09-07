import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSchedule } from "@/api/hooks/useSchedule";
import LiveDot from "@/components/ui/LiveDot";
import { useLanguage } from "@/context/LanguageContext";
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
  const navigate = useNavigate();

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

  // Filtragem e ordenação por aba (máximo 5 partidas mais próximas/recentes)
  let displayedMatches: MatchResponse[] = [];

  if (activeTab === "today") {
    // Apenas partidas em andamento (ongoing) ou agendadas para hoje que ainda não foram finalizadas.
    const todayMatches = schedule.filter((m) => {
      if (isMatchCompleted(m)) return false;
      if (isToday(m.scheduled_at)) return true;
      if (m.status === "ongoing" && m.scheduled_at) {
        const diffHours = (Date.now() - new Date(m.scheduled_at).getTime()) / (1000 * 60 * 60);
        return diffHours >= 0 && diffHours <= 6;
      }
      return false;
    });

    // Ordenar: ongoing primeiro, depois horário mais próximo
    displayedMatches = todayMatches
      .sort((a, b) => {
        if (a.status === "ongoing" && b.status !== "ongoing") return -1;
        if (a.status !== "ongoing" && b.status === "ongoing") return 1;
        if (!a.scheduled_at) return 1;
        if (!b.scheduled_at) return -1;
        return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
      })
      .slice(0, 5);
  } else if (activeTab === "tomorrow") {
    // 5 partidas mais próximas de amanhã (não finalizadas)
    const tomorrowMatches = schedule.filter(
      (m) => !isMatchCompleted(m) && isTomorrow(m.scheduled_at)
    );

    displayedMatches = tomorrowMatches
      .sort((a, b) => {
        if (!a.scheduled_at) return 1;
        if (!b.scheduled_at) return -1;
        return new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime();
      })
      .slice(0, 5);
  } else if (activeTab === "completed") {
    // 5 últimas partidas que acabaram (incluindo as de hoje finalizadas, ordenadas do mais recente para o mais antigo)
    const completedMatches = schedule.filter((m) => isMatchCompleted(m));

    displayedMatches = completedMatches
      .sort((a, b) => {
        const timeA = new Date(a.completed_at || a.scheduled_at || 0).getTime();
        const timeB = new Date(b.completed_at || b.scheduled_at || 0).getTime();
        return timeB - timeA; // Descendente: mais recentes primeiro
      })
      .slice(0, 5);
  }

  const handleMatchClick = (matchId: number) => {
    // Redireciona para a página da partida (ou para matches com query id)
    navigate(`/matches/${matchId}`);
  };

  return (
    <div className="border-b border-border-red bg-[#0f1014]">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Header row com abas e link Ver Todas as Partidas */}
        <div className="flex items-center justify-between border-b border-white/4">
          <div className="flex items-center gap-0">
            <div className="flex items-center gap-2 pr-5 border-r border-border-red flex-shrink-0 h-9">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <circle cx="6" cy="6" r="5" stroke="rgba(255,70,85,0.5)" strokeWidth="1" />
                <line x1="6" y1="2" x2="6" y2="6" stroke="#ff4655" strokeWidth="1.5" strokeLinecap="round" />
                <line x1="6" y1="6" x2="9" y2="8" stroke="#ff4655" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <span className="font-display text-[11px] font-bold tracking-[0.12em] uppercase text-muted-fg whitespace-nowrap">
                {t.schedule.title}
              </span>
              {liveCount > 0 && (
                <div className="flex items-center gap-1 bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded-xs">
                  <LiveDot size={5} />
                  <span className="font-mono text-[9px] text-primary font-bold">{liveCount}</span>
                </div>
              )}
            </div>

            {/* 3 Tabs: Today, Tomorrow, Completed */}
            <div className="flex gap-0 pl-1">
              {[
                { id: "today" as const, label: t.schedule.tabToday },
                { id: "tomorrow" as const, label: t.schedule.tabTomorrow },
                { id: "completed" as const, label: t.schedule.tabCompleted },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`font-display text-[10px] font-semibold tracking-[0.1em] px-4 h-9 cursor-pointer border-none bg-transparent uppercase transition-all duration-150 relative ${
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

          {/* Link Ver Todas as Partidas posicionado elegantemente no header à direita */}
          <Link
            to="/matches"
            className="flex items-center gap-1.5 px-3 h-9 font-display text-[10px] font-bold tracking-[0.12em] uppercase text-muted-fg hover:text-white transition-colors group no-underline"
          >
            <span>{t.schedule.viewAll}</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              className="transform group-hover:translate-x-0.5 transition-transform duration-150 text-primary"
            >
              <path
                d="M2.5 6H9.5M9.5 6L6.5 3M9.5 6L6.5 9"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Link>
        </div>

        {/* Match cards list */}
        <div className="flex items-stretch overflow-x-auto min-h-[64px] scrollbar-none divide-x divide-white/5">
          {isLoading && (
            <div className="flex gap-3 py-2.5 items-center w-full">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-11 w-44 bg-white/5 animate-pulse rounded flex-shrink-0" />
              ))}
            </div>
          )}

          {!isLoading && displayedMatches.length === 0 && (
            <div className="flex-1 py-3 px-4 font-mono text-[11px] text-muted-fg flex items-center gap-2">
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
              const teamAName = match.team_a?.tag || match.team_a?.name || "TBD";
              const teamBName = match.team_b?.tag || match.team_b?.name || "TBD";
              const tournamentLabel = match.tournament?.name || match.tournament_name || "VCT";
              const stageLabel = match.stage?.name || match.stage_name;

              const isTeamAWinner = match.winner_team_id === match.team_a?.id && match.team_a?.id != null;
              const isTeamBWinner = match.winner_team_id === match.team_b?.id && match.team_b?.id != null;

              return (
                <div
                  key={match.id}
                  onClick={() => handleMatchClick(match.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && handleMatchClick(match.id)}
                  title={`${teamAName} vs ${teamBName} - ${tournamentLabel}`}
                  className={`flex flex-col justify-center gap-1 px-4 py-2 flex-1 min-w-[210px] max-w-[260px] cursor-pointer transition-all duration-150 group select-none ${
                    isLive
                      ? "bg-primary/8 border-b-2 border-b-primary hover:bg-primary/15"
                      : "hover:bg-white/4"
                  }`}
                >
                  {/* Card top row */}
                  <div className="flex items-center justify-between gap-1.5">
                    {isLive ? (
                      <div className="flex items-center gap-1">
                        <LiveDot size={5} />
                        <span className="font-mono text-[9px] text-primary tracking-[0.1em] font-bold animate-pulse">
                          {t.schedule.live}
                        </span>
                      </div>
                    ) : isCompleted ? (
                      <span className="font-mono text-[8px] text-emerald-400/80 uppercase tracking-wider font-semibold">
                        {t.schedule.completed}
                      </span>
                    ) : (
                      <span className="font-mono text-[9px] text-muted-fg font-medium">
                        {activeTab === "today" ? time : `${dateStr} · ${time}`}
                      </span>
                    )}

                    <span className="font-mono text-[8px] text-muted-fg opacity-60 truncate max-w-[90px]" title={tournamentLabel}>
                      {stageLabel || tournamentLabel}
                    </span>
                  </div>

                  {/* Teams and score */}
                  <div className="flex items-center justify-between gap-2 my-0.5">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span
                        className={`font-display text-[13px] font-bold truncate ${
                          isLive
                            ? "text-white group-hover:text-primary transition-colors"
                            : isTeamAWinner
                            ? "text-white"
                            : isCompleted
                            ? "text-fg-dim opacity-75"
                            : "text-fg group-hover:text-white transition-colors"
                        }`}
                      >
                        {teamAName}
                      </span>
                    </div>

                    {isCompleted ? (
                      <div className="font-mono text-[11px] font-bold px-1.5 py-0.2 bg-white/6 rounded text-primary flex-shrink-0">
                        <span className={isTeamAWinner ? "text-white" : "text-muted-fg"}>{match.score_team_a}</span>
                        <span className="mx-1 text-white/30">-</span>
                        <span className={isTeamBWinner ? "text-white" : "text-muted-fg"}>{match.score_team_b}</span>
                      </div>
                    ) : (
                      <span className="font-mono text-[8px] text-muted-fg font-semibold flex-shrink-0 px-1">
                        VS
                      </span>
                    )}

                    <div className="flex items-center justify-end gap-1.5 min-w-0 flex-1 text-right">
                      <span
                        className={`font-display text-[13px] font-bold truncate ${
                          isLive
                            ? "text-white group-hover:text-primary transition-colors"
                            : isTeamBWinner
                            ? "text-white"
                            : isCompleted
                            ? "text-fg-dim opacity-75"
                            : "text-fg group-hover:text-white transition-colors"
                        }`}
                      >
                        {teamBName}
                      </span>
                    </div>
                  </div>

                  {/* Card bottom info */}
                  <div className="flex items-center justify-between text-[8px] font-mono">
                    <span className="text-primary/90 font-semibold tracking-wider">
                      BO{match.best_of || 3}
                    </span>
                    <span className="text-muted-fg opacity-40 group-hover:opacity-100 group-hover:text-primary transition-opacity">
                      {t.schedule.viewDetails}
                    </span>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
