import { Link } from "react-router-dom";
import { useAgentsStats } from "@/api/hooks/useAgentsStats";
import { useLanguage } from "@/context/LanguageContext";
import AgentFilterBar from "@/components/agents/AgentFilterBar";
import AllAgentsSection from "@/components/agents/AllAgentsSection";
import MostPickedChartSection from "@/components/agents/MostPickedChartSection";
import { Sparkles, Users, BarChart2, Layers, ArrowRight } from "lucide-react";

export default function AgentsPage() {
  const { t } = useLanguage();
  const {
    filters,
    agentStats,
    teamCompositions,
    setRoleFilter,
    setMapFilter,
    setTournamentFilter,
    setRegionFilter,
    setSearchQuery,
    resetFilters,
  } = useAgentsStats();

  return (
    <div className="flex flex-col gap-8 pb-12 fade-in">
      {/* Hero Header Banner */}
      <div className="clip-card bg-gradient-to-r from-card via-card-alt to-card border border-border-red p-6 relative overflow-hidden shadow-2xl">
        <div className="absolute right-0 top-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 clip-badge bg-primary text-white font-mono text-[10px] font-bold tracking-[0.14em] uppercase">
                {t.agents.intelBadge}
              </span>
              <span className="font-mono text-[11px] text-muted-fg">
                {t.agents.subtitle}
              </span>
            </div>

            <h1 className="font-display text-[36px] md:text-[44px] font-black tracking-[0.04em] text-white uppercase leading-none">
              {t.agents.title}
            </h1>
            <p className="font-body text-[14px] text-fg-dim max-w-2xl mt-2">
              {t.agents.desc}
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 font-mono text-center flex-shrink-0 bg-background/60 p-3 border border-border">
            <div className="flex flex-col items-center">
              <Sparkles className="w-4 h-4 text-primary mb-1" />
              <span className="text-[18px] font-bold text-white leading-none">26</span>
              <span className="text-[9px] text-muted-fg uppercase mt-1">{t.agents.metricAgents}</span>
            </div>
            <div className="flex flex-col items-center border-x border-border px-3">
              <BarChart2 className="w-4 h-4 text-accent mb-1" />
              <span className="text-[18px] font-bold text-accent leading-none">100%</span>
              <span className="text-[9px] text-muted-fg uppercase mt-1">{t.agents.metricVct}</span>
            </div>
            <div className="flex flex-col items-center">
              <Users className="w-4 h-4 text-purple-400 mb-1" />
              <span className="text-[18px] font-bold text-purple-400 leading-none">
                {teamCompositions.length}
              </span>
              <span className="text-[9px] text-muted-fg uppercase mt-1">{t.agents.metricComps}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Filter Bar */}
      <AgentFilterBar
        filters={filters}
        onRoleChange={setRoleFilter}
        onMapChange={setMapFilter}
        onTournamentChange={setTournamentFilter}
        onRegionChange={setRegionFilter}
        onSearchChange={setSearchQuery}
        onReset={resetFilters}
      />

      {/* Section 1: All Agents (Roster) */}
      <AllAgentsSection agentsStats={agentStats} selectedRole={filters.role} />

      {/* Section 2: Most Picked Agents Chart / Graph */}
      <MostPickedChartSection agentStats={agentStats} />

      {/* Dedicated Comps Hub Redirect Banner */}
      <div className="clip-card bg-gradient-to-r from-purple-950/60 via-card to-card border border-purple-500/60 p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start gap-4 z-10">
          <div className="w-12 h-12 clip-badge bg-purple-600/30 border border-purple-500 flex items-center justify-center text-purple-300 flex-shrink-0">
            <Layers className="w-6 h-6" />
          </div>

          <div>
            <span className="px-2.5 py-0.5 clip-badge bg-purple-500/20 text-purple-300 font-mono text-[9px] font-bold uppercase tracking-wider">
              {t.agents.promoBadge}
            </span>
            <h3 className="font-display text-[22px] md:text-[26px] font-black text-white uppercase tracking-wide leading-tight mt-1">
              {t.agents.promoTitle}
            </h3>
            <p className="font-body text-[13.5px] text-fg-dim max-w-2xl mt-1">
              {t.agents.promoDesc}
            </p>
          </div>
        </div>

        <Link
          to="/comps"
          className="clip-btn bg-purple-600 hover:bg-purple-500 text-white font-display text-[13px] font-extrabold px-6 py-3 uppercase tracking-wider flex items-center gap-2 no-underline shadow-lg shadow-purple-600/30 hover:scale-105 transition-all flex-shrink-0 z-10"
        >
          <span>{t.agents.promoBtn}</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

