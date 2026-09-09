import React from "react";
import type { MapMetrics } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import {
  X,
  MapPin,
  CheckCircle2,
  Ban,
  Scale,
  Swords,
  Shield,
  Target,
  Sparkles,
  BookOpen,
  Users,
} from "lucide-react";

interface MapDetailModalProps {
  map: MapMetrics | null;
  onClose: () => void;
}

export default function MapDetailModal({ map, onClose }: MapDetailModalProps) {
  const { t } = useLanguage();
  if (!map) return null;

  const teamRecord = map.teamRecord;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 fade-in">
      <div className="clip-card bg-card border border-primary/80 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative shadow-2xl flex flex-col">
        {/* Header Banner */}
        <div className="relative h-48 sm:h-56 overflow-hidden">
          <img
            src={map.imageUrl}
            alt={map.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = map.fallbackSplash;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-black/40" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 w-9 h-9 clip-badge bg-black/70 border border-white/20 flex items-center justify-center text-muted-fg hover:text-white hover:border-primary transition-colors cursor-pointer z-20"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Title & Info */}
          <div className="absolute bottom-4 left-6 right-6 z-10">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 clip-badge bg-primary/20 border border-primary/50 text-primary font-mono text-[10px] font-bold uppercase tracking-wider">
                {t.maps.sitesCount.replace("{count}", String(map.sites))}
              </span>
              <span className="px-2.5 py-0.5 clip-badge bg-white/10 border border-white/20 text-white font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                <MapPin className="w-3 h-3 text-primary" /> {map.location}
              </span>
            </div>

            <h2 className="font-display text-[32px] sm:text-[40px] font-black text-white uppercase tracking-wider leading-none">
              {map.name}
            </h2>
            <p className="font-mono text-[11px] text-muted-fg mt-1">
              {t.maps.modalSubtitle} • {map.totalMatches} {t.maps.kpiTotalMatches.toLowerCase()}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 flex flex-col gap-6">
          {/* Key Veto Metrics (Triad + Contest) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
            {/* Picks */}
            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                <CheckCircle2 className="w-3 h-3" /> {t.maps.modalPicks}
              </span>
              <span className="text-[24px] font-black text-white leading-none block">
                {map.picksCount}x
              </span>
              <span className="text-[11px] text-emerald-400 font-bold mt-1 block">
                {map.pickRate}% {t.maps.sortPick}
              </span>
            </div>

            {/* Bans */}
            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                <Ban className="w-3 h-3" /> {t.maps.modalBans}
              </span>
              <span className="text-[24px] font-black text-white leading-none block">
                {map.bansCount}x
              </span>
              <span className="text-[11px] text-red-400 font-bold mt-1 block">
                {map.banRate}% {t.maps.sortBan}
              </span>
            </div>

            {/* Deciders */}
            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                <Scale className="w-3 h-3" /> {t.maps.modalDeciders}
              </span>
              <span className="text-[24px] font-black text-white leading-none block">
                {map.deciderCount}x
              </span>
              <span className="text-[11px] text-amber-400 font-bold mt-1 block">
                {map.deciderRate}% das séries
              </span>
            </div>

            {/* Contest Rate */}
            <div className="bg-card-alt border border-border p-3 clip-badge">
              <span className="text-[10px] text-primary font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                <Sparkles className="w-3 h-3" /> {t.maps.modalContestRate}
              </span>
              <span className="text-[24px] font-black text-primary leading-none block">
                {map.contestRate}%
              </span>
              <span className="text-[10px] text-muted-fg mt-1 block">
                Disputa em Vetos
              </span>
            </div>
          </div>

          {/* Special Section: Team Tactical Veto Deep-Dive */}
          {teamRecord && (
            <div className="bg-card-alt/80 border border-primary/40 p-4 clip-card flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-border/80 pb-2">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-primary" />
                  <h3 className="font-display text-[15px] font-black text-white uppercase tracking-wider">
                    {t.maps.teamVetoTitle.replace("{team}", teamRecord.teamName)}
                  </h3>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-[11px] text-muted-fg">
                    {t.maps.teamBansExecuted}: <strong className="text-white">{teamRecord.totalBannedByTeam}x</strong>
                  </span>
                  <span className="font-mono text-[11px] font-bold text-primary uppercase">
                    • {teamRecord.vetoPreference}
                  </span>
                </div>
              </div>

              {/* 3 Winrates Breakdown */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center">
                {/* Own Pick Winrate */}
                <div className="bg-card border border-border p-3 clip-badge">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">
                    🎯 {t.maps.ownPickWinRate}
                  </span>
                  <span className="text-[22px] font-black text-white leading-none block">
                    {teamRecord.ownPickWinRate}%
                  </span>
                  <span className="text-[11px] text-muted-fg mt-1 block">
                    {teamRecord.ownPicksWon} Vitórias / {teamRecord.ownPicksPlayed} Jogos
                  </span>
                </div>

                {/* Enemy Pick Winrate */}
                <div className="bg-card border border-border p-3 clip-badge">
                  <span className="text-[10px] text-sky-400 font-bold uppercase tracking-wider block mb-1">
                    ⚔️ {t.maps.enemyPickWinRate}
                  </span>
                  <span className="text-[22px] font-black text-white leading-none block">
                    {teamRecord.enemyPickWinRate}%
                  </span>
                  <span className="text-[11px] text-muted-fg mt-1 block">
                    {teamRecord.enemyPicksWon} Vitórias / {teamRecord.enemyPicksPlayed} Jogos
                  </span>
                </div>

                {/* Decider Winrate */}
                <div className="bg-card border border-border p-3 clip-badge">
                  <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block mb-1">
                    ⚖️ {t.maps.deciderWinRate}
                  </span>
                  <span className="text-[22px] font-black text-white leading-none block">
                    {teamRecord.deciderWinRate}%
                  </span>
                  <span className="text-[11px] text-muted-fg mt-1 block">
                    {teamRecord.deciderWon} Vitórias / {teamRecord.deciderPlayed} Jogos
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Side Bias (ATK vs DEF) */}
          <div className="bg-card-alt/60 border border-border p-4 clip-badge flex flex-col gap-2">
            <div className="flex justify-between font-mono text-[11px] font-bold uppercase">
              <span className="text-primary flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5" /> {t.maps.atkSide}: {map.atkWinRate}% Win Rate
              </span>
              <span className="text-sky-400 flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> {t.maps.defSide}: {map.defWinRate}% Win Rate
              </span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden flex border border-border">
              <div className="bg-primary h-full transition-all duration-500" style={{ width: `${map.atkWinRate}%` }} />
              <div className="bg-sky-400 h-full transition-all duration-500" style={{ width: `${map.defWinRate}%` }} />
            </div>
          </div>

          {/* Meta Agents Grid */}
          <div>
            <h3 className="font-display text-[14px] font-extrabold tracking-[0.1em] text-white uppercase mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" /> {t.maps.topAgentsOnMap}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {map.topAgents.map((agent) => (
                <div
                  key={agent.name}
                  className="bg-card-alt border border-border p-2.5 clip-card flex flex-col items-center text-center group hover:border-primary transition-colors"
                >
                  <img src={agent.iconUrl} alt={agent.name} className="w-10 h-10 object-contain mb-1.5 group-hover:scale-110 transition-transform" />
                  <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                    {agent.name}
                  </span>
                  <span className="font-mono text-[9px] text-emerald-400 font-bold mt-1">
                    {agent.pickRate}% Pick
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Dominant Comps */}
          {map.topComps && map.topComps.length > 0 && (
            <div className="bg-card-alt p-4 clip-card border border-border">
              <h4 className="font-display text-[13px] font-bold text-primary uppercase tracking-widest mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" /> {t.maps.modalTopComps}
              </h4>
              <div className="flex flex-col gap-2">
                {map.topComps.map((comp, idx) => (
                  <div key={idx} className="bg-card border border-border px-3 py-2 font-mono text-[11px] text-fg-dim flex items-center gap-2">
                    <span className="text-primary font-bold">#{idx + 1}</span>
                    <span>{comp}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tactical Notes & Teams */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Teams Favoring vs Banning */}
            <div className="bg-card-alt p-4 clip-card border border-border flex flex-col gap-3">
              <div>
                <span className="font-mono text-[10px] text-emerald-400 font-bold uppercase tracking-wider block mb-1">
                  {t.maps.modalTeamsThatPick}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {map.topTeams.map((tm) => (
                    <span key={tm} className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 text-white font-mono text-[10px] font-bold uppercase">
                      {tm}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-mono text-[10px] text-red-400 font-bold uppercase tracking-wider block mb-1">
                  {t.maps.modalTeamsThatBan}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {map.bannedByTeams.map((tm) => (
                    <span key={tm} className="px-2 py-0.5 bg-red-500/10 border border-red-500/30 text-white font-mono text-[10px] font-bold uppercase">
                      {tm}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Tactical Playbook Notes */}
            <div className="bg-card-alt p-4 clip-card border border-border">
              <h4 className="font-display text-[13px] font-bold text-white uppercase tracking-widest mb-1.5 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" /> {t.maps.modalTacticalNotes}
              </h4>
              <p className="font-body text-[13px] text-fg-dim leading-relaxed">
                {map.tacticalNotes}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
