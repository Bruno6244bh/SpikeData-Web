import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";
import { MOCK_PATCH_NOTES } from "@/api/mockPatchesData";
import { useAgentPickRateHistory } from "@/api/hooks/useAgentPickRateHistory";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentPatchNoteResponse, PaginatedResponse } from "@/api/types";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_COLORS } from "@/lib/constants";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import {
  TrendingUp,
  TrendingDown,
  Check,
  Search,
  RotateCcw,
  Info,
} from "lucide-react";

const AGENT_ROLE_MAP: Record<
  string,
  { role: "Duelist" | "Initiator" | "Controller" | "Sentinel"; color: string }
> = {
  Jett: { role: "Duelist", color: "#ff4655" },
  Reyna: { role: "Duelist", color: "#fb7185" },
  Raze: { role: "Duelist", color: "#f87171" },
  Phoenix: { role: "Duelist", color: "#fca5a5" },
  Neon: { role: "Duelist", color: "#e2e5ef" },
  Yoru: { role: "Duelist", color: "#cbd5e1" },
  Iso: { role: "Duelist", color: "#fda4af" },

  Sova: { role: "Initiator", color: "#eab308" },
  Breach: { role: "Initiator", color: "#f5a623" },
  Skye: { role: "Initiator", color: "#84cc16" },
  Fade: { role: "Initiator", color: "#9aa2b8" },
  Gekko: { role: "Initiator", color: "#a3e635" },
  "KAY/O": { role: "Initiator", color: "#b6bdd3" },

  Omen: { role: "Controller", color: "#38bdf8" },
  Viper: { role: "Controller", color: "#00d4aa" },
  Brimstone: { role: "Controller", color: "#facc15" },
  Astra: { role: "Controller", color: "#7dd3fc" },
  Harbor: { role: "Controller", color: "#2dd4bf" },
  Clove: { role: "Controller", color: "#5eead4" },

  Killjoy: { role: "Sentinel", color: "#00d4aa" },
  Cypher: { role: "Sentinel", color: "#eab308" },
  Sage: { role: "Sentinel", color: "#2dd4bf" },
  Chamber: { role: "Sentinel", color: "#f5a623" },
  Deadlock: { role: "Sentinel", color: "#cbd5e1" },
  Vyse: { role: "Sentinel", color: "#9aa2b8" },
};

const ALL_AGENTS_LIST = Object.keys(AGENT_ROLE_MAP);

interface PatchPickRateChartProps {
  onOpenPatchModal?: (patch: string) => void;
}

