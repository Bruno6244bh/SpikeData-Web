import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { getRoleColor } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Cell,
  LabelList,
} from "recharts";

interface MostPickedChartSectionProps {
  agentStats: AgentStatMetrics[];
}

export default function MostPickedChartSection({ agentStats }: MostPickedChartSectionProps) {
  const { t, language } = useLanguage();

  const sortedByPick = [...agentStats].sort((a, b) => b.pickRate - a.pickRate);
  const top10 = sortedByPick.slice(0, 10);
  const top3 = sortedByPick.slice(0, 3);

  const CustomChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data: AgentStatMetrics = payload[0].payload;
    const roleLabel = (t.roles as Record<string, string>)[data.role] || data.role;

    return (
      <div className="clip-card bg-card border border-primary/70 p-3 shadow-2xl min-w-[210px] font-mono text-xs fade-in z-50">
        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2 gap-3">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ backgroundColor: getRoleColor(data.role) }}
            />
            <span className="font-display text-[15px] font-extrabold text-white uppercase tracking-wide">
              {data.name}
            </span>
          </div>
          <span className="text-[11px] text-muted-fg uppercase">{roleLabel}</span>
        </div>

        <div className="space-y-1 tabular-nums">
          <div className="flex justify-between gap-4">
            <span className="text-muted-fg">{t.agents.tipPickRate}</span>
            <span className="text-primary font-bold">{data.pickRate}%</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-fg">{t.agents.tipWinRate}</span>
            <span className="text-accent font-bold">{data.winRate}%</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-fg">{t.agents.tipMatches}</span>
            <span className="text-fg font-semibold">{data.totalMatches}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-fg">{t.agents.tipKd}</span>
            <span className="text-fg font-semibold">{data.kdRatio}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-muted-fg">{t.agents.tipAcs}</span>
            <span className="text-fg font-semibold">{data.acs}</span>
          </div>
        </div>

        <div className="mt-2 pt-1.5 border-t border-border flex justify-between text-[11px] text-muted-fg tabular-nums">
          <span>ATK {data.atkWinRate}%</span>
          <span>DEF {data.defWinRate}%</span>
        </div>
      </div>
    );
  };

  // Clean agent icon + name rendered directly on the Y-axis
  const renderYAxisTick = (props: any) => {
    const { x, y, payload } = props;
    const index = top10.findIndex((a) => a.name === payload?.value);
    const agent = index >= 0 ? top10[index] : undefined;
    if (!agent) return null;

    const isTop3 = index < 3;

    return (
      <g transform={`translate(${x},${y})`}>
        <foreignObject x={-142} y={-13} width={136} height={26}>
          <div className="flex items-center justify-end gap-2 h-[26px] pr-1">
            <span
              className={`font-mono text-[11px] tabular-nums ${
                isTop3 ? "text-primary font-bold" : "text-muted-fg"
              }`}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span
              className={`font-display text-[13px] uppercase tracking-wider truncate ${
                isTop3 ? "text-white font-bold" : "text-fg-dim font-semibold"
              }`}
            >
              {agent.name}
            </span>
            <div
              className={`w-6 h-6 rounded-sm overflow-hidden border bg-card-alt flex-shrink-0 ${
                isTop3 ? "border-primary/60" : "border-border"
              }`}
            >
              <AssetImage
                src={agent.iconUrl}
                fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                alt={agent.name}
                className="w-full h-full object-cover"
                fallbackMode="icon"
              />
            </div>
          </div>
        </foreignObject>
      </g>
    );
  };

  const getBarFill = (index: number) => {
    if (index === 0) return "#ff4655";
    if (index === 1) return "rgba(255, 70, 85, 0.78)";
    if (index === 2) return "rgba(255, 70, 85, 0.58)";
    return "rgba(255, 255, 255, 0.14)";
  };

  return (
    <section className="flex flex-col gap-4">
      {/* Top 3 Podium Strip — compact tactical hierarchy */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {top3.map((agent, index) => {
          const medalLabels = [t.agents.firstPlace, t.agents.secondPlace, t.agents.thirdPlace];
          const roleLabel = (t.roles as Record<string, string>)[agent.role] || agent.role;
          const isLeader = index === 0;

          return (
            <Card
              key={agent.agentId}
              variant={isLeader ? "accent" : "default"}
              className="p-3.5 flex items-center gap-3.5 group hover:border-primary/60 transition-colors"
            >
              <div
                className={`relative w-12 h-12 rounded-sm bg-card-alt border flex items-center justify-center flex-shrink-0 overflow-hidden ${
                  isLeader ? "border-primary/60" : "border-border"
                }`}
              >
                <AssetImage
                  src={agent.iconUrl}
                  fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                  alt={agent.name}
                  className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
                  fallbackClassName="w-full h-full text-xs"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={isLeader ? "primary" : index === 1 ? "accent" : "neutral"} size="sm">
                    {medalLabels[index]}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-fg uppercase truncate">
                    {roleLabel}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-2 mt-1.5">
                  <h4 className="font-display text-[20px] font-extrabold text-white uppercase tracking-wide leading-none truncate">
                    {agent.name}
                  </h4>
                  <div className="flex items-center gap-2.5 font-mono text-xs tabular-nums flex-shrink-0">
                    <span className="text-primary font-bold">{agent.pickRate}%</span>
                    <span className="text-border">|</span>
                    <span className={agent.winRate >= 50 ? "text-accent font-semibold" : "text-fg-dim"}>
                      {agent.winRate}% WR
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Tactical Horizontal Pick Rate Chart */}
      <Card className="p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-1.5 h-5 bg-primary" />
            <h3 className="font-display text-[17px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
              {language === "pt" ? "Taxa de Escolha — Top 10" : "Pick Rate Distribution — Top 10"}
            </h3>
          </div>

          <div className="flex items-center gap-4 font-mono text-[11px] text-muted-fg">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-primary inline-block" />
              <span>{language === "pt" ? "Top 3 Meta" : "Top 3 Meta"}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-white/15 inline-block" />
              <span>{language === "pt" ? "Demais" : "Field"}</span>
            </span>
          </div>
        </div>

        {top10.length > 0 ? (
          <div className="w-full h-[330px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={top10}
                layout="vertical"
                margin={{ top: 6, right: 44, left: 112, bottom: 4 }}
                barCategoryGap="24%"
              >
                <CartesianGrid
                  stroke="rgba(255,255,255,0.05)"
                  horizontal={false}
                  vertical={true}
                />
                <XAxis
                  type="number"
                  stroke="#9aa2b8"
                  fontSize={11}
                  unit="%"
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  domain={[0, (dataMax: number) => Math.min(100, Math.max(40, Math.ceil((dataMax + 10) / 10) * 10))]}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={36}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tick={renderYAxisTick}
                />
                <RechartsTooltip
                  content={<CustomChartTooltip />}
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                />
                <Bar dataKey="pickRate" radius={[0, 2, 2, 0]} maxBarSize={20}>
                  <LabelList
                    dataKey="pickRate"
                    position="right"
                    formatter={(val: unknown) => `${val}%`}
                    style={{
                      fill: "#e2e5ef",
                      fontSize: 11,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontWeight: 600,
                    }}
                  />
                  {top10.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.agentId || index}`}
                      fill={getBarFill(index)}
                      className="transition-opacity duration-200 hover:opacity-85 cursor-pointer"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="w-full h-[280px] flex items-center justify-center font-mono text-muted-fg text-[13px]">
            {t.agents.noAgentsFound}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-border font-mono text-[11px] text-muted-fg">
          <span>{t.agents.legendHint}</span>
          <span className="tabular-nums">
            {top10.length} / {agentStats.length} {language === "pt" ? "agentes" : "agents"}
          </span>
        </div>
      </Card>
    </section>
  );
}
