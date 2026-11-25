import { Users } from "lucide-react";
import type { AgentBreakdownItem } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { formatRating } from "@/lib/formatters";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";

interface PlayerAgentPoolSectionProps {
  agentPool: AgentBreakdownItem[];
}

export default function PlayerAgentPoolSection({ agentPool }: PlayerAgentPoolSectionProps) {
  const { t } = useLanguage();

  const totalMaps = agentPool.reduce((acc, curr) => acc + curr.maps_played, 0) || 1;

  // Sorted by maps played descending
  const sortedPool = [...agentPool].sort((a, b) => b.maps_played - a.maps_played);

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1 pb-4 border-b border-border-red/40">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide uppercase">
            {t.players.agentPoolTitle}
          </h2>
          <span className="font-mono text-xs text-muted-fg px-2 py-0.5 rounded-xs bg-white/5 border border-white/10">
            {agentPool.length} {t.players.agentsCount}
          </span>
        </div>
        <p className="font-body text-[13.5px] text-muted-fg max-w-2xl">
          {t.players.agentPoolSubtitle}
        </p>
      </div>

      {/* Agents Breakdown Grid */}
      {sortedPool.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedPool.map((item) => {
            const usagePercent = Math.round((item.maps_played / totalMaps) * 100);
            const rating = formatRating(item.avg_rating_3 ?? item.avg_rating);
            const acs = item.avg_acs ? Math.round(item.avg_acs) : "—";
            const kd = item.avg_kd_ratio ? Number(item.avg_kd_ratio).toFixed(2) : "—";
            const adr = item.avg_adr ? Math.round(Number(item.avg_adr)) : "—";

            return (
              <div
                key={item.agent.id}
                className="clip-card bg-card border border-border-red/60 hover:border-border-red p-4 sm:p-5 flex flex-col gap-4 transition-all"
              >
                <div className="flex items-center justify-between gap-3">
                  {/* Agent Icon + Name + Role */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 rounded-xs overflow-hidden bg-black/50 border border-white/10 flex-shrink-0 flex items-center justify-center p-1">
                      <AssetImage
                        src={item.agent.icon_url || getAgentIconUrl(item.agent.name)}
                        fallbackSrc={getAgentCdnFallbackIcon(item.agent.name)}
                        alt={item.agent.name}
                        className="w-full h-full object-contain"
                      />
                    </div>

                    <div className="flex flex-col">
                      <div className="flex items-center gap-2">
                        <span className="font-display text-xl font-black text-white tracking-wide uppercase">
                          {item.agent.name}
                        </span>
                        <span className="clip-badge px-2 py-0.5 bg-primary/10 border border-primary/30 font-mono text-xs font-bold text-primary uppercase">
                          {item.agent.role}
                        </span>
                      </div>
                      <span className="font-mono text-xs text-muted-fg mt-0.5">
                        {item.maps_played} {item.maps_played === 1 ? t.players.mapPlayed : t.players.mapsPlayedUnit}
                      </span>
                    </div>
                  </div>

                  {/* Usage % Badge */}
                  <div className="flex flex-col items-end">
                    <span className="font-display text-2xl font-black text-white leading-none">
                      {usagePercent}%
                    </span>
                    <span className="font-mono text-xs text-muted-fg uppercase tracking-wider font-bold">
                      {t.players.usageRate}
                    </span>
                  </div>
                </div>

                {/* Progress Bar of Usage */}
                <div className="w-full bg-white/5 h-2 rounded-xs overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-xs transition-all duration-500"
                    style={{ width: `${Math.min(usagePercent, 100)}%` }}
                  />
                </div>

                {/* Numeric Metrics Row */}
                <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/5 text-center">
                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-muted-fg uppercase font-bold">
                      {t.players.statRating}
                    </span>
                    <span className="font-display text-[16px] font-black text-amber-400 mt-0.5">
                      {rating}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-muted-fg uppercase font-bold">
                      {t.players.statAcs}
                    </span>
                    <span className="font-display text-[16px] font-black text-white mt-0.5">
                      {acs}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-muted-fg uppercase font-bold">
                      {t.players.statKd}
                    </span>
                    <span className="font-display text-[16px] font-black text-emerald-400 mt-0.5">
                      {kd}
                    </span>
                  </div>

                  <div className="flex flex-col">
                    <span className="font-mono text-xs text-muted-fg uppercase font-bold">
                      {t.players.statAdr}
                    </span>
                    <span className="font-display text-[16px] font-black text-sky-300 mt-0.5 tabular-nums">
                      {adr}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="clip-card bg-card border border-border p-10 text-center text-muted-fg font-mono text-sm">
          {t.players.noAgentBreakdown}
        </div>
      )}
    </div>
  );
}
