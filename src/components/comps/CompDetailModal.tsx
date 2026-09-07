import React from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackPortrait } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { X, MapPin, Trophy, Globe, Swords, Shield, Sparkles, CheckCircle2, TrendingUp } from "lucide-react";

interface CompDetailModalProps {
  comp: TeamComposition | null;
  onClose: () => void;
}

export default function CompDetailModal({ comp, onClose }: CompDetailModalProps) {
  const { t } = useLanguage();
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

  const regionDisplay = (t.regions as any)[comp.region] || comp.regionLabel;
  const tournamentDisplay = (t.tournaments as any)[comp.tournamentId] || comp.tournamentName;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 fade-in">
      <div className="clip-card bg-card border border-purple-500/80 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-2xl flex flex-col">
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-purple-950/80 via-card-alt to-card p-6 border-b border-border">
          <button
            onClick={onClose}
            className="absolute right-4 top-4 w-8 h-8 clip-badge bg-card-alt border border-border flex items-center justify-center text-muted-fg hover:text-white hover:border-purple-500 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 clip-badge bg-purple-500/20 border border-purple-500/50 text-purple-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <MapPin className="w-3 h-3 text-purple-400" />
              {t.comps.modalMap} {comp.bestMap}
            </span>
            <span className="px-2.5 py-0.5 clip-badge bg-sky-500/20 border border-sky-500/50 text-sky-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Globe className="w-3 h-3 text-sky-400" />
              {regionDisplay}
            </span>
            <span className="px-2.5 py-0.5 clip-badge bg-amber-500/20 border border-amber-500/50 text-amber-300 font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Trophy className="w-3 h-3 text-amber-400" />
              {tournamentDisplay}
            </span>
          </div>

          <h2 className="font-display text-[26px] md:text-[32px] font-black text-white uppercase tracking-wide leading-tight">
            {comp.name}
          </h2>
          <p className="font-mono text-[12px] text-purple-300 mt-1 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" /> Archetype: {comp.archetype}
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-6">
          {/* Top Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">{t.comps.modalPick}</span>
              <span className="text-[22px] font-extrabold text-accent leading-none block">{comp.pickRate}%</span>
              <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalPickDesc}</span>
            </div>

            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">{t.comps.modalWin}</span>
              <span className="text-[22px] font-extrabold text-white leading-none block">{comp.winRate}%</span>
              <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalWinDesc}</span>
            </div>

            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">{t.comps.modalMatches}</span>
              <span className="text-[22px] font-extrabold text-purple-300 leading-none block">{comp.matchesPlayed}</span>
              <span className="text-[9px] text-muted-fg mt-1 block">{t.comps.modalMatchesDesc}</span>
            </div>

            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-muted-fg uppercase tracking-widest block mb-1">{t.comps.modalRoundDiff}</span>
              <span className={`text-[22px] font-extrabold leading-none block ${comp.roundDiff >= 0 ? "text-accent" : "text-primary"}`}>
                {comp.roundDiff >= 0 ? `+${comp.roundDiff}` : comp.roundDiff}
              </span>
              <span className="text-[9px] text-muted-fg mt-1 block">{comp.roundsWon} {t.comps.modalRoundsWon}</span>
            </div>
          </div>

          {/* Attack vs Defense Split */}
          <div className="bg-card-alt/60 border border-border p-4 clip-badge flex flex-col gap-2">
            <div className="flex justify-between font-mono text-[11px] font-bold uppercase">
              <span className="text-primary flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" /> {t.comps.modalAtk}: {comp.atkWinRate}% Win Rate
              </span>
              <span className="text-sky-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> {t.comps.modalDef}: {comp.defWinRate}% Win Rate
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden flex border border-border">
              <div className="bg-primary h-full transition-all duration-500" style={{ width: `${comp.atkWinRate}%` }} />
              <div className="bg-sky-400 h-full transition-all duration-500" style={{ width: `${comp.defWinRate}%` }} />
            </div>
          </div>

          {/* 5 Agents Roster Grid */}
          <div>
            <h3 className="font-display text-[15px] font-extrabold tracking-[0.1em] text-white uppercase mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" /> {t.comps.modalRoster}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {comp.agents.map((agent) => {
                const roleColor = getRoleColor(agent.role);
                const roleLabel = (t.roles as any)[agent.role] || agent.role;

                return (
                  <div
                    key={agent.id}
                    className="bg-card-alt border border-border p-3 clip-card flex flex-col items-center text-center relative overflow-hidden group hover:border-purple-500 transition-colors"
                    style={{ borderTopColor: roleColor, borderTopWidth: "3px" }}
                  >
                    <img
                      src={agent.portraitUrl}
                      alt={agent.name}
                      className="w-16 h-16 object-contain mb-2 group-hover:scale-110 transition-transform"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = getAgentCdnFallbackPortrait(agent.name);
                      }}
                    />
                    <span className="font-display text-[15px] font-extrabold text-white uppercase leading-none">
                      {agent.name}
                    </span>
                    <span
                      className="font-mono text-[9px] font-bold uppercase mt-1 px-1.5 py-0.5 clip-badge"
                      style={{ color: roleColor, backgroundColor: `${roleColor}15` }}
                    >
                      {roleLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Synergy & Tactical Description */}
          <div className="bg-card-alt/80 border border-purple-500/40 p-4 clip-card">
            <h4 className="font-display text-[13px] font-bold text-purple-300 uppercase tracking-widest mb-1.5 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400" /> {t.comps.modalSynergy}
            </h4>
            <p className="font-body text-[13.5px] text-fg-dim leading-relaxed">
              {comp.synergyNotes}
            </p>
          </div>

          {/* Featured Pro Teams */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-card-alt p-3 border border-border">
            <span className="font-mono text-[11px] text-muted-fg uppercase tracking-widest">
              {t.comps.modalTeams}
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {comp.topTeams.map((team) => (
                <span
                  key={team}
                  className="px-3 py-1 bg-purple-500/20 border border-purple-500/40 text-white font-mono text-[11px] font-bold uppercase rounded-xs"
                >
                  {team}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
