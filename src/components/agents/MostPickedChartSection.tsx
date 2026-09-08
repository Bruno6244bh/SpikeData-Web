import { useState } from "react";
import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  Cell,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
} from "recharts";
import { BarChart3, PieChart as PieChartIcon, ListFilter } from "lucide-react";

interface MostPickedChartSectionProps {
  agentStats: AgentStatMetrics[];
}

export default function MostPickedChartSection({ agentStats }: MostPickedChartSectionProps) {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<"bar" | "radar" | "table">("bar");
  const [_hoveredAgent, setHoveredAgent] = useState<AgentStatMetrics | null>(null);

  const sortedByPick = [...agentStats].sort((a, b) => b.pickRate - a.pickRate);
  const top10 = sortedByPick.slice(0, 10);
  const top3 = sortedByPick.slice(0, 3);

  const getRoleColor = (role: string) => {
    switch (role) {
      case "Duelist":
        return "#ff7300";
      case "Initiator":
        return "#38bdf8";
      case "Controller":
        return "#a855f7";
      case "Sentinel":
        return "#facc15";
      default:
        return "#ff4655";
    }
  };

  // Custom Recharts Tooltip showing rich numerical hold/hover data
  const CustomChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data: AgentStatMetrics = payload[0].payload;
    const roleLabel = (t.roles as any)[data.role] || data.role;

    return (
      <div className="bg-card/95 border-2 border-primary p-3 shadow-2xl backdrop-blur-md rounded-xs max-w-[260px] font-mono text-[11px] animate-fade-in z-50">
        <div className="flex items-center justify-between border-b border-border pb-1 mb-2">
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: getRoleColor(data.role) }}
            />
            <span className="font-display text-[15px] font-black text-white uppercase">{data.name}</span>
          </div>
          <span className="text-[10px] text-muted-fg uppercase">{roleLabel}</span>
        </div>

        <div className="space-y-1.5">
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

        <div className="mt-2 pt-1 border-t border-border flex justify-between text-[9px] text-muted-fg">
          <span>ATK: {data.atkWinRate}%</span>
          <span>DEF: {data.defWinRate}%</span>
        </div>
      </div>
    );
  };

  return (
    <section className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-red pb-3">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-6 bg-accent" />
          <div>
            <h2 className="font-display text-[22px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
              {t.agents.chartTitle}
            </h2>
            <p className="font-mono text-[11px] text-muted-fg mt-1">
              {t.agents.chartSubtitle}
            </p>
          </div>
        </div>

        {/* View mode toggle tabs */}
        <div className="flex items-center bg-card border border-border p-1 gap-1">
          <button
            onClick={() => setViewMode("bar")}
            className={`clip-btn px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "bar" ? "bg-primary text-white" : "text-muted-fg hover:text-white"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t.agents.btnBar}</span>
          </button>

          <button
            onClick={() => setViewMode("radar")}
            className={`clip-btn px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "radar" ? "bg-primary text-white" : "text-muted-fg hover:text-white"
            }`}
          >
            <PieChartIcon className="w-3.5 h-3.5" />
            <span>{t.agents.btnRadar}</span>
          </button>

          <button
            onClick={() => setViewMode("table")}
            className={`clip-btn px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all cursor-pointer ${
              viewMode === "table" ? "bg-primary text-white" : "text-muted-fg hover:text-white"
            }`}
          >
            <ListFilter className="w-3.5 h-3.5" />
            <span>{t.agents.btnTable}</span>
          </button>
        </div>
      </div>

      {/* Top 3 Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top3.map((agent, index) => {
          const medalColors = ["#f5a623", "#e2e8f0", "#b45309"];
          const medalLabels = [t.agents.firstPlace, t.agents.secondPlace, t.agents.thirdPlace];
          const roleLabel = (t.roles as any)[agent.role] || agent.role;

          return (
            <div
              key={agent.agentId}
              onMouseEnter={() => setHoveredAgent(agent)}
              onMouseLeave={() => setHoveredAgent(null)}
              className="clip-card bg-card border border-border-red/40 p-4 relative overflow-hidden flex items-center gap-4 hover:border-primary transition-all duration-300 group cursor-pointer"
            >
              <div
                className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-15 pointer-events-none group-hover:opacity-35 transition-opacity"
                style={{ backgroundColor: getRoleColor(agent.role) }}
              />

              <div className="relative z-10 w-16 h-16 rounded-full bg-card-alt border border-border flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img
                  src={agent.iconUrl}
                  alt={agent.name}
                  className="w-12 h-12 object-contain group-hover:scale-110 transition-transform"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = getAgentCdnFallbackIcon(agent.name);
                  }}
                />
              </div>

              <div className="flex-1 relative z-10">
                <div className="flex items-center justify-between">
                  <span
                    className="font-mono text-[9px] font-bold px-2 py-0.5 rounded-xs uppercase tracking-widest text-black"
                    style={{ backgroundColor: medalColors[index] }}
                  >
                    {medalLabels[index]}
                  </span>
                  <span className="font-mono text-[10px] text-muted-fg">{roleLabel}</span>
                </div>
                <h4 className="font-display text-[22px] font-black text-white uppercase tracking-wide leading-tight group-hover:text-primary transition-colors">
                  {agent.name}
                </h4>
                <div className="flex items-center gap-3 mt-1 font-mono text-[11px]">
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
            </div>
          );
        })}
      </div>

      {/* Main Visual Representation Chart Area */}
      <div className="clip-card bg-card border border-border p-5 relative min-h-[380px] flex flex-col justify-between">
        {viewMode === "bar" && (
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={top10} margin={{ top: 20, right: 20, left: -20, bottom: 20 }}>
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
                />
                <RechartsTooltip content={<CustomChartTooltip />} />
                <Bar dataKey="pickRate" radius={[4, 4, 0, 0]}>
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
        )}

        {viewMode === "radar" && (
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={top10.slice(0, 7)}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="name" stroke="#e2e5ef" fontSize={12} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#7a839a" fontSize={10} />
                <Radar
                  name="Pick Rate %"
                  dataKey="pickRate"
                  stroke="#ff4655"
                  fill="#ff4655"
                  fillOpacity={0.4}
                />
                <Radar
                  name="Win Rate %"
                  dataKey="winRate"
                  stroke="#00d4aa"
                  fill="#00d4aa"
                  fillOpacity={0.3}
                />
                <RechartsTooltip content={<CustomChartTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {viewMode === "table" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-[12px]">
              <thead>
                <tr className="border-b border-border text-muted-fg text-[10px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">{t.agents.thRank}</th>
                  <th className="py-2.5 px-3">{t.agents.thAgent}</th>
                  <th className="py-2.5 px-3">{t.agents.thRole}</th>
                  <th className="py-2.5 px-3">{t.agents.thPick}</th>
                  <th className="py-2.5 px-3">{t.agents.thWin}</th>
                  <th className="py-2.5 px-3">{t.agents.thKd}</th>
                  <th className="py-2.5 px-3">{t.agents.thAcs}</th>
                  <th className="py-2.5 px-3 text-right">{t.agents.thTopPlayer}</th>
                </tr>
              </thead>
              <tbody>
                {sortedByPick.map((agent, idx) => (
                  <tr
                    key={agent.agentId}
                    onMouseEnter={() => setHoveredAgent(agent)}
                    onMouseLeave={() => setHoveredAgent(null)}
                    className="border-b border-border/40 hover:bg-primary/5 transition-colors row-hover cursor-pointer"
                  >
                    <td className="py-2.5 px-3 font-bold text-muted-fg">{idx + 1}</td>
                    <td className="py-2.5 px-3 font-display font-extrabold text-[15px] text-white uppercase flex items-center gap-2">
                      <img
                        src={agent.iconUrl}
                        alt={agent.name}
                        className="w-6 h-6 object-contain"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          const fallback = getAgentCdnFallbackIcon(agent.name);
                          if (target.src !== fallback) {
                            target.src = fallback;
                          } else {
                            target.onerror = null;
                          }
                        }}
                      />
                      <span>{agent.name}</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className="px-2 py-0.5 clip-badge text-[9px] font-bold text-white uppercase"
                        style={{ backgroundColor: getRoleColor(agent.role) }}
                      >
                        {(t.roles as any)[agent.role] || agent.role}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-accent font-bold">{agent.pickRate}%</td>
                    <td className="py-2.5 px-3 text-white font-bold">{agent.winRate}%</td>
                    <td className="py-2.5 px-3 text-warn font-bold">{agent.kdRatio}</td>
                    <td className="py-2.5 px-3 text-fg">{agent.acs}</td>
                    <td className="py-2.5 px-3 text-right text-primary font-bold">{agent.topPlayer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bottom Legend */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border mt-2 font-mono text-[10px] text-muted-fg">
          <div className="flex items-center gap-4">
            <span className="text-white font-bold uppercase">{t.agents.legendTitle}</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff7300]" />
              <span>{t.agents.legendDuelists}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
              <span>{t.agents.legendInitiators}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#a855f7]" />
              <span>{t.agents.legendControllers}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#facc15]" />
              <span>{t.agents.legendSentinels}</span>
            </div>
          </div>

          <div>{t.agents.legendHint}</div>
        </div>
      </div>
    </section>
  );
}
