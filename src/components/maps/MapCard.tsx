import type { MapMetrics } from "@/api/mockMapsData";
import { getLocalizedMapLocation } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import { MapPin, ChevronRight, Target } from "lucide-react";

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
        return "neutral" as const;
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
      className="group w-full text-left clip-card bg-card border border-border hover:border-primary/70 transition-colors duration-200 relative overflow-hidden flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {/* Top Splash with Clean Gradient */}
      <div className="relative h-32 w-full overflow-hidden">
        <AssetImage
          src={map.imageUrl}
          fallbackSrc={map.fallbackSplash}
          alt={map.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-card via-card/65 to-black/25" />

        {/* Top Rank & Sites */}
        <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between z-10">
          <span className="px-2 py-0.5 bg-background/85 border border-border font-mono text-xs font-bold text-primary tabular-nums">
            #{String(index + 1).padStart(2, "0")}
          </span>
          <span className="px-2 py-0.5 bg-background/85 border border-border font-mono text-[11px] text-fg-dim uppercase">
            {t.maps.sitesCount.replace("{count}", String(map.sites))}
          </span>
        </div>

        {/* Bottom Map Title & Avg Rounds */}
        <div className="absolute bottom-2.5 left-3.5 right-3.5 z-10 flex items-baseline justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-[24px] font-extrabold text-white uppercase tracking-wide leading-none group-hover:text-primary transition-colors truncate">
              {map.name}
            </h3>
            <span className="font-mono text-[11px] text-fg-dim flex items-center gap-1 mt-1 truncate">
              <MapPin className="w-3 h-3 text-primary flex-shrink-0" />
              {getLocalizedMapLocation(map.code, map.location, language)}
            </span>
          </div>

          <div className="font-mono text-[11px] text-right tabular-nums flex-shrink-0">
            <span className="text-muted-fg">{t.maps.avgRounds}: </span>
            <span className="text-white font-bold">{map.avgRounds}</span>
          </div>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-3.5 flex flex-col gap-3.5 w-full">
        {/* 3 Key Metrics Aligned in a Clean 1px-Divided Grid */}
        <div className="grid grid-cols-3 divide-x divide-border border border-border bg-card-alt/50 text-center font-mono tabular-nums">
          <div className="py-2 px-1.5">
            <span className="text-[10px] text-accent font-semibold uppercase tracking-wider block">
              {t.maps.triadPicked}
            </span>
            <div className="text-base font-extrabold text-white leading-tight mt-0.5">
              {map.picksCount}x
            </div>
            <div className="text-[11px] text-accent font-semibold">{map.pickRate}%</div>
          </div>

          <div className="py-2 px-1.5">
            <span className="text-[10px] text-primary font-semibold uppercase tracking-wider block">
              {t.maps.triadBanned}
            </span>
            <div className="text-base font-extrabold text-white leading-tight mt-0.5">
              {map.bansCount}x
            </div>
            <div className="text-[11px] text-primary font-semibold">{map.banRate}%</div>
          </div>

          <div className="py-2 px-1.5">
            <span className="text-[10px] text-[#eab308] font-semibold uppercase tracking-wider block">
              {t.maps.triadDecider}
            </span>
            <div className="text-base font-extrabold text-white leading-tight mt-0.5">
              {map.deciderCount}x
            </div>
            <div className="text-[11px] text-[#eab308] font-semibold">{map.deciderRate}%</div>
          </div>
        </div>

        {/* Single Clean Attack vs Defense Split Bar */}
        <div className="flex flex-col gap-1.5 tabular-nums">
          <div className="flex justify-between font-mono text-[11px] font-semibold">
            <span className="text-primary">
              {t.maps.atkSide} {map.atkWinRate}%
            </span>
            <span className="text-accent">
              {t.maps.defSide} {map.defWinRate}%
            </span>
          </div>
          <div className="h-1.5 bg-white/10 overflow-hidden flex">
            <div
              className="bg-primary h-full transition-all duration-300"
              style={{ width: `${map.atkWinRate}%` }}
            />
            <div
              className="bg-accent h-full transition-all duration-300"
              style={{ width: `${map.defWinRate}%` }}
            />
          </div>
        </div>

        {/* Team Specific Record (when a team is filtered) */}
        {teamRecord && (
          <div className="border-t border-border pt-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 truncate">
                <Target className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                {t.maps.teamVetoTitle.replace("{team}", teamRecord.teamName)}
              </span>
              <Badge variant={getPrefBadgeVariant(teamRecord.vetoPreference)} size="sm">
                {getPrefLabel(teamRecord.vetoPreference)}
              </Badge>
            </div>

            <div className="grid grid-cols-3 divide-x divide-border border border-border bg-card-alt/40 text-center font-mono tabular-nums">
              <div className="py-1.5 px-1">
                <span className="text-[10px] text-muted-fg uppercase block truncate">
                  {t.maps.ownPickWinRate}
                </span>
                <span className="text-xs font-bold text-accent block mt-0.5">
                  {teamRecord.ownPickWinRate}%
                </span>
              </div>

              <div className="py-1.5 px-1">
                <span className="text-[10px] text-muted-fg uppercase block truncate">
                  {t.maps.enemyPickWinRate}
                </span>
                <span className="text-xs font-bold text-fg block mt-0.5">
                  {teamRecord.enemyPickWinRate}%
                </span>
              </div>

              <div className="py-1.5 px-1">
                <span className="text-[10px] text-muted-fg uppercase block truncate">
                  {t.maps.deciderWinRate}
                </span>
                <span className="text-xs font-bold text-[#eab308] block mt-0.5">
                  {teamRecord.deciderWinRate}%
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Meta Agents & Action Footer */}
        <div className="flex items-center justify-between pt-2.5 border-t border-border">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[11px] text-muted-fg uppercase tracking-wider hidden sm:inline">
              META
            </span>
            <div className="flex items-center gap-1">
              {map.topAgents.slice(0, 4).map((agent) => (
                <div
                  key={agent.name}
                  className="w-6 h-6 rounded-sm overflow-hidden border border-border bg-card-alt flex items-center justify-center"
                  title={`${agent.name} (${agent.pickRate}%)`}
                >
                  <AssetImage
                    src={agent.iconUrl}
                    fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                    alt={agent.name}
                    className="w-full h-full object-cover"
                    fallbackClassName="rounded-xs"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1 font-display text-xs font-bold text-primary group-hover:text-white uppercase tracking-wider transition-colors">
            <span>{t.maps.openReport}</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </div>
        </div>
      </div>
    </button>
  );
}
