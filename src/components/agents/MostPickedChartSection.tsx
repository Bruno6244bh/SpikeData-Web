import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { getRoleColor, ROLE_COLORS } from "@/lib/constants";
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
  Tooltip as RechartsTooltip,
  Cell,
  LabelList,
} from "recharts";

interface MostPickedChartSectionProps {
  agentStats: AgentStatMetrics[];
}

export default function MostPickedChartSection({ agentStats }: MostPickedChartSectionProps) {
  const { t } = useLanguage();

  const sortedByPick = [...agentStats].sort((a, b) => b.pickRate - a.pickRate);
  const top10 = sortedByPick.slice(0, 10);
  const top3 = sortedByPick.slice(0, 3);

  // Custom Recharts Tooltip showing rich numerical hold/hover data
  const CustomChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data: AgentStatMetrics = payload[0].payload;
    const roleLabel = (t.roles as any)[data.role] || data.role;

    return (
      <div className="clip-card bg-card border-2 border-primary p-3 shadow-2xl max-w-[260px] font-mono text-xs fade-in z-50">
        <div className="flex items-center justify-between border-b border-border pb-1 mb-2">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: getRoleColor(data.role) }}
            />
            <span className="font-display text-[15px] font-black text-white uppercase">{data.name}</span>
          </div>
          <span className="text-xs text-muted-fg uppercase">{roleLabel}</span>
        </div>

        <div className="space-y-1.5 tabular-nums">
          <div className="flex justify-between">
            <span className="text-muted-fg">{t.agents.tipPickRate}</span>
            <span className="text-accent font-bold">{data.pickRate}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-fg">{t.agents.tipWinRate}</span>
            <span className="text-white font-bold">{data.winRate}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-fg">{t.agents.tipMatches}</span>
            <span className="text-fg font-bold">{data.totalMatches}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-fg">{t.agents.tipKd}</span>
            <span className="text-warn font-bold">{data.kdRatio}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-fg">{t.agents.tipAcs}</span>
            <span className="text-primary font-bold">{data.acs}</span>
          </div>
        </div>

        <div className="mt-2 pt-1 border-t border-border flex justify-between text-xs text-muted-fg tabular-nums">
          <span>ATK: {data.atkWinRate}%</span>
          <span>DEF: {data.defWinRate}%</span>
        </div>
      </div>
    );
  };

  const renderAgentFaceLabel = (props: any) => {
    const { x, y, width, index } = props;
    const agent = top10[index];
    if (!agent || typeof x !== "number" || typeof y !== "number" || typeof width !== "number") {
      return null;
    }

    const size = 26;
    const posX = x + width / 2 - size / 2;
    const posY = y - size - 8;

    return (
      <foreignObject
        key={`face-${agent.agentId || agent.name}-${index}`}
        x={posX}
        y={posY}
        width={size}
        height={size}
        className="overflow-visible pointer-events-none"
      >
        <div
          className="w-[26px] h-[26px] rounded-full overflow-hidden border-2 bg-card-alt flex items-center justify-center shadow-lg"
          style={{ borderColor: getRoleColor(agent.role) }}
        >
          <AssetImage
            src={agent.iconUrl}
            fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
            alt={agent.name}
            className="w-full h-full object-cover"
            fallbackMode="icon"
          />
        </div>
      </foreignObject>
    );
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top3.map((agent, index) => {
          const medalColors = ["#f5a623", "#e2e8f0", "#92400e"];
          const medalTextColors = ["#0c0d10", "#0c0d10", "#ffffff"];
          const medalLabels = [t.agents.firstPlace, t.agents.secondPlace, t.agents.thirdPlace];
          const roleLabel = (t.roles as any)[agent.role] || agent.role;

          return (
            <Card
              key={agent.agentId}
              variant="accent"
              interactive
              className="p-4 flex items-center gap-4 group"
            >
              <div className="relative z-10 w-16 h-16 rounded-full bg-card-alt border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                <AssetImage
                  src={agent.iconUrl}
                  fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                  alt={agent.name}
                  className="w-12 h-12 object-contain group-hover:scale-110 transition-transform"
                  fallbackClassName="w-full h-full rounded-full text-sm"
                />
              </div>

              <div className="flex-1 relative z-10">
                <div className="flex items-center justify-between gap-2">
                  <Badge color={medalColors[index]} textColor={medalTextColors[index]} size="sm">
                    {medalLabels[index]}
                  </Badge>
                  <span className="font-mono text-xs text-muted-fg">{roleLabel}</span>
                </div>
                <h4 className="font-display text-[22px] font-black text-white uppercase tracking-wide leading-tight group-hover:text-primary transition-colors mt-1">
                  {agent.name}
                </h4>
                <div className="flex items-center gap-3 mt-1 font-mono text-xs tabular-nums">
                  <div>
                    <span className="text-muted-fg">PICK: </span>
                    <span className="text-accent font-bold">{agent.pickRate}%</span>
                  </div>
                  <div>
                    <span className="text-muted-fg">WIN: </span>
                    <span className="text-white font-bold">{agent.winRate}%</span>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Main Visual Representation Chart Area */}
      <Card className="p-5 relative min-h-[380px] flex flex-col justify-between">
        {top10.length > 0 ? (
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10} margin={{ top: 38, right: 20, left: -20, bottom: 20 }}>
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
                  domain={[0, (dataMax: number) => Math.min(100, Math.max(80, Math.ceil((dataMax + 12) / 10) * 10))]}
                />
                <RechartsTooltip content={<CustomChartTooltip />} />
                <Bar dataKey="pickRate" radius={[4, 4, 0, 0]}>
                  <LabelList content={renderAgentFaceLabel} />
                  {top10.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getRoleColor(entry.role)}
                      className="transition-all duration-300 hover:opacity-80 cursor-pointer"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="w-full h-[320px] flex items-center justify-center font-mono text-muted-fg text-[13px]">
            {t.agents.noAgentsFound}
          </div>
        )}

        {/* Bottom Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border mt-2 font-mono text-xs text-muted-fg">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-white font-bold uppercase">{t.agents.legendTitle}</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ROLE_COLORS.Duelist }} />
              <span>{t.agents.legendDuelists}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ROLE_COLORS.Initiator }} />
              <span>{t.agents.legendInitiators}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ROLE_COLORS.Controller }} />
              <span>{t.agents.legendControllers}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: ROLE_COLORS.Sentinel }} />
              <span>{t.agents.legendSentinels}</span>
            </div>
          </div>

          <div>{t.agents.legendHint}</div>
        </div>
      </Card>
    </section>
  );
}
