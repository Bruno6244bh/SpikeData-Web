import React, { useState, useMemo } from "react";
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
import {
  MOCK_PATCH_NOTES,
} from "@/api/mockPatchesData";
import { useAgentPickRateHistory } from "@/api/hooks/useAgentPickRateHistory";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { AgentPatchNoteResponse, PaginatedResponse } from "@/api/types";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import { ROLE_COLORS } from "@/lib/constants";
import AssetImage from "@/components/ui/AssetImage";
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
  Reyna: { role: "Duelist", color: "#ff7a85" },
  Raze: { role: "Duelist", color: "#f97316" },
  Phoenix: { role: "Duelist", color: "#fb7185" },
  Neon: { role: "Duelist", color: "#38bdf8" },
  Yoru: { role: "Duelist", color: "#60a5fa" },
  Iso: { role: "Duelist", color: "#fca5a5" },

  Sova: { role: "Initiator", color: "#f5a623" },
  Breach: { role: "Initiator", color: "#fb923c" },
  Skye: { role: "Initiator", color: "#4ade80" },
  Fade: { role: "Initiator", color: "#9aa2b8" },
  Gekko: { role: "Initiator", color: "#a3e635" },
  "KAY/O": { role: "Initiator", color: "#22d3ee" },

  Omen: { role: "Controller", color: "#38bdf8" },
  Viper: { role: "Controller", color: "#00d4aa" },
  Brimstone: { role: "Controller", color: "#f59e0b" },
  Astra: { role: "Controller", color: "#7dd3fc" },
  Harbor: { role: "Controller", color: "#0ea5e9" },
  Clove: { role: "Controller", color: "#fb7185" },

  Killjoy: { role: "Sentinel", color: "#facc15" },
  Cypher: { role: "Sentinel", color: "#eab308" },
  Sage: { role: "Sentinel", color: "#2dd4bf" },
  Chamber: { role: "Sentinel", color: "#d97706" },
  Deadlock: { role: "Sentinel", color: "#cbd5e1" },
  Vyse: { role: "Sentinel", color: "#5eead4" },
};

const ALL_AGENTS_LIST = Object.keys(AGENT_ROLE_MAP);

interface PatchPickRateChartProps {
  onOpenPatchModal?: (patch: string) => void;
}

