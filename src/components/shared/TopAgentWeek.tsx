import { AlertTriangle, RefreshCw } from "lucide-react";
import { useWeeklyMostPlayed } from "@/api/hooks/useStats";
import { ROLE_COLORS } from "@/lib/constants";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import { getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import { useLanguage } from "@/context/LanguageContext";
import AssetImage from "@/components/ui/AssetImage";

export default function TopAgentWeek() {
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = useWeeklyMostPlayed();

  if (isLoading) {
    return (
      <div className="bg-card border border-border p-4">
        <Skeleton className="h-4 w-32 mb-2.5" />
        <Skeleton className="h-12 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="clip-card bg-card border border-border-red p-4 space-y-2.5" role="alert">
        <div className="flex items-center gap-2 font-display text-xs tracking-[0.14em] uppercase text-primary font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t.topAgentWeek.title}</span>
        </div>
        <p className="text-xs text-muted-fg font-mono">{t.common.sectionErrorTitle}</p>
        <Button variant="primary" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.common.retry}</span>
        </Button>
      </div>
    );
  }

  const agentData = data?.most_played_agent;
  if (!agentData || !agentData.agent) {
    return (
      <div className="bg-card border border-border p-4">
        <div className="font-display text-xs tracking-[0.14em] uppercase text-muted-fg mb-2.5">
          {t.topAgentWeek.title}
        </div>
        <div className="text-xs text-muted-fg font-mono">{t.topAgentWeek.noData}</div>
      </div>
    );
  }

  const agent = agentData.agent;
  const roleColor = ROLE_COLORS[agent.role] || "#94a3b8";
  const initialIcon = getAgentIconUrl(agent.icon_url || agent.name);
  const localizedRole = (t.roles as any)[agent.role] || agent.role;

  return (
    <div className="bg-card border border-border p-4">
      <div className="font-display text-xs tracking-[0.14em] uppercase text-muted-fg mb-2.5">
        {t.topAgentWeek.title}
      </div>
      <div className="flex items-center gap-3.5">
        <div className="w-11 h-11 bg-primary-dim border border-border-red flex items-center justify-center flex-shrink-0 overflow-hidden relative">
          <AssetImage
            src={initialIcon}
            fallbackSrc={getAgentCdnFallbackIcon(agent.name)}
            alt={agent.name}
            className="w-full h-full object-contain p-1"
            fallbackClassName="p-0"
          />
        </div>
        <div className="flex-1">
          <div className="font-display text-[22px] font-extrabold text-white leading-none">{agent.name}</div>
          <div className="font-mono text-xs mt-0.5 uppercase" style={{ color: roleColor }}>{localizedRole}</div>
        </div>
        <div className="text-right">
          <div className="font-display text-[24px] font-extrabold text-white leading-none">{agentData.pick_rate.toFixed(1)}%</div>
          <div className="font-mono text-xs text-muted-fg mt-0.5">{t.topAgentWeek.pickRate}</div>
        </div>
      </div>
      <div className="stat-bar-track mt-3">
        <div className="progress-red h-full rounded-sm" style={{ width: `${Math.min(100, agentData.pick_rate)}%` }} />
      </div>
      <div className="flex justify-between mt-2">
        <div className="font-mono text-xs text-muted-fg">
          {t.topAgentWeek.picks} <span className="text-accent">{agentData.times_picked}</span>
        </div>
        <div className="font-mono text-xs text-muted-fg">
          {t.topAgentWeek.week} <span className="text-white">{data.week_start} - {data.week_end}</span>
        </div>
      </div>
    </div>
  );
}

