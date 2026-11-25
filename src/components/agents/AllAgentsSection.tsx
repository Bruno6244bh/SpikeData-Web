import { useState } from "react";
import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { useLanguage } from "@/context/LanguageContext";
import { Shield, Target, Compass, Cloud, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { getAgentCdnFallbackPortrait } from "@/lib/assets";
import { getRoleColor } from "@/lib/constants";
import Card from "@/components/ui/Card";
import AssetImage from "@/components/ui/AssetImage";
import InfoTooltip from "@/components/ui/InfoTooltip";

interface AllAgentsSectionProps {
  agentsStats: AgentStatMetrics[];
  selectedRole?: string;
}

export default function AllAgentsSection({ agentsStats, selectedRole: _selectedRole }: AllAgentsSectionProps) {
  const { t, language } = useLanguage();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpand = (agentId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(agentId)) {
        next.delete(agentId);
      } else {
        next.add(agentId);
      }
      return next;
    });
  };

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

  const toggleShowLabel = language === "pt" ? "Estatísticas completas" : "Full stats";
  const toggleHideLabel = language === "pt" ? "Ocultar detalhes" : "Hide details";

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
            <p className="font-mono text-xs text-muted-fg mt-1">
              {agentsStats.length} {language === "pt" ? "agentes no filtro atual" : "agents in current filter"}
            </p>
          </div>
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {agentsStats.map((agent) => {
          const roleColor = getRoleColor(agent.role);
          const isExpanded = expandedIds.has(agent.agentId);
          const roleLabel = (t.roles as any)[agent.role] || agent.role;

          return (
            <Card
              key={agent.agentId}
              className="group relative hover:border-primary/70 transition-colors duration-200 flex flex-col justify-between overflow-hidden agent-card"
            >
              {/* Top Card Info */}
              <div className="p-4 flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-[26px] font-black tracking-[0.04em] text-white uppercase leading-none group-hover:text-primary transition-colors">
                    {agent.name}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span
                      className="px-2 py-0.5 clip-badge font-display text-xs font-extrabold tracking-[0.08em] text-background uppercase flex items-center gap-1"
                      style={{ backgroundColor: roleColor }}
                    >
                      {getRoleIcon(agent.role)}
                      {roleLabel}
                    </span>
                  </div>
                </div>

                {/* Pick rate */}
                <div className="flex flex-col items-end tabular-nums">
                  <span className="font-mono text-xs text-muted-fg uppercase tracking-wider">{t.agents.pickRate}</span>
                  <span className="font-mono text-[16px] font-bold text-accent">{agent.pickRate}%</span>
                </div>
              </div>

              {/* Agent Portrait Container */}
              <div className="relative h-[165px] w-full flex items-center justify-center overflow-hidden my-1">
                <AssetImage
                  src={agent.portraitUrl}
                  fallbackSrc={getAgentCdnFallbackPortrait(agent.name)}
                  alt={agent.name}
                  className="agent-img h-[190px] w-full object-contain object-center drop-shadow-[0_8px_16px_rgba(0,0,0,0.8)] filter contrast-105"
                  fallbackClassName="h-[140px] w-28 text-lg"
                />
              </div>

              {/* Quick Metrics Bar */}
              <div className="p-3 bg-card-alt border-t border-border flex items-center justify-between text-center font-mono tabular-nums">
                <div>
                  <div className="text-xs text-muted-fg uppercase">{t.agents.winRate}</div>
                  <div
                    className={`text-sm font-bold ${
                      agent.winRate >= 52 ? "text-accent" : agent.winRate >= 49 ? "text-fg" : "text-primary"
                    }`}
                  >
                    {agent.winRate}%
                  </div>
                </div>

                <div className="h-6 w-px bg-border" />

                <div>
                  <div className="text-xs text-muted-fg uppercase">{t.agents.kdRatio}</div>
                  <div className="text-sm font-bold text-white">{agent.kdRatio}</div>
                </div>

                <div className="h-6 w-px bg-border" />

                <div>
                  <div className="text-xs text-muted-fg uppercase">{t.agents.avgAcs}</div>
                  <div className="text-sm font-bold text-warn">{agent.acs}</div>
                </div>
              </div>

              {/* Inline Accessible Detailed Metrics (keyboard + touch + click) */}
              {isExpanded && (
                <div
                  id={`agent-details-${agent.agentId}`}
                  className="p-3.5 bg-background/70 border-t border-border space-y-3 fade-in"
                >
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.matchesPlayed}</div>
                      <div className="text-white font-bold">{agent.totalMatches} {t.agents.matchesUnit}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.mostPlayedMap}</div>
                      <div className="text-primary font-bold">{agent.mostPlayedMap}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.killsPerRound}</div>
                      <div className="text-fg font-bold">{agent.killsPerRound}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.firstKillsPerRound}</div>
                      <div className="text-warn font-bold">{agent.firstKillsPerRound}</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg inline-flex items-center gap-1">
                        <span>{t.agents.kast}</span>
                        <InfoTooltip
                          title={t.common.glossary.kastTitle}
                          description={t.common.glossary.kastDesc}
                          align="left"
                        />
                      </div>
                      <div className="text-accent font-bold">{agent.kastPercent}%</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.clutchRate}</div>
                      <div className="text-sky-300 font-bold">{agent.clutchPercent}%</div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 tabular-nums">
                    <div className="flex justify-between font-mono text-xs uppercase">
                      <span className="text-primary">{t.agents.atk} ({agent.atkWinRate}%)</span>
                      <span className="text-sky-300">{t.agents.def} ({agent.defWinRate}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                      <div className="bg-primary h-full" style={{ width: `${agent.atkWinRate}%` }} />
                      <div className="bg-sky-400 h-full" style={{ width: `${agent.defWinRate}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Keyboard & Touch Accessible Toggle Button */}
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`agent-details-${agent.agentId}`}
                onClick={() => toggleExpand(agent.agentId)}
                className="w-full flex items-center justify-between px-4 py-2.5 bg-card border-t border-border text-xs font-display font-bold uppercase tracking-wider text-fg-dim hover:text-white hover:bg-card-alt transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>{isExpanded ? toggleHideLabel : toggleShowLabel}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-primary" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-primary" />
                )}
              </button>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