export default function PatchPickRateChart({ onOpenPatchModal }: PatchPickRateChartProps) {
  const { t } = useLanguage();
  // Agentes selecionados inicialmente (como no esboço do usuário: Jett e Reyna, mais Omen e Viper)
  const [selectedAgents, setSelectedAgents] = useState<string[]>([
    "Jett",
    "Reyna",
    "Omen",
    "Viper",
  ]);
  const [search, setSearch] = useState("");
  const [activeRoleFilter, setActiveRoleFilter] = useState<string>("all");

  const { data: timelineData, timelinePoints } = useAgentPickRateHistory(selectedAgents);

  // Notas reais de patch para montar os eventos (buff/nerf) do tooltip
  const { data: allNotesData } = useQuery<PaginatedResponse<AgentPatchNoteResponse>>({
    queryKey: ["patch-notes-events"],
    queryFn: async () => {
      const { data } = await api.get("/api/v1/patches", { params: { page_size: 100 } });
      return data;
    },
    staleTime: 1000 * 60 * 5,
  });

  // Mapeamento de eventos de patches por agente (para tooltips no gráfico)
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

  // Agentes filtrados para a listagem de checkboxes
  const filteredAgentsList = useMemo(() => {
    return ALL_AGENTS_LIST.filter((ag) => {
      const matchesSearch = ag.toLowerCase().includes(search.trim().toLowerCase());
      const matchesRole =
        activeRoleFilter === "all" ||
        AGENT_ROLE_MAP[ag]?.role.toLowerCase() === activeRoleFilter.toLowerCase();
      return matchesSearch && matchesRole;
    });
  }, [search, activeRoleFilter]);

  // Tooltip customizada para Recharts
  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    const patchPoint = timelinePoints.find((p) => p.label === label || p.patch === label);

    return (
      <div className="bg-card border-2 border-primary p-3.5 shadow-2xl clip-card max-w-[320px] font-mono text-xs z-50 fade-in">
        <div className="flex items-center justify-between border-b border-border pb-1.5 mb-2">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span className="font-display text-sm font-black text-white uppercase">
              Patch {label}
            </span>
          </div>
          {patchPoint?.date && (
            <span className="text-xs text-muted-fg">{patchPoint.date}</span>
          )}
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-border-red">
          {payload.map((entry: any) => {
            const agentName = entry.name;
            const pickRate = entry.value;
            const color = entry.color || AGENT_ROLE_MAP[agentName]?.color || "#ff4655";

            const rawPatch = label.replace(/^v/, "");
            const eventKey = `${rawPatch}-${agentName.toLowerCase()}`;
            const events = patchEventsMap.get(eventKey);

            return (
              <div key={agentName} className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3.5 h-3.5 rounded-full flex-shrink-0 border border-border"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-white font-bold">{agentName}:</span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-accent">{pickRate}%</span>

                  {/* Mostra badge de buff/nerf caso o agente tenha mudado neste patch */}
                  {events && events.length > 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-bold px-1.5 py-0.2 clip-badge border ${
                        events[0].change_type === "Buff"
                          ? "bg-emerald-950/80 text-emerald-400 border-emerald-700/60"
                          : events[0].change_type === "Nerf"
                          ? "bg-rose-950/80 text-rose-400 border-rose-700/60"
                          : "bg-sky-950/80 text-sky-300 border-sky-700/60"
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
    <div className="clip-card bg-card border border-border p-4 sm:p-6 shadow-xl space-y-5">
      {/* Title & Role Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
            {t.patches.chartTitle}
          </h2>
          <p className="text-xs text-muted-fg mt-0.5">
            {t.patches.chartSubtitle}
          </p>
        </div>

        {/* Role Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => selectByRole("all")}
            className={`px-3 py-1.5 text-xs font-semibold clip-badge border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
                className={`px-3 py-1.5 text-xs font-semibold clip-badge border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
            className="p-1.5 text-xs font-semibold clip-badge bg-card-alt border border-border text-muted-fg hover:text-rose-400 hover:border-rose-600 transition-colors ml-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Layout: Left Checkbox Selection + Right Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Agent Checkbox Selection Panel */}
        <div className="lg:col-span-1 clip-card bg-card-alt/80 border border-border p-3.5 flex flex-col justify-between max-h-[520px]">
          <div>
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-border/60">
              <span className="text-xs font-bold text-white uppercase font-display tracking-wider">
                {t.nav.agents} ({selectedAgents.length}/{ALL_AGENTS_LIST.length})
              </span>
              <button
                type="button"
                onClick={selectAll}
                className="text-xs text-primary hover:underline font-mono cursor-pointer"
              >
                {t.patches.selectAll}
              </button>
            </div>

            {/* Quick search input */}
            <div className="relative mb-3">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-fg pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.patches.searchAgentPlaceholder}
                className="w-full bg-background border border-border pl-8 pr-2 py-1 text-xs text-white placeholder-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary clip-badge"
              />
            </div>

            {/* Scrollable Agent Checkboxes Grouped by Role */}
            <div className="space-y-3 overflow-y-auto max-h-[360px] pr-1 scrollbar-thin scrollbar-thumb-border-red">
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
                  <div key={role} className="space-y-1.5">
                    <div
                      className="flex items-center justify-between px-1.5 py-0.5 font-mono text-xs font-bold uppercase tracking-wider border-b border-border/50"
                      style={{ color: roleColor }}
                    >
                      <span>{label}</span>
                      <span className="text-muted-fg">{groupAgents.length}</span>
                    </div>

                    {groupAgents.map((agentName) => {
                      const isSelected = selectedAgents.includes(agentName);
                      const info = AGENT_ROLE_MAP[agentName];
                      const color = info?.color || roleColor;

                      return (
                        <button
                          key={agentName}
                          type="button"
                          onClick={() => toggleAgent(agentName)}
                          className={`w-full flex items-center justify-between p-2 clip-badge border transition-all text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                            isSelected
                              ? "bg-card border-l-4 border-r border-t border-b text-white shadow-sm"
                              : "bg-background/40 border-border text-muted-fg hover:text-fg-dim hover:bg-background/80"
                          }`}
                          style={
                            isSelected
                              ? {
                                  borderLeftColor: color,
                                  borderColor: `${color}40`,
                                }
                              : {}
                          }
                        >
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-4 h-4 rounded-sm flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? "border-transparent text-white"
                                  : "border-border bg-card-alt group-hover:border-primary"
                              }`}
                              style={isSelected ? { backgroundColor: color } : {}}
                            >
                              {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                            </div>

                            <AssetImage
                              src={getAgentIconUrl(agentName)}
                              fallbackSrc={getAgentCdnFallbackIcon(agentName)}
                              alt={agentName}
                              className="w-5 h-5 rounded-full object-cover bg-background flex-shrink-0"
                              fallbackMode="icon"
                            />

                            <span className="text-xs font-semibold">{agentName}</span>
                          </div>

                          <span
                            className="text-xs uppercase font-mono px-1.5 py-0.5 rounded-xs"
                            style={{ color: roleColor, backgroundColor: `${roleColor}18` }}
                          >
                            {label.slice(0, 3)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 pt-2 border-t border-border/60 text-xs text-muted-fg font-mono flex items-center gap-1">
            <Info className="w-3 h-3 text-primary flex-shrink-0" />
            <span>{t.patches.hoverCurvesHint}</span>
          </div>
        </div>

        {/* Right Column: Recharts Line Chart */}
        <div className="lg:col-span-3 clip-card bg-card-alt/40 border border-border p-4 flex flex-col justify-between">
          <div className="h-[460px] w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={timelineData}
                margin={{ top: 20, right: 30, left: 10, bottom: 25 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#262626"
                  vertical={false}
                />

                {/* X Axis: Patches */}
                <XAxis
                  dataKey="patchLabel"
                  stroke="#a3a3a3"
                  tick={{ fill: "#a3a3a3", fontSize: 11, fontFamily: "monospace" }}
                  dy={10}
                />

                {/* Y Axis: Pick Rate (0% - 100%) */}
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  stroke="#a3a3a3"
                  tick={{ fill: "#a3a3a3", fontSize: 11, fontFamily: "monospace" }}
                  tickFormatter={(val) => `${val}%`}
                  dx={-5}
                />

                <RechartsTooltip content={<CustomChartTooltip />} />

                {/* Vertical Reference Lines at each patch event (conforme o esboço do usuário) */}
                {timelinePoints.map((pt) => (
                  <ReferenceLine
                    key={pt.patch}
                    x={pt.label}
                    stroke="#ff4655"
                    strokeDasharray="4 4"
                    strokeWidth={1.5}
                    opacity={0.6}
                  />
                ))}

                {/* Agent Lines */}
                {selectedAgents.map((agentName) => {
                  const color = AGENT_ROLE_MAP[agentName]?.color || "#ff4655";

                  return (
                    <Line
                      key={agentName}
                      type="monotone"
                      dataKey={agentName}
                      name={agentName}
                      stroke={color}
                      strokeWidth={3}
                      dot={{
                        r: 4,
                        fill: color,
                        stroke: "#0f1923",
                        strokeWidth: 2,
                      }}
                      activeDot={{
                        r: 7,
                        fill: "#ffffff",
                        stroke: color,
                        strokeWidth: 3,
                      }}
                      animationDuration={700}
                    />
                  );
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Bottom helper with clickable patch reference links */}
          <div className="flex items-center justify-between gap-2 pt-3 border-t border-border/60 text-xs text-muted-fg font-mono flex-wrap">
            <span className="flex items-center gap-1 text-fg-dim font-bold">
              <span className="w-3 h-0.5 bg-primary inline-block" />
              {t.patches.riotVerticalLines}
            </span>
            {onOpenPatchModal && (
              <span className="text-xs text-muted-fg">
                {t.patches.clickTimelineHint}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
