import { useState } from "react";
import type { TeamComposition } from "@/api/mockAgentsData";
import { getAgentCdnFallbackIcon } from "@/lib/assets";
import { Users, MapPin, Trophy, Shield, Target, Compass, Cloud, Info, ChevronRight, Swords } from "lucide-react";

interface TopCompositionsSectionProps {
  compositions: TeamComposition[];
}

export default function TopCompositionsSection({ compositions }: TopCompositionsSectionProps) {
  const [activeHoldComp, setActiveHoldComp] = useState<TeamComposition | null>(null);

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
          <div className="w-2.5 h-6 bg-purple-500" />
          <div>
            <h2 className="font-display text-[22px] font-extrabold tracking-[0.06em] text-white uppercase leading-none">
              COMPOSIÇÕES (COMPS) MAIS UTILIZADAS
            </h2>
            <p className="font-mono text-[11px] text-muted-fg mt-1">
              Esquadrões de 5 agentes mais populares no meta • Passe o mouse ou segure (hold) para estatísticas numéricas avançadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-card-alt border border-border px-3 py-1.5 rounded-sm font-mono text-[11px] text-fg-dim">
          <Users className="w-3.5 h-3.5 text-purple-400" />
          <span>{compositions.length} Comps Catalogadas</span>
        </div>
      </div>

      {/* Comps List */}
      <div className="flex flex-col gap-3">
        {compositions.map((comp, index) => {
          const isHolding = activeHoldComp?.id === comp.id;

          return (
            <div
              key={comp.id}
              onMouseEnter={() => setActiveHoldComp(comp)}
              onMouseLeave={() => setActiveHoldComp(null)}
              onTouchStart={() => setActiveHoldComp(comp)}
              onTouchEnd={() => setActiveHoldComp(null)}
              className="group relative clip-card bg-card border border-border hover:border-purple-500/70 p-4 transition-all duration-300 flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer"
              style={{
                boxShadow: isHolding ? "0 0 25px rgba(168, 85, 247, 0.25)" : undefined,
              }}
            >
              {/* Rank & Comp Name */}
              <div className="flex items-center gap-3 min-w-[240px]">
                <div className="w-8 h-8 clip-badge bg-card-alt border border-border flex items-center justify-center font-display text-[16px] font-extrabold text-primary flex-shrink-0">
                  #{index + 1}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 clip-badge bg-purple-500/20 border border-purple-500/40 text-purple-300 font-mono text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5" />
                      MAPA: {comp.bestMap}
                    </span>
                  </div>
                  <h3 className="font-display text-[19px] font-black text-white uppercase tracking-wide group-hover:text-purple-300 transition-colors leading-tight mt-1">
                    {comp.name}
                  </h3>
                </div>
              </div>

              {/* 5 Agents Display */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {comp.agents.map((agent) => {
                  const roleColor = getRoleColor(agent.role);
                  return (
                    <div
                      key={agent.id}
                      className="flex items-center gap-2 bg-card-alt/90 border border-border/80 px-2.5 py-1.5 clip-badge transition-transform group-hover:scale-105"
                      style={{ borderLeftColor: roleColor, borderLeftWidth: "3px" }}
                    >
                      <img
                        src={agent.iconUrl}
                        alt={agent.name}
                        className="w-6 h-6 object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = getAgentCdnFallbackIcon(agent.name);
                        }}
                      />
                      <div className="flex flex-col">
                        <span className="font-display text-[13px] font-bold text-white uppercase leading-none">
                          {agent.name}
                        </span>
                        <span className="font-mono text-[8px] text-muted-fg leading-none mt-0.5">
                          {agent.rolePt}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stats & Progress Bars */}
              <div className="flex items-center gap-5 font-mono text-[12px] flex-shrink-0">
                <div className="flex flex-col items-end">
                  <span className="text-[9px] text-muted-fg uppercase tracking-widest">PICK RATE</span>
                  <span className="font-bold text-accent text-[15px]">{comp.pickRate}%</span>
                  <div className="w-20 stat-bar-track mt-1">
                    <div className="progress-green h-full" style={{ width: `${comp.pickRate}%` }} />
                  </div>
                </div>

                <div className="h-8 w-px bg-border hidden sm:block" />

                <div className="flex flex-col items-end">
                  <span className="text-[9px] text-muted-fg uppercase tracking-widest">WIN RATE</span>
                  <span className="font-bold text-white text-[15px]">{comp.winRate}%</span>
                  <div className="w-20 stat-bar-track mt-1">
                    <div className="progress-red h-full" style={{ width: `${comp.winRate}%` }} />
                  </div>
                </div>
              </div>

              {/* OVERLAY NUMÉRICO DETALHADO (HOLD / HOVER) */}
              <div
                className={`absolute inset-0 bg-background/95 backdrop-blur-md p-4 z-20 flex flex-col justify-between transition-all duration-300 border border-purple-500 ${
                  isHolding ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none translate-y-3"
                }`}
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between border-b border-border pb-2">
                    <div className="flex items-center gap-2">
                      <Swords className="w-4 h-4 text-purple-400" />
                      <span className="font-display text-[17px] font-extrabold text-white uppercase">
                        {comp.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-purple-300 font-bold px-2 py-0.5 bg-purple-500/20 border border-purple-500/40">
                      SPIKEDATA COMP INTEL
                    </span>
                  </div>

                  {/* Comp Numeric Metrics Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">PARTIDAS DISPUTADAS</div>
                      <div className="text-white font-bold">{comp.matchesPlayed} partidas</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">RODADAS VENCIDAS</div>
                      <div className="text-accent font-bold">{comp.roundsWon} rounds</div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">DIFERENCIAL DE ROUNDS</div>
                      <div className={`font-bold ${comp.roundDiff >= 0 ? "text-accent" : "text-primary"}`}>
                        {comp.roundDiff >= 0 ? `+${comp.roundDiff}` : comp.roundDiff}
                      </div>
                    </div>

                    <div className="bg-card-alt p-2 border border-border">
                      <div className="text-[9px] text-muted-fg">MAPA PREFERIDO</div>
                      <div className="text-warn font-bold">{comp.bestMap}</div>
                    </div>
                  </div>

                  {/* Top Teams using Comp */}
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    <span className="text-muted-fg uppercase">EQUIPES PRO EM DESTAQUE:</span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {comp.topTeams.map((team) => (
                        <span
                          key={team}
                          className="px-2 py-0.5 bg-white/5 border border-white/10 text-fg-dim font-bold rounded-xs"
                        >
                          {team}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Attack / Defense Split Bar */}
                  <div className="flex flex-col gap-1">
                    <div className="flex justify-between font-mono text-[9px] text-muted-fg uppercase">
                      <span className="text-primary">ATAQUE ({comp.atkWinRate}%)</span>
                      <span className="text-sky-400">DEFESA ({comp.defWinRate}%)</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden flex">
                      <div className="bg-primary h-full" style={{ width: `${comp.atkWinRate}%` }} />
                      <div className="bg-sky-400 h-full" style={{ width: `${comp.defWinRate}%` }} />
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-[10px] font-mono text-muted-fg">
                  <span>HOLD ATIVO PARA DETALHES</span>
                  <span className="text-purple-400">VALORANT META ANALYSIS</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
