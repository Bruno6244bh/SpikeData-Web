import type { MapMetrics } from "@/api/mockMapsData";
import { getLocalizedMapLocation } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import InfoTooltip from "@/components/ui/InfoTooltip";
import {
  MapPin,
  CheckCircle2,
  Ban,
  Scale,
  Swords,
  Shield,
  Target,
  Activity,
  BookOpen,
  Users,
} from "lucide-react";

interface MapDetailModalProps {
  map: MapMetrics | null;
  onClose: () => void;
}

export default function MapDetailModal({ map, onClose }: MapDetailModalProps) {
  const { t, language } = useLanguage();
  const teamRecord = map?.teamRecord;

  return (
    <Modal
      isOpen={Boolean(map)}
      onClose={onClose}
      size="xl"
      showCloseButton
      closeLabel="Close"
      ariaLabel={map ? map.name : "Map details"}
    >
      {map && (
        <>
          {/* Header Banner */}
          <div className="relative h-48 sm:h-56 overflow-hidden">
            <AssetImage
              src={map.imageUrl}
              fallbackSrc={map.fallbackSplash}
              alt={map.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/70 to-black/40" />

            {/* Title & Info */}
            <div className="absolute bottom-4 left-6 right-16 z-10">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <Badge variant="primary" size="sm">
                  {t.maps.sitesCount.replace("{count}", String(map.sites))}
                </Badge>
                <Badge variant="neutral" size="sm">
                  <MapPin className="w-3 h-3 text-primary" /> {getLocalizedMapLocation(map.code, map.location, language)}
                </Badge>
              </div>

              <h2 className="font-display text-[32px] sm:text-[40px] font-black text-white uppercase tracking-wider leading-none">
                {map.name}
              </h2>
              <p className="font-mono text-xs text-fg-dim mt-1">
                {t.maps.modalSubtitle} • {map.totalMatches} {t.maps.kpiTotalMatches.toLowerCase()}
              </p>
            </div>
          </div>

          {/* Modal Body */}
          <div className="p-6 flex flex-col gap-6">
            {/* Key Veto Metrics (Triad + Contest) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center tabular-nums">
              <div className="bg-card-alt border border-border p-3 clip-badge">
                <span className="text-xs text-accent font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t.maps.modalPicks}
                </span>
                <span className="text-[24px] font-black text-white leading-none block">
                  {map.picksCount}x
                </span>
                <span className="text-xs text-accent font-bold mt-1 block">
                  {map.pickRate}% {t.maps.sortPick}
                </span>
              </div>

              <div className="bg-card-alt border border-border p-3 clip-badge">
                <span className="text-xs text-primary font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                  <Ban className="w-3.5 h-3.5" /> {t.maps.modalBans}
                </span>
                <span className="text-[24px] font-black text-white leading-none block">
                  {map.bansCount}x
                </span>
                <span className="text-xs text-primary font-bold mt-1 block">
                  {map.banRate}% {t.maps.sortBan}
                </span>
              </div>

              <div className="bg-card-alt border border-border p-3 clip-badge">
                <span className="text-xs text-warn font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                  <Scale className="w-3.5 h-3.5" /> {t.maps.modalDeciders}
                </span>
                <span className="text-[24px] font-black text-white leading-none block">
                  {map.deciderCount}x
                </span>
                <span className="text-xs text-warn font-bold mt-1 block">
                  {t.maps.deciderSeriesPct.replace("{rate}", String(map.deciderRate))}
                </span>
              </div>

              <div className="bg-card-alt border border-border p-3 clip-badge">
                <span className="text-xs text-primary font-bold uppercase tracking-widest flex items-center justify-center gap-1 mb-1">
                  <Activity className="w-3.5 h-3.5" /> {t.maps.modalContestRate}
                  <InfoTooltip
                    title={t.common.glossary.contestRateTitle}
                    description={t.common.glossary.contestRateDesc}
                    align="right"
                  />
                </span>
                <span className="text-[24px] font-black text-primary leading-none block">
                  {map.contestRate}%
                </span>
                <span className="text-xs text-muted-fg mt-1 block">
                  {t.maps.vetoContested}
                </span>
              </div>
            </div>

            {/* Special Section: Team Tactical Veto Deep-Dive */}
            {teamRecord && (
              <div className="bg-card-alt/80 border border-border-red p-4 clip-card flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-2">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-primary" />
                    <h3 className="font-display text-[15px] font-black text-white uppercase tracking-wider">
                      {t.maps.teamVetoTitle.replace("{team}", teamRecord.teamName)}
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-muted-fg">
                      {t.maps.teamBansExecuted}: <strong className="text-white">{teamRecord.totalBannedByTeam}x</strong>
                    </span>
                    <span className="font-mono text-xs font-bold text-primary uppercase">
                      • {teamRecord.vetoPreference}
                    </span>
                  </div>
                </div>

                {/* 3 Winrates Breakdown */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-center tabular-nums">
                  <div className="bg-card border border-border p-3 clip-badge">
                    <span className="text-xs text-accent font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 mb-1">
                      <Target className="w-3.5 h-3.5" />
                      {t.maps.ownPickWinRate}
                    </span>
                    <span className="text-[22px] font-black text-white leading-none block">
                      {teamRecord.ownPickWinRate}%
                    </span>
                    <span className="text-xs text-muted-fg mt-1 block">
                      {t.maps.winsOverGames
                        .replace("{won}", String(teamRecord.ownPicksWon))
                        .replace("{played}", String(teamRecord.ownPicksPlayed))}
                    </span>
                  </div>

                  <div className="bg-card border border-border p-3 clip-badge">
                    <span className="text-xs text-sky-400 font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 mb-1">
                      <Swords className="w-3.5 h-3.5" />
                      {t.maps.enemyPickWinRate}
                    </span>
                    <span className="text-[22px] font-black text-white leading-none block">
                      {teamRecord.enemyPickWinRate}%
                    </span>
                    <span className="text-xs text-muted-fg mt-1 block">
                      {t.maps.winsOverGames
                        .replace("{won}", String(teamRecord.enemyPicksWon))
                        .replace("{played}", String(teamRecord.enemyPicksPlayed))}
                    </span>
                  </div>

                  <div className="bg-card border border-border p-3 clip-badge">
                    <span className="text-xs text-warn font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 mb-1">
                      <Scale className="w-3.5 h-3.5" />
                      {t.maps.deciderWinRate}
                    </span>
                    <span className="text-[22px] font-black text-white leading-none block">
                      {teamRecord.deciderWinRate}%
                    </span>
                    <span className="text-xs text-muted-fg mt-1 block">
                      {t.maps.winsOverGames
                        .replace("{won}", String(teamRecord.deciderWon))
                        .replace("{played}", String(teamRecord.deciderPlayed))}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Side Bias (ATK vs DEF) */}
            <div className="bg-card-alt/60 border border-border p-4 clip-badge flex flex-col gap-2">
              <div className="flex flex-wrap justify-between gap-2 font-mono text-xs font-bold uppercase tabular-nums">
                <span className="text-primary flex items-center gap-1.5">
                  <Swords className="w-3.5 h-3.5" /> {t.maps.atkSide}: {map.atkWinRate}% {t.players.winRate}
                </span>
                <span className="text-sky-400 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" /> {t.maps.defSide}: {map.defWinRate}% {t.players.winRate}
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
                <Users className="w-4 h-4 text-primary" /> {t.maps.topAgentsOnMap}
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {map.topAgents.map((agent) => (
                  <div
                    key={agent.name}
                    className="bg-card-alt border border-border p-2.5 clip-card flex flex-col items-center text-center group hover:border-primary transition-colors"
                  >
                    <AssetImage
                      src={agent.iconUrl}
                      fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                      alt={agent.name}
                      className="w-10 h-10 object-contain mb-1.5 group-hover:scale-110 transition-transform"
                      fallbackClassName="rounded-xs"
                    />
                    <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                      {agent.name}
                    </span>
                    <span className="font-mono text-xs text-accent font-bold mt-1 tabular-nums">
                      {agent.pickRate}% {t.maps.pickUnit}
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
                    <div key={idx} className="bg-card border border-border px-3 py-2 font-mono text-xs text-fg-dim flex items-center gap-2">
                      <span className="text-primary font-bold">#{idx + 1}</span>
                      <span>{comp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tactical Notes & Teams */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-card-alt p-4 clip-card border border-border flex flex-col gap-3">
                <div>
                  <span className="font-mono text-xs text-accent font-bold uppercase tracking-wider block mb-1">
                    {t.maps.modalTeamsThatPick}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {map.topTeams.map((tm) => (
                      <Badge key={tm} variant="accent" size="sm">
                        {tm}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="font-mono text-xs text-primary font-bold uppercase tracking-wider block mb-1">
                    {t.maps.modalTeamsThatBan}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {map.bannedByTeams.map((tm) => (
                      <Badge key={tm} variant="primary" size="sm">
                        {tm}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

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
        </>
      )}
    </Modal>
  );
}
