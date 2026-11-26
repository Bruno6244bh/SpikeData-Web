import { useState } from "react";
import type { AgentStatMetrics } from "@/api/mockAgentsData";
import { useLanguage } from "@/context/LanguageContext";
import { Shield, Target, Compass, Cloud, Zap, ChevronDown, ChevronUp } from "lucide-react";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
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
        return <Target className="w-3 h-3" />;
      case "Initiator":
        return <Compass className="w-3 h-3" />;
      case "Controller":
        return <Cloud className="w-3 h-3" />;
      case "Sentinel":
        return <Shield className="w-3 h-3" />;
      default:
        return <Zap className="w-3 h-3" />;
    }
  };

  const toggleShowLabel = language === "pt" ? "Mais detalhes" : "More details";
  const toggleHideLabel = language === "pt" ? "Ocultar detalhes" : "Hide details";

  return (
    <section className="flex flex-col gap-4">
      {/* Section Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-6 bg-primary" />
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

      {/* Compact Scannable Agents Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
        {agentsStats.map((agent) => {
          const roleColor = getRoleColor(agent.role);
          const isExpanded = expandedIds.has(agent.agentId);
          const roleLabel = (t.roles as Record<string, string>)[agent.role] || agent.role;

          return (
            <Card
              key={agent.agentId}
              className="group relative hover:border-primary/60 transition-colors duration-200 flex flex-col justify-between overflow-hidden"
            >
              {/* Compact Header: Avatar + Name + Role */}
              <div className="p-3.5 flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-sm bg-card-alt border border-border flex items-center justify-center flex-shrink-0 overflow-hidden"
                  style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
                >
                  <AssetImage
                    src={agent.iconUrl}
                    fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                    alt={agent.name}
                    className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
                    fallbackClassName="w-full h-full text-xs"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[21px] font-extrabold tracking-[0.04em] text-white uppercase leading-none truncate group-hover:text-primary transition-colors">
                      {agent.name}
                    </h3>
                    <span className="font-mono text-[11px] text-muted-fg tabular-nums flex-shrink-0">
                      {agent.totalMatches}m
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: roleColor }}
                    >
                      {getRoleIcon(agent.role)}
                      {roleLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* 4 Key Metrics Always Visible (Pick%, Win%, K/D, ACS) */}
              <div className="grid grid-cols-4 divide-x divide-border border-t border-border bg-card-alt/60 font-mono tabular-nums text-center">
                <div className="py-2 px-1.5">
                  <div className="text-[10px] text-muted-fg uppercase tracking-wider">PICK</div>
                  <div className="text-xs font-bold text-primary mt-0.5">{agent.pickRate}%</div>
                </div>

                <div className="py-2 px-1.5">
                  <div className="text-[10px] text-muted-fg uppercase tracking-wider">WIN</div>
                  <div
                    className={`text-xs font-bold mt-0.5 ${
                      agent.winRate >= 52 ? "text-accent" : agent.winRate >= 49 ? "text-fg" : "text-primary"
                    }`}
                  >
                    {agent.winRate}%
                  </div>
                </div>

                <div className="py-2 px-1.5">
                  <div className="text-[10px] text-muted-fg uppercase tracking-wider">K/D</div>
                  <div className="text-xs font-bold text-white mt-0.5">{agent.kdRatio}</div>
                </div>

                <div className="py-2 px-1.5">
                  <div className="text-[10px] text-muted-fg uppercase tracking-wider">ACS</div>
                  <div className="text-xs font-bold text-fg-dim mt-0.5">{agent.acs}</div>
                </div>
              </div>

              {/* Inline Accessible Detailed Metrics */}
              {isExpanded && (
                <div
                  id={`agent-details-${agent.agentId}`}
                  className="p-3 bg-background/60 border-t border-border space-y-2.5 fade-in font-mono text-xs tabular-nums"
                >
                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
                    <div className="flex items-center justify-between py-1 border-b border-border/60">
                      <span className="text-[11px] text-muted-fg">{t.agents.mostPlayedMap}</span>
                      <span className="text-white font-semibold">{agent.mostPlayedMap}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-border/60">
                      <span className="text-[11px] text-muted-fg">{t.agents.killsPerRound}</span>
                      <span className="text-fg font-semibold">{agent.killsPerRound}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-border/60">
                      <span className="text-[11px] text-muted-fg">{t.agents.firstKillsPerRound}</span>
                      <span className="text-fg font-semibold">{agent.firstKillsPerRound}</span>
                    </div>

                    <div className="flex items-center justify-between py-1 border-b border-border/60">
                      <span className="text-[11px] text-muted-fg inline-flex items-center gap-1">
                        <span>{t.agents.kast}</span>
                        <InfoTooltip
                          title={t.common.glossary.kastTitle}
                          description={t.common.glossary.kastDesc}
                          align="left"
                        />
                      </span>
                      <span className="text-accent font-semibold">{agent.kastPercent}%</span>
                    </div>

                    <div className="flex items-center justify-between py-1 col-span-2">
                      <span className="text-[11px] text-muted-fg">{t.agents.clutchRate}</span>
                      <span className="text-fg font-semibold">{agent.clutchPercent}%</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1 pt-0.5">
                    <div className="flex justify-between text-[11px] uppercase">
                      <span className="text-primary">{t.agents.atk} {agent.atkWinRate}%</span>
                      <span className="text-accent">{t.agents.def} {agent.defWinRate}%</span>
                    </div>
                    <div className="h-1.5 bg-white/10 overflow-hidden flex">
                      <div className="bg-primary h-full" style={{ width: `${agent.atkWinRate}%` }} />
                      <div className="bg-accent h-full" style={{ width: `${agent.defWinRate}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Toggle Button */}
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`agent-details-${agent.agentId}`}
                onClick={() => toggleExpand(agent.agentId)}
                className="w-full flex items-center justify-between px-3.5 py-2 bg-card border-t border-border text-[11px] font-display font-bold uppercase tracking-wider text-muted-fg hover:text-white hover:bg-card-alt transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span>{isExpanded ? toggleHideLabel : toggleShowLabel}</span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5 text-primary" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5 text-muted-fg group-hover:text-primary" />
                )}
              </button>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
