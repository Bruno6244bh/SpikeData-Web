import type { MapsStatsSummary } from "@/api/hooks/useMapsStats";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { CheckCircle2, Ban, Scale } from "lucide-react";

interface MapStatsSummaryProps {
  summary: MapsStatsSummary;
}

export default function MapStatsSummary({ summary }: MapStatsSummaryProps) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
      {/* KPI 1: Most Picked Map */}
      <Card padding="sm" className="p-4 hover:border-accent/60 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs font-bold text-muted-fg uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
            {t.maps.kpiMostPicked}
          </span>
          <Badge variant="accent" size="sm">
            PICK
          </Badge>
        </div>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostPickedMap ? summary.mostPickedMap.name : "—"}
          </span>
          {summary.mostPickedMap && (
            <span className="font-mono text-[16px] font-extrabold text-accent">
              {summary.mostPickedMap.pickRate}%
            </span>
          )}
        </div>
        <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
          {summary.mostPickedMap ? `${summary.mostPickedMap.picksCount} ${t.maps.picksUnit}` : "—"}
        </div>
      </Card>

      {/* KPI 2: Most Banned Map */}
      <Card padding="sm" className="p-4 hover:border-primary/60 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs font-bold text-muted-fg uppercase tracking-wider flex items-center gap-1.5">
            <Ban className="w-3.5 h-3.5 text-primary" />
            {t.maps.kpiMostBanned}
          </span>
          <Badge variant="primary" size="sm">
            BAN
          </Badge>
        </div>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostBannedMap ? summary.mostBannedMap.name : "—"}
          </span>
          {summary.mostBannedMap && (
            <span className="font-mono text-[16px] font-extrabold text-primary">
              {summary.mostBannedMap.banRate}%
            </span>
          )}
        </div>
        <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
          {summary.mostBannedMap ? `${summary.mostBannedMap.bansCount} ${t.maps.bansUnit}` : "—"}
        </div>
      </Card>

      {/* KPI 3: Most Left as Decider */}
      <Card padding="sm" className="p-4 hover:border-warn/60 transition-colors">
        <div className="flex items-center justify-between mb-2">
          <span className="font-mono text-xs font-bold text-muted-fg uppercase tracking-wider flex items-center gap-1.5">
            <Scale className="w-3.5 h-3.5 text-warn" />
            {t.maps.kpiMostDecider}
          </span>
          <Badge variant="warn" size="sm">
            DECIDER
          </Badge>
        </div>
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="font-display text-[26px] font-black text-white uppercase tracking-wide">
            {summary.mostDeciderMap ? summary.mostDeciderMap.name : "—"}
          </span>
          {summary.mostDeciderMap && (
            <span className="font-mono text-[16px] font-extrabold text-warn">
              {summary.mostDeciderMap.deciderCount}x
            </span>
          )}
        </div>
        <div className="font-mono text-xs text-muted-fg mt-1 tabular-nums">
          {summary.mostDeciderMap ? t.maps.deciderSeriesPct.replace("{rate}", String(summary.mostDeciderMap.deciderRate)) : "—"}
        </div>
      </Card>
    </div>
  );
}
