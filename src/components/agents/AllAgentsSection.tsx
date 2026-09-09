import { useState } from "react";
import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { useLanguage } from "@/context/LanguageContext";
import { Shield, Target, Compass, Cloud, Info, Zap } from "lucide-react";
import { getAgentCdnFallbackPortrait } from "@/lib/assets";

interface AllAgentsSectionProps {
  agentsStats: AgentStatMetrics[];
  selectedRole?: string;
}

export default function AllAgentsSection({ agentsStats, selectedRole: _selectedRole }: AllAgentsSectionProps) {
  const { t } = useLanguage();
  const [activeHoldAgent, setActiveHoldAgent] = useState<AgentStatMetrics | null>(null);

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Duelist":
        return <Target className="w-3.5 h-3.5" />;
      case "Initiator":
        return <Compass className="w-3.5 h-3.5" />;
      case "Controller":
        return <Cloud className="w-3.5 h-3.5" />;
      case "Sentinel":
        return <Shield className="w-3.5 h-3.5" />;
      default:
        return <Zap className="w-3.5 h-3.5" />;
    }
  };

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

  return (
    <section className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-red pb-3">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-6 bg-primary" />
          <div>
            <h2 className="font-display text-[22px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
              {t.agents.rosterTitle}
            </h2>
            <p className="font-mono text-[11px] text-muted-fg mt-1">
              {t.agents.rosterSubtitle.replace("{count}", String(agentsStats.length))}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-card-alt border border-border px-3 py-1.5 rounded-sm">
          <Info className="w-3.5 h-3.5 text-primary" />
          <span className="font-mono text-[11px] text-fg-dim">
            {t.agents.hoverHint}
          </span>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {agentsStats.map((agent) => {
          const roleColor = getRoleColor(agent.role);
          const isHolding = activeHoldAgent?.agentId === agent.agentId;
          const roleLabel = (t.roles as any)[agent.role] || agent.role;

          return (
            <div
              key={agent.agentId}
              onMouseEnter={() => setActiveHoldAgent(agent)}
              onMouseLeave={() => setActiveHoldAgent(null)}
              onTouchStart={() => setActiveHoldAgent(agent)}
              onTouchEnd={() => setActiveHoldAgent(null)}
              className="group relative clip-card bg-card border border-border hover:border-primary/60 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer agent-card"
              style={{
                boxShadow: isHolding ? `0 0 25px ${roleColor}33` : undefined,
              }}
            >
              {/* Background Glow */}
              <div
                className="absolute inset-0 opacity-10 pointer-events-none transition-opacity duration-300 group-hover:opacity-25"
                style={{
                  background: `radial-gradient(circle at 50% 20%, ${roleColor}, transparent 70%)`,
                }}
              />

              {/* Top Card Info */}
              <div className="p-4 relative z-10 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="px-2 py-0.5 clip-badge font-display text-[10px] font-bold tracking-[0.1em] text-white uppercase flex items-center gap-1"
                      style={{ backgroundColor: roleColor }}
                    >
                      {getRoleIcon(agent.role)}
                      {roleLabel}
                    </span>
                    <span className="font-mono text-[10px] text-muted-fg">#{agent.agentId}</span>
                  </div>
                  <h3 className="font-display text-[26px] font-black tracking-[0.04em] text-white uppercase mt-1 leading-none group-hover:text-primary transition-colors">
                    {agent.name}
                  </h3>
                </div>

                {/* Pick rate pill */}
                <div className="flex flex-col items-end">
                  <span className="font-mono text-[9px] text-muted-fg uppercase tracking-widest">{t.agents.pickRate}</span>
                  <span className="font-mono text-[16px] font-bold text-accent">{agent.pickRate}%</span>
                </div>
              </div>

              {/* Agent Portrait Container */}
              <div className="relative h-[180px] w-full flex items-center justify-center overflow-hidden my-1">
                <img
                  src={agent.portraitUrl}
                  alt={agent.name}
                  className="agent-img h-[210px] object-contain object-center drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] filter contrast-105"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    const fallback = getAgentCdnFallbackPortrait(agent.name);
                    if (target.src !== fallback) {
                      target.src = fallback;
                    } else {
                      target.onerror = null;
                    }
                  }}
                />
              </div>

              {/* Quick Metrics Bar */}
              <div className="p-3 bg-card-alt/90 border-t border-border/60 relative z-10 flex items-center justify-between text-center font-mono">
                <div>
                  <div className="text-[9px] text-muted-fg uppercase">{t.agents.winRate}</div>
                  <div
                    className={`text-[13px] font-bold ${
                      agent.winRate >= 52 ? "text-accent" : agent.winRate >= 49 ? "text-fg" : "text-primary"
                    }`}
                  >
                    {agent.winRate}%
                  </div>
                </div>

                <div className="h-6 w-px bg-border" />

                <div>
                  <div className="text-[9px] text-muted-fg uppercase">{t.agents.kdRatio}</div>
                  <div className="text-[13px] font-bold text-white">{agent.kdRatio}</div>
                </div>

                <div className="h-6 w-px bg-border" />

                <div>
                  <div className="text-[9px] text-muted-fg uppercase">{t.agents.avgAcs}</div>
                  <div className="text-[13px] font-bold text-warn">{agent.acs}</div>
                </div>
              </div>

              {/* OVERLAY NUMÉRICO DETALHADO (HOLD / HOVER) */}
              <div
                className={`absolute inset-0 bg-background/95 backdrop-blur-md p-4 z-20 flex flex-col justify-between transition-all duration-300 border border-primary ${
                  isHolding ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none translate-y-4"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border pb-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: roleColor }}
                      />
                      <span className="font-display text-[18px] font-black text-white uppercase tracking-wider">
                        {agent.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-accent font-bold px-2 py-0.5 bg-accent-dim border border-accent/30">
                      {t.agents.datacenterOk}
                    </span>
                  </div>

                  {/* Detailed numeric grid */}
                  <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.matchesPlayed}</div>
                      <div className="text-white font-bold">{agent.totalMatches} {t.agents.matchesUnit}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.mostPlayedMap}</div>
                      <div className="text-primary font-bold">{agent.mostPlayedMap}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.killsPerRound}</div>
                      <div className="text-fg font-bold">{agent.killsPerRound}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.firstKillsPerRound}</div>
                      <div className="text-warn font-bold">{agent.firstKillsPerRound}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.kast}</div>
                      <div className="text-accent font-bold">{agent.kastPercent}%</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">{t.agents.clutchRate}</div>
                      <div className="text-purple-400 font-bold">{agent.clutchPercent}%</div>
                    </div>
                  </div>

                  {/* Atk vs Def win rate bar */}
                  <div className="mt-3 flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-[9px] text-muted-fg uppercase">
                      <span className="text-primary">{t.agents.atk} ({agent.atkWinRate}%)</span>
                      <span className="text-sky-400">{t.agents.def} ({agent.defWinRate}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                      <div
                        className="bg-primary h-full"
                        style={{ width: `${agent.atkWinRate}%` }}
                      />
                      <div
                        className="bg-sky-400 h-full"
                        style={{ width: `${agent.defWinRate}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] font-mono text-muted-fg">
                  <span>{t.agents.holdActive}</span>
                  <span className="text-primary">{t.agents.intelBadge}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
