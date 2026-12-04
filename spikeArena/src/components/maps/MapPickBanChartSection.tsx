import { useMemo, useState } from "react";
import type { MapMetrics } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from "recharts";
import { CheckCircle2, Ban, Scale, Trophy, SlidersHorizontal } from "lucide-react";

interface MapPickBanChartSectionProps {
  maps: MapMetrics[];
  onSelectMap?: (map: MapMetrics) => void;
}

export default function MapPickBanChartSection({ maps, onSelectMap }: MapPickBanChartSectionProps) {
  const { t, language } = useLanguage();

  const [showPicks, setShowPicks] = useState<boolean>(true);
  const [showBans, setShowBans] = useState<boolean>(true);
  const [showDeciders, setShowDeciders] = useState<boolean>(true);

  const hasAnyColumn = showPicks || showBans || showDeciders;

  // Filter out maps with 0 veto activity to eliminate empty trailing chart space
  const { activeMaps, inactiveCount } = useMemo(() => {
    const active = maps.filter(
      (m) => m.picksCount + m.bansCount + m.deciderCount > 0
    );
    return {
      activeMaps: active,
      inactiveCount: Math.max(0, maps.length - active.length),
    };
  }, [maps]);

  const CustomChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data: MapMetrics = payload[0].payload;

    return (
      <div className="clip-card bg-card border border-primary/70 p-3 shadow-2xl min-w-[230px] font-mono text-xs fade-in z-50">
        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2 gap-3">
          <span className="font-display text-[15px] font-extrabold text-white uppercase tracking-wide">
            {data.name}
          </span>
          <span className="text-[11px] text-muted-fg uppercase">{data.location}</span>
        </div>

        <div className="space-y-1 tabular-nums">
          {showPicks && (
            <div className="flex justify-between items-center gap-4">
              <span className="text-accent flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {t.maps.triadPicked}
              </span>
              <span className="text-white font-bold">
                {data.picksCount}x <span className="text-accent">({data.pickRate}%)</span>
              </span>
            </div>
          )}

          {showBans && (
            <div className="flex justify-between items-center gap-4">
              <span className="text-primary flex items-center gap-1">
                <Ban className="w-3 h-3" /> {t.maps.triadBanned}
              </span>
              <span className="text-white font-bold">
                {data.bansCount}x <span className="text-primary">({data.banRate}%)</span>
              </span>
            </div>
          )}

          {showDeciders && (
            <div className="flex justify-between items-center gap-4">
              <span className="text-[#eab308] flex items-center gap-1">
                <Scale className="w-3 h-3" /> {t.maps.triadDecider}
              </span>
              <span className="text-white font-bold">
                {data.deciderCount}x <span className="text-[#eab308]">({data.deciderRate}%)</span>
              </span>
            </div>
          )}

          <div className="flex justify-between items-center pt-1.5 border-t border-border">
            <span className="text-muted-fg">{t.maps.kpiContestRate}</span>
            <span className="text-fg font-bold">{data.contestRate}%</span>
          </div>
        </div>

        <div className="mt-1.5 pt-1.5 border-t border-border flex justify-between text-[11px] text-muted-fg tabular-nums">
          <span>ATK {data.atkWinRate}%</span>
          <span>DEF {data.defWinRate}%</span>
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col gap-4">
      <Card className="p-4 sm:p-5 relative flex flex-col justify-between">
        {/* Header with Title & Interactive Column Checkboxes */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-border pb-3 mb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Trophy className="w-4 h-4 text-primary" />
              <h3 className="font-display text-[17px] font-extrabold text-white uppercase tracking-wider leading-none">
                {t.maps.chartTitle}
              </h3>
              {inactiveCount > 0 && (
                <span className="font-mono text-[11px] text-muted-fg border border-border bg-card-alt px-2 py-0.5">
                  {inactiveCount} {language === "pt" ? "sem amostra ocultos" : "0-match hidden"}
                </span>
              )}
            </div>
            <p className="font-mono text-xs text-muted-fg mt-1">
              {t.maps.chartSubtitle}
            </p>
          </div>

          {/* Interactive Checkbox Filters */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-muted-fg text-[11px] uppercase tracking-wider flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3 h-3 text-primary" /> {t.maps.compareLabel}
            </span>

            <label
              className={`clip-btn flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold uppercase transition-colors cursor-pointer select-none border ${
                showPicks
                  ? "bg-accent/15 text-accent border-accent/50"
                  : "bg-card-alt text-muted-fg border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showPicks}
                onChange={(e) => setShowPicks(e.target.checked)}
                className="sr-only"
              />
              <span className="w-2 h-2 bg-accent inline-block" />
              <span>{t.maps.triadPicked} (%)</span>
            </label>

            <label
              className={`clip-btn flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold uppercase transition-colors cursor-pointer select-none border ${
                showBans
                  ? "bg-primary/15 text-primary border-primary/50"
                  : "bg-card-alt text-muted-fg border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showBans}
                onChange={(e) => setShowBans(e.target.checked)}
                className="sr-only"
              />
              <span className="w-2 h-2 bg-primary inline-block" />
              <span>{t.maps.triadBanned} (%)</span>
            </label>

            <label
              className={`clip-btn flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold uppercase transition-colors cursor-pointer select-none border ${
                showDeciders
                  ? "bg-[#eab308]/15 text-[#eab308] border-[#eab308]/50"
                  : "bg-card-alt text-muted-fg border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showDeciders}
                onChange={(e) => setShowDeciders(e.target.checked)}
                className="sr-only"
              />
              <span className="w-2 h-2 bg-[#eab308]/80 inline-block" />
              <span>{t.maps.triadDecider} (%)</span>
            </label>
          </div>
        </div>

        {/* Chart Content */}
        {activeMaps.length > 0 && hasAnyColumn ? (
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeMaps}
                margin={{ top: 8, right: 16, left: -18, bottom: 12 }}
                barCategoryGap="22%"
                onClick={(e: any) => {
                  if (e && e.activePayload && e.activePayload[0] && onSelectMap) {
                    onSelectMap(e.activePayload[0].payload);
                  }
                }}
              >
                <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#9aa2b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                />
                <YAxis
                  stroke="#9aa2b8"
                  fontSize={11}
                  unit="%"
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  domain={[0, (dataMax: number) => Math.min(100, Math.max(20, Math.ceil((dataMax + 10) / 10) * 10))]}
                />
                <RechartsTooltip
                  content={<CustomChartTooltip />}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                {showPicks && (
                  <Bar
                    dataKey="pickRate"
                    name={t.maps.triadPicked}
                    fill="#00d4aa"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={22}
                  />
                )}
                {showBans && (
                  <Bar
                    dataKey="banRate"
                    name={t.maps.triadBanned}
                    fill="#ff4655"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={22}
                  />
                )}
                {showDeciders && (
                  <Bar
                    dataKey="deciderRate"
                    name={t.maps.triadDecider}
                    fill="rgba(234, 179, 8, 0.78)"
                    radius={[2, 2, 0, 0]}
                    maxBarSize={22}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="w-full h-[280px] flex items-center justify-center font-mono text-muted-fg text-[13px]">
            {!hasAnyColumn ? t.maps.chartEmptyMetric : t.maps.emptyTitle}
          </div>
        )}
      </Card>
    </section>
  );
}
