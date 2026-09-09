import { useAgentsStats } from "@/api/hooks/useAgentsStats";
import AgentFilterBar from "@/components/agents/AgentFilterBar";
import AllAgentsSection from "@/components/agents/AllAgentsSection";
import MostPickedChartSection from "@/components/agents/MostPickedChartSection";

export default function AgentsPage() {
  const {
    filters,
    agentStats,
    setRoleFilter,
    setMapFilter,
    setTournamentFilter,
    setRegionFilter,
    setTimeRangeFilter,
    setSearchQuery,
    resetFilters,
  } = useAgentsStats();

  return (
    <div className="flex flex-col gap-8 pb-12 fade-in">
      {/* Global Filter Bar (Filters entire page: both chart and individual agents) */}
      <AgentFilterBar
        filters={filters}
        onRoleChange={setRoleFilter}
        onMapChange={setMapFilter}
        onTournamentChange={setTournamentFilter}
        onRegionChange={setRegionFilter}
        onTimeRangeChange={setTimeRangeFilter}
        onSearchChange={setSearchQuery}
        onReset={resetFilters}
      />

      {/* Section 1: Most Picked Agents Chart (Bar Chart only, before individual agents) */}
      <MostPickedChartSection agentStats={agentStats} />

      {/* Section 2: All Agents Roster (Individual Agents) */}
      <AllAgentsSection agentsStats={agentStats} selectedRole={filters.role} />
    </div>
  );
}

