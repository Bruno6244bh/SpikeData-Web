import { useState } from "react";
import type { MapMetrics } from "@/api/mockMapsData";
import { useLanguage } from "@/context/LanguageContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
} from "recharts";
import { CheckCircle2, Ban, Scale, Trophy, SlidersHorizontal } from "lucide-react";

interface MapPickBanChartSectionProps {
  maps: MapMetrics[];
  onSelectMap?: (map: MapMetrics) => void;
}

export default function MapPickBanChartSection({ maps, onSelectMap }: MapPickBanChartSectionProps) {
  const { t } = useLanguage();

  // Interactive toggle checkboxes for columns
  const [showPicks, setShowPicks] = useState<boolean>(true);
  const [showBans, setShowBans] = useState<boolean>(true);
  const [showDeciders, setShowDeciders] = useState<boolean>(true);

  const hasAnyColumn = showPicks || showBans || showDeciders;

  // Custom Tooltip for Recharts
  const CustomChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data: MapMetrics = payload[0].payload;

    return (
      <div className="bg-card/95 border-2 border-primary p-3 shadow-2xl backdrop-blur-md rounded-xs max-w-[280px] font-mono text-[11px] animate-fade-in z-50">
        <div className="flex items-center justify-between border-b border-border pb-1 mb-2">
          <span className="font-display text-[15px] font-black text-white uppercase">{data.name}</span>
          <span className="text-[10px] text-muted-fg uppercase">{data.location}</span>
        </div>

        <div className="space-y-1.5">
          {showPicks && (
            <div className="flex justify-between items-center">
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> {t.maps.triadPicked}:
              </span>
              <span className="text-white font-bold">
                {data.picksCount}x <span className="text-emerald-400 font-extrabold">({data.pickRate}%)</span>
              </span>
            </div>
          )}

          {showBans && (
            <div className="flex justify-between items-center">
              <span className="text-red-400 flex items-center gap-1">
                <Ban className="w-3 h-3" /> {t.maps.triadBanned}:
              </span>
              <span className="text-white font-bold">
                {data.bansCount}x <span className="text-red-400 font-extrabold">({data.banRate}%)</span>
              </span>
            </div>
          )}

          {showDeciders && (
            <div className="flex justify-between items-center">
              <span className="text-amber-400 flex items-center gap-1">
                <Scale className="w-3 h-3" /> {t.maps.triadDecider}:
              </span>
              <span className="text-white font-bold">
                {data.deciderCount}x <span className="text-amber-400 font-extrabold">({data.deciderRate}%)</span>
              </span>
            </div>
          )}

          <div className="flex justify-between items-center pt-1 border-t border-border">
            <span className="text-muted-fg">{t.maps.kpiContestRate}:</span>
            <span className="text-primary font-bold">{data.contestRate}%</span>
          </div>
        </div>

        <div className="mt-2 pt-1 border-t border-border flex justify-between text-[9px] text-muted-fg">
          <span>ATK: {data.atkWinRate}%</span>
          <span>DEF: {data.defWinRate}%</span>
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Main Bar Chart Container */}
      <div className="clip-card bg-card border border-border p-5 relative min-h-[380px] flex flex-col justify-between shadow-xl">
        {/* Header with Title & Interactive Column Checkboxes */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 border-b border-border pb-3 mb-4">
          <div>
            <h3 className="font-display text-[16px] font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" />
              {t.maps.chartTitle}
            </h3>
            <p className="font-mono text-[11px] text-muted-fg">
              {t.maps.chartSubtitle}
            </p>
          </div>

          {/* Interactive Checkbox Filters */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
            <span className="text-muted-fg text-[10px] uppercase tracking-wider flex items-center gap-1 mr-1">
              <SlidersHorizontal className="w-3 h-3 text-primary" /> Comparar:
            </span>

            {/* Checkbox: Picks */}
            <label
              className={`clip-btn flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-bold uppercase transition-all duration-200 cursor-pointer select-none ${
                showPicks
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/60 shadow-sm shadow-emerald-500/20"
                  : "bg-card-alt text-muted-fg border border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showPicks}
                onChange={(e) => setShowPicks(e.target.checked)}
                className="w-3.5 h-3.5 accent-emerald-500 rounded cursor-pointer"
              />
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.maps.triadPicked} (%)</span>
            </label>

            {/* Checkbox: Bans */}
            <label
              className={`clip-btn flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-bold uppercase transition-all duration-200 cursor-pointer select-none ${
                showBans
                  ? "bg-red-500/20 text-red-400 border border-red-500/60 shadow-sm shadow-red-500/20"
                  : "bg-card-alt text-muted-fg border border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showBans}
                onChange={(e) => setShowBans(e.target.checked)}
                className="w-3.5 h-3.5 accent-red-500 rounded cursor-pointer"
              />
              <Ban className="w-3.5 h-3.5 text-red-400" />
              <span>{t.maps.triadBanned} (%)</span>
            </label>

            {/* Checkbox: Deciders */}
            <label
              className={`clip-btn flex items-center gap-2 px-2.5 py-1.5 text-[11px] font-bold uppercase transition-all duration-200 cursor-pointer select-none ${
                showDeciders
                  ? "bg-amber-500/20 text-amber-400 border border-amber-500/60 shadow-sm shadow-amber-500/20"
                  : "bg-card-alt text-muted-fg border border-border opacity-60 hover:opacity-100"
              }`}
            >
              <input
                type="checkbox"
                checked={showDeciders}
                onChange={(e) => setShowDeciders(e.target.checked)}
                className="w-3.5 h-3.5 accent-amber-500 rounded cursor-pointer"
              />
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span>{t.maps.triadDecider} (%)</span>
            </label>
          </div>
        </div>

        {/* Chart Content */}
        {maps.length > 0 && hasAnyColumn ? (
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={maps}
                margin={{ top: 10, right: 20, left: -20, bottom: 20 }}
                onClick={(e: any) => {
                  if (e && e.activePayload && e.activePayload[0] && onSelectMap) {
                    onSelectMap(e.activePayload[0].payload);
                  }
                }}
              >
                <XAxis
                  dataKey="name"
                  stroke="#7a839a"
                  fontSize={12}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                />
                <YAxis
                  stroke="#7a839a"
                  fontSize={11}
                  unit="%"
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.1)" }}
                  domain={[0, (dataMax: number) => Math.min(100, Math.ceil((dataMax + 10) / 10) * 10)]}
                />
                <RechartsTooltip content={<CustomChartTooltip />} />
                {showPicks && (
                  <Bar dataKey="pickRate" name={t.maps.triadPicked} fill="#10b981" radius={[3, 3, 0, 0]} />
                )}
                {showBans && (
                  <Bar dataKey="banRate" name={t.maps.triadBanned} fill="#ff4655" radius={[3, 3, 0, 0]} />
                )}
                {showDeciders && (
                  <Bar dataKey="deciderRate" name={t.maps.triadDecider} fill="#f59e0b" radius={[3, 3, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="w-full h-[320px] flex items-center justify-center font-mono text-muted-fg text-[13px]">
            {!hasAnyColumn
              ? "Selecione ao menos uma métrica acima (Picks, Bans ou Deciders) para visualizar o gráfico."
              : t.maps.emptyTitle}
          </div>
        )}
      </div>
    </section>
  );
}
