import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { TeamComposition } from "@/api/mockAgentsData";
import {
  useCompositionMatches,
  type CompositionMatchFilters,
} from "@/api/hooks/useCompositionMatches";
import { getAgentCdnFallbackPortrait, getTeamLogoUrl } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { X, MapPin, Swords, CalendarDays } from "lucide-react";

interface CompDetailModalProps {
  comp: TeamComposition | null;
  filters: CompositionMatchFilters;
  onClose: () => void;
}

export default function CompDetailModal({ comp, filters, onClose }: CompDetailModalProps) {
  const { t, formatDate } = useLanguage();
  const { data, isLoading } = useCompositionMatches(comp, filters);

  useEffect(() => {
    if (!comp) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [comp, onClose]);

  if (!comp) return null;

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Duelist":
        return "#ff7300";
      case "Initiator":
        return "#38bdf8";
      case "Controller":
        return "#a855f7";
      case "Sentinel":
        return "#facc15";
      default:
        return "#ff4655";
    }
  };

  const topMaps = data?.topMaps ?? [];
  const recent = data?.recent ?? [];
  const maxUses = topMaps.length > 0 ? Math.max(...topMaps.map((m) => m.uses)) : 1;

  const overlay = (
    <div
      className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 fade-in"
      onClick={onClose}
    >
      <div
        className="clip-card relative w-full max-w-3xl max-h-[88vh] overflow-y-auto bg-card border border-purple-500/70 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute right-3 top-3 z-20 w-8 h-8 clip-badge bg-card-alt border border-border flex items-center justify-center text-muted-fg hover:text-white hover:border-purple-500 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* 1. Composition (agents) at the top */}
        <div className="p-4 sm:p-5 pr-14 border-b border-border bg-gradient-to-b from-purple-950/30 via-card-alt/40 to-transparent">
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {comp.agents.map((agent) => {
              const roleColor = getRoleColor(agent.role);
              const roleLabel = (t.roles as any)[agent.role] || agent.role;

              return (
                <div
                  key={agent.id}
                  className="bg-card-alt border border-border p-2 sm:p-3 clip-card flex flex-col items-center text-center relative overflow-hidden group hover:border-purple-500 transition-colors"
                  style={{ borderTopColor: roleColor, borderTopWidth: "3px" }}
                >
                  <img
                    src={agent.portraitUrl}
                    alt={agent.name}
                    className="w-12 h-12 sm:w-16 sm:h-16 object-contain mb-1.5 group-hover:scale-110 transition-transform"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = getAgentCdnFallbackPortrait(agent.name);
                    }}
                  />
                  <span className="font-display text-[12px] sm:text-[15px] font-extrabold text-white uppercase leading-none truncate w-full">
                    {agent.name}
                  </span>
                  <span
                    className="font-mono text-[8px] sm:text-[9px] font-bold uppercase mt-1 px-1.5 py-0.5 clip-badge"
                    style={{ color: roleColor, backgroundColor: `${roleColor}15` }}
                  >
                    {roleLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Key metrics */}
        <div className="px-4 sm:px-5 py-4 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center border-b border-border">
          <div className="bg-card-alt border border-border p-3 clip-badge">
            <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">
              {t.comps.modalPick}
            </span>
            <span className="text-[22px] font-extrabold text-accent leading-none block">
              {comp.pickRate}%
            </span>
            <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalPickDesc}</span>
          </div>

          <div className="bg-card-alt border border-border p-3 clip-badge">
            <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">
              {t.comps.modalWin}
            </span>
            <span className="text-[22px] font-extrabold text-white leading-none block">
              {comp.winRate}%
            </span>
            <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalWinDesc}</span>
          </div>

          <div className="bg-card-alt border border-border p-3 clip-badge">
            <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">
              {t.comps.modalMatches}
            </span>
            <span className="text-[22px] font-extrabold text-purple-300 leading-none block">
              {comp.matchesPlayed}
            </span>
            <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalMatchesDesc}</span>
          </div>

          <div className="bg-card-alt border border-border p-3 clip-badge">
            <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">
              {t.comps.modalRoundDiff}
            </span>
            <span
              className={`text-[22px] font-extrabold leading-none block ${
                comp.roundDiff >= 0 ? "text-accent" : "text-primary"
              }`}
            >
              {comp.roundDiff >= 0 ? `+${comp.roundDiff}` : comp.roundDiff}
            </span>
            <span className="text-[9px] text-muted-fg mt-1 block">
              {comp.roundsWon} {t.comps.modalRoundsWon}
            </span>
          </div>
        </div>

        {/* 3. Top maps */}
        <div className="px-4 sm:px-5 py-4 border-b border-border">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-purple-400" />
            <h3 className="font-display text-[14px] font-extrabold tracking-[0.08em] text-white uppercase">
              {t.comps.modalTopMapsTitle}
            </h3>
            <span className="font-mono text-[10px] text-muted-fg hidden sm:inline">
              {t.comps.modalTopMapsSubtitle}
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-10 bg-white/5 animate-pulse rounded-xs" />
              ))}
            </div>
          ) : topMaps.length > 0 ? (
            <div className="flex flex-col gap-2">
              {topMaps.map((map, index) => (
                <div
                  key={map.mapCode || map.mapName}
                  className="flex items-center gap-3 bg-card-alt/70 border border-border px-3 py-2 clip-badge"
                >
                  <span className="w-6 h-6 clip-badge bg-purple-500/20 border border-purple-500/40 flex items-center justify-center font-display text-[12px] font-black text-purple-300 flex-shrink-0">
                    #{index + 1}
                  </span>
                  <div className="flex items-center gap-2 min-w-[110px]">
                    <MapPin className="w-3.5 h-3.5 text-sky-400 flex-shrink-0" />
                    <span className="font-display text-[14px] font-bold text-white uppercase truncate">
                      {map.mapName}
                    </span>
                  </div>
                  <div className="flex-1 stat-bar-track min-w-[40px]">
                    <div
                      className="bg-purple-500 h-full"
                      style={{ width: `${Math.max(6, (map.uses / maxUses) * 100)}%` }}
                    />
                  </div>
                  <span className="font-mono text-[11px] text-purple-300 font-bold whitespace-nowrap">
                    {map.uses} {t.comps.modalUses}
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold whitespace-nowrap ${
                      map.winRate >= 50 ? "text-accent" : "text-primary"
                    }`}
                  >
                    {map.winRate}% WR
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-muted-fg">{t.comps.modalNoData}</p>
          )}
        </div>

        {/* 4. Last 5 appearances */}
        <div className="px-4 sm:px-5 py-4">
          <div className="flex items-center gap-2 mb-3">
            <Swords className="w-4 h-4 text-primary" />
            <h3 className="font-display text-[14px] font-extrabold tracking-[0.08em] text-white uppercase">
              {t.comps.modalRecentTitle}
            </h3>
            <span className="font-mono text-[10px] text-muted-fg hidden sm:inline">
              {t.comps.modalRecentSubtitle}
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 bg-white/5 animate-pulse rounded-xs" />
              ))}
            </div>
          ) : recent.length > 0 ? (
            <div className="flex flex-col gap-2">
              {recent.map((usage, index) => (
                <div
                  key={`${usage.matchId}-${usage.teamName}-${index}`}
                  className="flex flex-wrap items-center gap-x-3 gap-y-1.5 bg-card-alt/70 border border-border px-3 py-2 clip-badge"
                >
                  <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted-fg w-[92px] flex-shrink-0">
                    <CalendarDays className="w-3 h-3 text-muted-fg/70" />
                    {usage.date
                      ? formatDate(usage.date, { day: "2-digit", month: "short", year: "numeric" })
                      : "—"}
                  </span>

                  {/* Team */}
                  <div className="flex items-center gap-1.5 min-w-0 flex-1 justify-end">
                    {usage.teamLogo && (
                      <img
                        src={getTeamLogoUrl(usage.teamLogo)}
                        alt={usage.teamName}
                        className="w-4 h-4 object-contain flex-shrink-0"
                      />
                    )}
                    <span className="font-display text-[12px] font-bold text-white uppercase truncate">
                      {usage.teamTag || usage.teamName}
                    </span>
                  </div>

                  {/* Score */}
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <span
                      className={`font-mono text-[12px] font-extrabold px-1.5 py-0.5 clip-badge ${
                        usage.won
                          ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                          : "bg-primary/15 border border-primary/40 text-primary"
                      }`}
                    >
                      {usage.scoreTeam} - {usage.scoreOpp}
                    </span>
                    <span
                      className={`font-mono text-[9px] font-bold ${
                        usage.won ? "text-emerald-400" : "text-primary"
                      }`}
                    >
                      {usage.won ? t.comps.modalWon : t.comps.modalLost}
                    </span>
                  </div>

                  {/* Opponent */}
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <span className="font-mono text-[9px] text-muted-fg flex-shrink-0">
                      {t.comps.modalVs}
                    </span>
                    {usage.opponentLogo && (
                      <img
                        src={getTeamLogoUrl(usage.opponentLogo)}
                        alt={usage.opponentName}
                        className="w-4 h-4 object-contain flex-shrink-0"
                      />
                    )}
                    <span className="font-display text-[12px] font-bold text-fg-dim uppercase truncate">
                      {usage.opponentTag || usage.opponentName}
                    </span>
                  </div>

                  {/* Map */}
                  <span className="flex items-center gap-1 font-mono text-[10px] text-sky-300 font-bold whitespace-nowrap flex-shrink-0">
                    <MapPin className="w-3 h-3" />
                    {usage.mapName}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="font-mono text-[11px] text-muted-fg">{t.comps.modalNoData}</p>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(overlay, document.body);
}