export default function PatchPickRateChart({ onOpenPatchModal }: PatchPickRateChartProps) {
  const { t, language } = useLanguage();
  const [selectedAgents, setSelectedAgents] = useState<string[]>([
    "Jett",
    "Reyna",
    "Omen",
    "Viper",
  ]);
  const [search, setSearch] = useState("");
  const [activeRoleFilter, setActiveRoleFilter] = useState<string>("all");

  const { data: timelineData, timelinePoints } = useAgentPickRateHistory(selectedAgents);

  const { data: allNotesData } = useQuery<PaginatedResponse<AgentPatchNoteResponse>>({
    queryKey: ["patch-notes-events"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/patches", { params: { page_size: 100 } });
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const patchEventsMap = useMemo(() => {
    const map = new Map<string, Array<{ change_type: string; ability: string | null }>>();
    const notes = allNotesData?.items?.length ? allNotesData.items : MOCK_PATCH_NOTES;
    notes.forEach((note) => {
      const key = `${note.patch}-${note.agent.toLowerCase()}`;
      const existing = map.get(key) || [];
      existing.push({ change_type: note.change_type, ability: note.ability });
      map.set(key, existing);
    });
    return map;
  }, [allNotesData]);

  const toggleAgent = (agent: string) => {
    setSelectedAgents((prev) =>
      prev.includes(agent) ? prev.filter((a) => a !== agent) : [...prev, agent]
    );
  };

  const selectByRole = (role: string) => {
    setActiveRoleFilter(role);
    if (role === "all") {
      setSelectedAgents(["Jett", "Reyna", "Omen", "Viper"]);
      return;
    }
    const agentsInRole = ALL_AGENTS_LIST.filter(
      (ag) => AGENT_ROLE_MAP[ag]?.role.toLowerCase() === role.toLowerCase()
    );
    setSelectedAgents(agentsInRole);
  };

  const selectAll = () => {
    setSelectedAgents([...ALL_AGENTS_LIST]);
    setActiveRoleFilter("all");
  };

  const clearAll = () => {
    setSelectedAgents([]);
  };

  const filteredAgentsList = useMemo(() => {
    return ALL_AGENTS_LIST.filter((ag) => {
      const matchesSearch = ag.toLowerCase().includes(search.trim().toLowerCase());
      const matchesRole =
        activeRoleFilter === "all" ||
        AGENT_ROLE_MAP[ag]?.role.toLowerCase() === activeRoleFilter.toLowerCase();
      return matchesSearch && matchesRole;
    });
  }, [search, activeRoleFilter]);

  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    const patchPoint = timelinePoints.find((p) => p.label === label || p.patch === label);

    return (
      <div className="clip-card bg-card border border-primary/70 p-3 shadow-2xl min-w-[230px] max-w-[320px] font-mono text-xs z-50 fade-in">
        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2 gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-display text-sm font-extrabold text-white uppercase tracking-wide">
              Patch {label}
            </span>
          </div>
          {patchPoint?.date && (
            <span className="text-[11px] text-muted-fg">{patchPoint.date}</span>
          )}
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1 tabular-nums">
          {payload.map((entry: any) => {
            const agentName = entry.name;
            const pickRate = entry.value;
            const color = entry.color || AGENT_ROLE_MAP[agentName]?.color || "#ff4655";

            const rawPatch = String(label).replace(/^v/, "");
            const eventKey = `${rawPatch}-${agentName.toLowerCase()}`;
            const events = patchEventsMap.get(eventKey);

            return (
              <div key={agentName} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-white font-semibold truncate">{agentName}</span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="font-bold text-accent">
                    {pickRate != null ? `${pickRate}%` : "—"}
                  </span>

                  {events && events.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 border ${
                        events[0].change_type === "Buff"
                          ? "bg-accent-dim text-accent border-accent/40"
                          : events[0].change_type === "Nerf"
                          ? "bg-primary-dim text-primary border-border-red"
                          : "bg-card-alt text-fg-dim border-border"
                      }`}
                    >
                      {events[0].change_type === "Buff" ? (
                        <TrendingUp className="w-2.5 h-2.5" />
                      ) : (
                        <TrendingDown className="w-2.5 h-2.5" />
                      )}
                      {events[0].change_type}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <Card className="p-4 sm:p-5 space-y-4">
      {/* Title & Role Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-border pb-3.5">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-wide uppercase leading-none">
            {t.patches.chartTitle}
          </h2>
          <p className="font-mono text-xs text-muted-fg mt-1">
            {t.patches.chartSubtitle}
          </p>
        </div>

        {/* Role Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => selectByRole("all")}
            className={`px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider clip-badge border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
              activeRoleFilter === "all"
                ? "bg-[var(--color-primary-btn)] text-white border-primary"
                : "bg-card-alt border-border text-fg-dim hover:text-white hover:border-primary/60"
            }`}
          >
            {t.roles.all}
          </button>
          {(
            [
              { key: "duelist", role: "Duelist" as const, label: t.roles.Duelists },
              { key: "initiator", role: "Initiator" as const, label: t.roles.Initiators },
              { key: "controller", role: "Controller" as const, label: t.roles.Controllers },
              { key: "sentinel", role: "Sentinel" as const, label: t.roles.Sentinels },
            ] as const
          ).map(({ key, role, label }) => {
            const isActive = activeRoleFilter === key;
            const roleColor = ROLE_COLORS[role];
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectByRole(key)}
                className={`px-3 py-1.5 text-xs font-display font-bold uppercase tracking-wider clip-badge border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "font-extrabold text-background"
                    : "bg-card-alt border-border text-fg-dim hover:text-white"
                }`}
                style={
                  isActive
                    ? { backgroundColor: roleColor, borderColor: roleColor }
                    : { borderColor: `${roleColor}35` }
                }
              >
                {label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={clearAll}
            title={t.patches.clearAllTooltip}
            aria-label={t.patches.clearAllTooltip}
            className="p-1.5 clip-badge bg-card-alt border border-border text-muted-fg hover:text-primary hover:border-primary/60 transition-colors ml-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Layout: Compact Agent Selector Sidebar + Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        {/* Compact Agent Selection Sidebar */}
        <div className="min-w-0 bg-card-alt/50 border border-border flex flex-col max-h-[490px]">
          <div className="p-3 border-b border-border space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white uppercase font-display tracking-wider">
                {t.nav.agents} ({selectedAgents.length}/{ALL_AGENTS_LIST.length})
              </span>
              <button
                type="button"
                onClick={selectAll}
                className="text-[11px] text-primary hover:underline font-mono cursor-pointer"
              >
                {t.patches.selectAll}
              </button>
            </div>

            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-fg pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.patches.searchAgentPlaceholder}
                className="w-full h-8 bg-background border border-border pl-8 pr-2.5 text-xs font-mono text-white placeholder-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
              />
            </div>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-border/60">
            {(
              [
                { role: "Duelist" as const, label: t.roles.Duelists },
                { role: "Initiator" as const, label: t.roles.Initiators },
                { role: "Controller" as const, label: t.roles.Controllers },
                { role: "Sentinel" as const, label: t.roles.Sentinels },
              ] as const
            ).map(({ role, label }) => {
              const groupAgents = filteredAgentsList.filter(
                (name) => AGENT_ROLE_MAP[name]?.role === role
              );
              if (groupAgents.length === 0) return null;
              const roleColor = ROLE_COLORS[role];

              return (
                <div key={role} className="py-1.5">
                  <div className="flex items-center justify-between px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider">
                    <span className="inline-flex items-center gap-1.5" style={{ color: roleColor }}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: roleColor }} />
                      {label}
                    </span>
                    <span className="text-muted-fg tabular-nums">{groupAgents.length}</span>
                  </div>

                  <div className="divide-y divide-border/30">
                    {groupAgents.map((agentName) => {
                      const isSelected = selectedAgents.includes(agentName);
                      const color = AGENT_ROLE_MAP[agentName]?.color || roleColor;

                      return (
                        <button
                          key={agentName}
                          type="button"
                          onClick={() => toggleAgent(agentName)}
                          className={`w-full flex items-center justify-between px-3 py-1.5 transition-colors text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                            isSelected
                              ? "bg-white/[0.04] text-white"
                              : "text-muted-fg hover:text-fg hover:bg-white/[0.02]"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-3.5 h-3.5 rounded-xs flex items-center justify-center border flex-shrink-0 transition-colors ${
                                isSelected
                                  ? "border-transparent text-background"
                                  : "border-border bg-background"
                              }`}
                              style={isSelected ? { backgroundColor: color } : {}}
                            >
                              {isSelected && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                            </div>

                            <AssetImage
                              src={getAgentIconUrl(agentName)}
                              fallbackSrc={getAgentCdnFallbackIcon(agentName)}
                              alt={agentName}
                              className="w-5 h-5 rounded-xs object-cover bg-background flex-shrink-0"
                              fallbackMode="icon"
                            />

                            <span className="text-xs font-medium truncate">{agentName}</span>
                          </div>

                          <span
                            className="text-[10px] uppercase font-mono px-1.5 py-0.5 border border-border/60 flex-shrink-0"
                            style={{ color: roleColor }}
                          >
                            {label.slice(0, 3)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-3 py-2 border-t border-border text-[11px] text-muted-fg font-mono flex items-start gap-1.5 leading-snug">
            <Info className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
            <span>{t.patches.hoverCurvesHint}</span>
          </div>
        </div>

        {/* Right Column: Recharts Line Chart */}
        <div className="min-w-0 bg-card-alt/30 border border-border p-3.5 sm:p-4 flex flex-col justify-between">
          <div className="h-[340px] sm:h-[430px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={timelineData}
                margin={{ top: 16, right: 28, left: -16, bottom: 12 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.06)"
                  vertical={false}
                />

                <XAxis
                  dataKey="patchLabel"
                  stroke="#9aa2b8"
                  tick={{ fill: "#9aa2b8", fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  interval="preserveStartEnd"
                  minTickGap={28}
                  dy={8}
                />

                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  stroke="#9aa2b8"
                  tick={{ fill: "#9aa2b8", fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickFormatter={(val) => `${val}%`}
                />

                <RechartsTooltip content={<CustomChartTooltip />} />

                {timelinePoints.map((pt) => (
                  <ReferenceLine
                    key={pt.patch}
                    x={pt.label}
                    stroke="rgba(255, 70, 85, 0.28)"
                    strokeDasharray="3 3"
                    strokeWidth={1}
                  />
                ))}

                {selectedAgents.map((agentName) => {
                  const color = AGENT_ROLE_MAP[agentName]?.color || "#ff4655";

                  return (
                    <Line
                      key={agentName}
                      type="monotone"
                      dataKey={agentName}
                      name={agentName}
                      stroke={color}
                      strokeWidth={2.25}
                      connectNulls
                      dot={{
                        r: 3,
                        fill: "#13151b",
                        stroke: color,
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 5.5,
                        fill: color,
                        stroke: "#ffffff",
                        strokeWidth: 2,
                      }}
                      animationDuration={500}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border text-[11px] text-muted-fg font-mono flex-wrap">
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5 text-fg-dim">
                <span className="w-3 h-0.5 bg-primary/60 inline-block" />
                {t.patches.riotVerticalLines}
              </span>
              <span className="text-muted-fg">
                {language === "pt"
                  ? "Lacunas sem amostra conectadas automaticamente"
                  : "Missing-sample gaps bridged automatically"}
              </span>
            </div>
            {onOpenPatchModal && (
              <span className="text-muted-fg">{t.patches.clickTimelineHint}</span>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
