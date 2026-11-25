import { AlertTriangle, RefreshCw } from "lucide-react";
import { useWeeklyMostPlayed } from "@/api/hooks/useStats";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import { getMapImageUrl, getMapCdnFallbackSplash } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import AssetImage from "@/components/ui/AssetImage";

export default function TopMapWeek() {
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useWeeklyMostPlayed();

  if (isLoading) {
    return (
      <div className="bg-card border border-border p-4">
        <Skeleton className="h-4 w-32 mb-2.5" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="clip-card bg-card border border-border-red p-4 space-y-2.5" role="alert">
        <div className="flex items-center gap-2 font-display text-xs tracking-[0.14em] uppercase text-primary font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t.topMapWeek.title}</span>
        </div>
        <p className="text-xs text-muted-fg font-mono">{t.common.sectionErrorTitle}</p>
        <Button variant="primary" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.common.retry}</span>
        </Button>
      </div>
    );
  }

  const mapData = data?.most_played_map;
  if (!mapData || !mapData.map) {
    return (
      <div className="bg-card border border-border p-4">
        <div className="font-display text-xs tracking-[0.14em] uppercase text-muted-fg mb-2.5">
          {t.topMapWeek.title}
        </div>
        <div className="text-xs text-muted-fg font-mono">{t.topMapWeek.noData}</div>
      </div>
    );
  }

  const vmap = mapData.map;
  const initialMapImage = getMapImageUrl(vmap.code || vmap.name);
  const matchWord = mapData.times_played === 1 ? t.topMapWeek.match : t.topMapWeek.matches;

  return (
    <div className="relative overflow-hidden bg-card border border-border p-4">
      {/* Background Map Image */}
      <AssetImage
        src={initialMapImage}
        fallbackSrc={getMapCdnFallbackSplash(vmap.code || vmap.name)}
        alt={vmap.name}
        className="absolute inset-0 w-full h-full object-cover object-center opacity-25 pointer-events-none select-none"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-card/80 via-transparent to-card/40 pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        <div className="font-display text-xs tracking-[0.14em] uppercase text-muted-fg mb-2.5">
          {t.topMapWeek.title}
        </div>
        <div className="flex items-center justify-between">
          <div>
            <div className="font-display text-[22px] font-extrabold text-white leading-none">{vmap.name}</div>
            <div className="font-mono text-xs text-muted-fg mt-1">
              {mapData.times_played} {matchWord}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-[24px] font-extrabold text-white leading-none">{mapData.pick_rate.toFixed(1)}%</div>
            <div className="font-mono text-xs text-muted-fg mt-1">{t.topMapWeek.pickRate}</div>
          </div>
        </div>
        <div className="stat-bar-track mt-3">
          <div className="bg-accent h-full rounded-sm" style={{ width: `${Math.min(100, mapData.pick_rate)}%` }} />
        </div>
        <div className="flex justify-between mt-1.5">
          <div className="font-mono text-xs text-muted-fg">{t.topMapWeek.totalMaps} {data?.total_maps ?? 0}</div>
          <div className="font-mono text-xs text-accent">Pick Rate: {mapData.pick_rate.toFixed(1)}%</div>
        </div>
      </div>
    </div>
  );
}

