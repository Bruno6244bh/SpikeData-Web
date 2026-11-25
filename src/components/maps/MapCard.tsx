import type { MapMetrics } from "@/api/mockMapsData";
import { getLocalizedMapLocation } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import {
  CheckCircle2,
  Ban,
  Scale,
  Swords,
  Shield,
  MapPin,
  ChevronRight,
  Target,
} from "lucide-react";

interface MapCardProps {
  map: MapMetrics;
  index: number;
  onSelect: (map: MapMetrics) => void;
}

export default function MapCard({ map, index, onSelect }: MapCardProps) {
  const { t, language } = useLanguage();
  const teamRecord = map.teamRecord;

  const getPrefBadgeVariant = (pref?: string) => {
    switch (pref) {
      case "insta_pick":
        return "accent" as const;
      case "comfort":
        return "info" as const;
      case "perma_ban":
        return "primary" as const;
      default:
        return "neutral" as const;
    }
  };

  const getPrefLabel = (pref?: string) => {
    switch (pref) {
      case "insta_pick":
        return t.maps.prefInstaPick;
      case "comfort":
        return t.maps.prefComfort;
      case "perma_ban":
        return t.maps.prefPermaBan;
      default:
        return t.maps.prefSituational;
    }
  };

  return (
    <button
      type="button"
      onClick={() => onSelect(map)}
      className="group w-full text-left clip-card bg-card border border-border hover:border-primary transition-colors duration-200 relative overflow-hidden flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Background Splash with Gradient Overlay */}
      <div className="relative h-36 sm:h-40 w-full overflow-hidden">
        <AssetImage
          src={map.imageUrl}
          fallbackSrc={map.fallbackSplash}
          alt={map.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/75 to-black/30" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
          <span className="w-8 h-8 clip-badge bg-background/90 border border-border-red flex items-center justify-center font-display text-[15px] font-black text-primary tabular-nums">
            #{index + 1}
          </span>

          <Badge variant="neutral" size="sm" className="bg-background/90">
            {t.maps.sitesCount.replace("{count}", String(map.sites))}
          </Badge>
        </div>

        {/* Bottom Banner Title */}
        <div className="absolute bottom-2.5 left-4 right-4 z-10 flex items-baseline justify-between gap-2">
          <div>
            <h3 className="font-display text-[26px] font-black text-white uppercase tracking-wide leading-none group-hover:text-primary transition-colors">
              {map.name}
            </h3>
            <span className="font-mono text-xs text-fg-dim flex items-center gap-1 mt-1">
              <MapPin className="w-3.5 h-3.5 text-primary" /> {getLocalizedMapLocation(map.code, map.location, language)}
            </span>
          </div>

          <div className="font-mono text-xs text-right tabular-nums">
            <span className="text-fg-dim">{t.maps.avgRounds}: </span>
            <span className="text-white font-bold">{map.avgRounds}</span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex flex-col gap-4 w-full">
        {/* Triad: Picked, Avoided (Banned), Decider */}
        <div className="grid grid-cols-3 gap-2 text-center font-mono tabular-nums">
          <div className="bg-card-alt border border-border p-2 clip-badge group-hover:border-accent/40 transition-colors">
            <span className="text-xs text-accent font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {t.maps.triadPicked}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.picksCount}x
            </div>
            <div className="text-xs text-accent font-bold mt-0.5">
              {map.pickRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-accent h-full rounded-sm" style={{ width: `${Math.min(100, map.pickRate)}%` }} />
            </div>
          </div>

          <div className="bg-card-alt border border-border p-2 clip-badge group-hover:border-primary/40 transition-colors">
            <span className="text-xs text-primary font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <Ban className="w-3.5 h-3.5" /> {t.maps.triadBanned}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.bansCount}x
            </div>
            <div className="text-xs text-primary font-bold mt-0.5">
              {map.banRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-primary h-full rounded-sm" style={{ width: `${Math.min(100, map.banRate)}%` }} />
            </div>
          </div>

          <div className="bg-card-alt border border-border p-2 clip-badge group-hover:border-warn/40 transition-colors">
            <span className="text-xs text-warn font-bold uppercase tracking-wider flex items-center justify-center gap-1">
              <Scale className="w-3.5 h-3.5" /> {t.maps.triadDecider}
            </span>
            <div className="text-[18px] font-black text-white leading-none mt-1">
              {map.deciderCount}x
            </div>
            <div className="text-xs text-warn font-bold mt-0.5">
              {map.deciderRate}%
            </div>
            <div className="w-full stat-bar-track mt-1.5 h-1">
              <div className="bg-warn h-full rounded-sm" style={{ width: `${Math.min(100, map.deciderRate)}%` }} />
            </div>
          </div>
        </div>

        {/* Attack vs Defense Win Rate Split Bar */}
        <div className="bg-card-alt/60 border border-border p-2.5 clip-badge flex flex-col gap-1.5 tabular-nums">
          <div className="flex justify-between font-mono text-xs font-bold">
            <span className="text-primary flex items-center gap-1">
              <Swords className="w-3.5 h-3.5" /> {t.maps.atkSide}: {map.atkWinRate}%
            </span>
            <span className="text-sky-400 flex items-center gap-1">
              <Shield className="w-3.5 h-3.5" /> {t.maps.defSide}: {map.defWinRate}%
            </span>
          </div>
          <div className="h-2 bg-card rounded-full overflow-hidden flex border border-border">
            <div className="bg-primary h-full transition-all duration-300" style={{ width: `${map.atkWinRate}%` }} />
            <div className="bg-sky-400 h-full transition-all duration-300" style={{ width: `${map.defWinRate}%` }} />
          </div>
        </div>

        {/* Team Specific Record (when a team is filtered) */}
        {teamRecord && (
          <div className="bg-primary/10 border border-border-red p-3 clip-card flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-primary" />
                {t.maps.teamVetoTitle.replace("{team}", teamRecord.teamName)}
              </span>
              <Badge variant={getPrefBadgeVariant(teamRecord.vetoPreference)} size="sm">
                {getPrefLabel(teamRecord.vetoPreference)}
              </Badge>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-center font-mono tabular-nums pt-1">
              <div className="bg-card border border-border p-2 clip-badge">
                <span className="text-xs text-muted-fg uppercase block leading-tight">
                  {t.maps.ownPickWinRate}
                </span>
                <span className="text-[14px] font-black text-accent block mt-0.5">
                  {teamRecord.ownPickWinRate}%
                </span>
                <span className="text-xs text-fg-dim">
                  {teamRecord.ownPicksWon}{t.maps.winChar} - {teamRecord.ownPicksPlayed - teamRecord.ownPicksWon}{t.maps.lossChar}
                </span>
              </div>

              <div className="bg-card border border-border p-2 clip-badge">
                <span className="text-xs text-muted-fg uppercase block leading-tight">
                  {t.maps.enemyPickWinRate}
                </span>
                <span className="text-[14px] font-black text-sky-300 block mt-0.5">
                  {teamRecord.enemyPickWinRate}%
                </span>
                <span className="text-xs text-fg-dim">
                  {teamRecord.enemyPicksWon}{t.maps.winChar} - {teamRecord.enemyPicksPlayed - teamRecord.enemyPicksWon}{t.maps.lossChar}
                </span>
              </div>

              <div className="bg-card border border-border p-2 clip-badge">
                <span className="text-xs text-muted-fg uppercase block leading-tight">
                  {t.maps.deciderWinRate}
                </span>
                <span className="text-[14px] font-black text-warn block mt-0.5">
                  {teamRecord.deciderWinRate}%
                </span>
                <span className="text-xs text-fg-dim">
                  {teamRecord.deciderWon}{t.maps.winChar} - {teamRecord.deciderPlayed - teamRecord.deciderWon}{t.maps.lossChar}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Meta Agents & Action Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-border/60">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-xs text-muted-fg uppercase tracking-wider hidden sm:inline">
              META:
            </span>
            <div className="flex items-center gap-1">
              {map.topAgents.slice(0, 4).map((agent) => (
                <div
                  key={agent.name}
                  className="w-6 h-6 rounded-full overflow-hidden border border-border bg-card-alt flex items-center justify-center"
                  title={`${agent.name} (${agent.pickRate}%)`}
                >
                  <AssetImage
                    src={agent.iconUrl}
                    fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                    alt={agent.name}
                    className="w-full h-full object-cover"
                    fallbackClassName="rounded-full"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 font-display text-xs font-bold text-primary group-hover:text-white uppercase tracking-wider transition-colors">
            <span>{t.maps.openReport}</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </button>
  );
}
