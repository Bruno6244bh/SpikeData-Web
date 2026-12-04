import { useState } from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { getRoleColor } from "@/lib/constants";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import AssetImage from "@/components/ui/AssetImage";
import { Users, MapPin, ChevronDown, ChevronUp } from "lucide-react";

interface TopCompositionsSectionProps {
  compositions: TeamComposition[];
}

export default function TopCompositionsSection({ compositions }: TopCompositionsSectionProps) {
  const { t } = useLanguage();
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

  const toggleExpand = (compId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(compId)) {
        next.delete(compId);
      } else {
        next.add(compId);
      }
      return next;
    });
  };

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-red pb-3">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-6 bg-primary" />
          <div>
            <h2 className="font-display text-[22px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
              {t.agents.topCompsTitle}
            </h2>
            <p className="font-mono text-xs text-muted-fg mt-1">
              {t.agents.topCompsSubtitle}
            </p>
          </div>
        </div>

        <Badge variant="neutral" size="md">
          <Users className="w-3.5 h-3.5 text-primary" />
          <span>{t.agents.catalogedCount.replace("{count}", String(compositions.length))}</span>
        </Badge>
      </div>

      <div className="flex flex-col gap-3">
        {compositions.map((comp, index) => {
          const isExpanded = expandedIds.has(comp.id);

          return (
            <Card key={comp.id} className="overflow-hidden">
              <div className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-[240px]">
                  <div className="w-9 h-9 clip-badge bg-card-alt border border-border-red flex items-center justify-center font-display text-[16px] font-extrabold text-primary flex-shrink-0 tabular-nums">
                    #{index + 1}
                  </div>

                  <div>
                    <Badge variant="primary" size="sm">
                      <MapPin className="w-3.5 h-3.5" />
                      {t.comps.modalMap} {comp.bestMap}
                    </Badge>
                    <h3 className="font-display text-[19px] font-black text-white uppercase tracking-wide leading-tight mt-1">
                      {comp.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                  {comp.agents.map((agent) => {
                    const roleColor = getRoleColor(agent.role);
                    return (
                      <div
                        key={agent.id}
                        className="flex items-center gap-2 bg-card-alt border border-border px-2.5 py-1.5 clip-badge"
                        style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
                      >
                        <AssetImage
                          src={agent.iconUrl}
                          fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
                          alt={agent.name}
                          className="w-6 h-6 object-contain flex-shrink-0"
                          fallbackClassName="rounded-xs"
                        />
                        <div className="flex flex-col">
                          <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                            {agent.name}
                          </span>
                          <span className="font-mono text-xs text-muted-fg leading-none mt-0.5">
                            {(t.roles as Record<string, string>)[agent.role] || agent.role}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-5 font-mono text-xs flex-shrink-0 tabular-nums">
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-muted-fg uppercase tracking-wider">PICK RATE</span>
                    <span className="font-bold text-accent text-[15px]">{comp.pickRate}%</span>
                    <div className="w-20 stat-bar-track mt-1">
                      <div className="progress-green h-full" style={{ width: `${comp.pickRate}%` }} />
                    </div>
                  </div>

                  <div className="h-8 w-px bg-border hidden sm:block" />

                  <div className="flex flex-col items-end">
                    <span className="text-xs text-muted-fg uppercase tracking-wider">WIN RATE</span>
                    <span className="font-bold text-white text-[15px]">{comp.winRate}%</span>
                    <div className="w-20 stat-bar-track mt-1">
                      <div className="progress-red h-full" style={{ width: `${comp.winRate}%` }} />
                    </div>
                  </div>

                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={`comp-details-${comp.id}`}
                    onClick={() => toggleExpand(comp.id)}
                    className="clip-btn inline-flex items-center gap-1 px-3 py-1.5 bg-card-alt border border-border hover:border-primary text-xs font-display font-bold uppercase tracking-wider text-fg-dim hover:text-white cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <span>{isExpanded ? t.agents.hide : t.agents.details}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5 text-primary" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-primary" />
                    )}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div
                  id={`comp-details-${comp.id}`}
                  className="p-4 bg-background/70 border-t border-border space-y-3 fade-in"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs tabular-nums">
                    <div className="bg-card-alt p-2.5 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.matchesPlayedShort}</div>
                      <div className="text-white font-bold">{comp.matchesPlayed} {t.agents.matchesCountLabel}</div>
                    </div>

                    <div className="bg-card-alt p-2.5 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.roundsWonShort}</div>
                      <div className="text-accent font-bold">{comp.roundsWon} {t.agents.roundsUnit}</div>
                    </div>

                    <div className="bg-card-alt p-2.5 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.roundDiffShort}</div>
                      <div className={`font-bold ${comp.roundDiff >= 0 ? "text-accent" : "text-primary"}`}>
                        {comp.roundDiff >= 0 ? `+${comp.roundDiff}` : comp.roundDiff}
                      </div>
                    </div>

                    <div className="bg-card-alt p-2.5 border border-border">
                      <div className="text-xs text-muted-fg">{t.agents.bestMapShort}</div>
                      <div className="text-warn font-bold">{comp.bestMap}</div>
                    </div>
                  </div>

                  {comp.topTeams.length > 0 && (
                    <div className="flex items-center gap-2 font-mono text-xs flex-wrap">
                      <span className="text-muted-fg uppercase">{t.agents.featuredProTeams}</span>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {comp.topTeams.map((team) => (
                          <Badge key={team} variant="neutral" size="sm">
                            {team}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col gap-1 tabular-nums">
                    <div className="flex justify-between font-mono text-xs uppercase">
                      <span className="text-primary">{t.agents.atk} ({comp.atkWinRate}%)</span>
                      <span className="text-sky-300">{t.agents.def} ({comp.defWinRate}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                      <div className="bg-primary h-full" style={{ width: `${comp.atkWinRate}%` }} />
                      <div className="bg-sky-400 h-full" style={{ width: `${comp.defWinRate}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
