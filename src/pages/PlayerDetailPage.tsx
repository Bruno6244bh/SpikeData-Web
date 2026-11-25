import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Swords,
  ArrowLeftRight,
  Trophy,
  Users,
  AlertCircle,
  Shield,
  ArrowRight,
} from "lucide-react";
import { usePlayerDetail } from "@/api/hooks/usePlayerDetail";
import { useLanguage } from "@/context/LanguageContext";
import PlayerHeroHeader from "@/components/players/PlayerHeroHeader";
import PlayerMatchesSection from "@/components/players/PlayerMatchesSection";
import PlayerTransfersSection from "@/components/players/PlayerTransfersSection";
import PlayerTrophiesSection from "@/components/players/PlayerTrophiesSection";
import PlayerAgentPoolSection from "@/components/players/PlayerAgentPoolSection";
import Skeleton from "@/components/ui/Skeleton";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import { getPlayerPhotoUrl, getAgentIconUrl, getAgentCdnFallbackIcon } from "@/lib/assets";
import { formatRating } from "@/lib/formatters";

type DetailTab = "overview" | "matches" | "transfers" | "trophies" | "agentPool";

export default function PlayerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();

  const [activeTab, setActiveTab] = useState<DetailTab>("overview");

  const {
    player,
    stats,
    transfers,
    trophies,
    matches,
    isMatchesLoading,
    teammates,
    agentPool,
    isLoading,
  } = usePlayerDetail(id);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 py-6 pb-12 fade-in">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-64 w-full" />
        <div className="flex gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-28" />
          ))}
        </div>
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!player) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-primary" />
        <h2 className="font-display text-3xl font-black text-white uppercase">
          {t.players.notFoundTitle}
        </h2>
        <p className="font-body text-muted-fg max-w-md">
          {t.players.notFoundDesc}
        </p>
        <Link
          to="/players"
          className="mt-2 clip-btn bg-[var(--color-primary-btn)] hover:bg-[#b91c2c] text-white font-display text-[13px] font-bold px-5 py-2 uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {t.players.backToList}
        </Link>
      </div>
    );
  }

  const tabs: Array<{ key: DetailTab; label: string; icon: any; count?: number }> = [
    { key: "overview", label: t.players.tabOverview, icon: LayoutDashboard },
    { key: "matches", label: t.players.tabMatches, icon: Swords, count: matches.length },
    { key: "transfers", label: t.players.tabTransfers, icon: ArrowLeftRight, count: transfers.length },
    { key: "trophies", label: t.players.tabTrophies, icon: Trophy, count: trophies.length },
    { key: "agentPool", label: t.players.tabAgentPool, icon: Users, count: agentPool.length },
  ];

  return (
    <div className="flex flex-col gap-8 pb-16 fade-in">
      {/* 1. Cinematic Hero Header */}
      <PlayerHeroHeader player={player} stats={stats} />

      {/* 2. Modern Navigation Tabs Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-border-red/40 pb-px no-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;

          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-3 font-display text-[13px] font-bold uppercase tracking-wider border-b-2 transition-all duration-150 whitespace-nowrap cursor-pointer ${
                isActive
                  ? "border-primary text-primary bg-primary/[0.05]"
                  : "border-transparent text-muted-fg hover:text-white hover:border-white/20"
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted-fg"}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`font-mono text-xs px-1.5 py-0.2 rounded-xs ${
                    isActive ? "bg-primary/20 text-primary" : "bg-white/5 text-muted-fg"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* 3. Tab Contents */}
      <div className="min-h-[400px]">
        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="flex flex-col gap-8 fade-in">
            {/* Teammates Card + Quick summary */}
            {teammates && teammates.length > 0 && (
              <div className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <h2 className="font-display text-xl font-bold text-white uppercase tracking-wide">
                      {t.players.teammatesTitle} ({player.current_team?.name || "Roster"})
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-muted-fg">
                    {t.players.teammatesSubtitle}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {teammates.map((mate) => (
                    <div
                      key={mate.id}
                      className={`clip-card p-3 flex flex-col items-center text-center gap-2 transition-all border ${
                        mate.ign.toLowerCase() === player.ign.toLowerCase()
                          ? "bg-primary/10 border-primary/50"
                          : "bg-card border-border-red/40 hover:border-border-red"
                      }`}
                    >
                      <div className="w-12 h-12 rounded-full bg-card-alt border border-white/10 flex items-center justify-center overflow-hidden">
                        <AssetImage
                          src={mate.photo_url ? getPlayerPhotoUrl(mate.photo_url) : null}
                          alt={mate.ign}
                          className="w-full h-full object-cover"
                          fallbackClassName="rounded-full text-lg font-black"
                        />
                      </div>

                      <div className="flex flex-col min-w-0 w-full">
                        <span className="font-display text-[15px] font-black text-white uppercase tracking-wide truncate">
                          {mate.ign}
                        </span>
                        <span className="font-mono text-xs text-[#ff8590] uppercase font-bold">
                          {mate.role || "Player"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compact Top Agents Summary (full breakdown lives in Agent Pool tab) */}
            {agentPool && agentPool.length > 0 && (
              <section className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    <h2 className="font-display text-xl font-bold text-white uppercase tracking-wide">
                      {t.players.topAgentsSummary}
                    </h2>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab("agentPool")}>
                    <span>{t.players.viewFullAgentPool} ({agentPool.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[...agentPool]
                    .sort((a, b) => b.maps_played - a.maps_played)
                    .slice(0, 3)
                    .map((item) => (
                      <div
                        key={item.agent.id}
                        className="clip-card bg-card border border-border-red/50 p-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <AssetImage
                            src={item.agent.icon_url || getAgentIconUrl(item.agent.name)}
                            fallbackSrc={getAgentCdnFallbackIcon(item.agent.name)}
                            alt={item.agent.name}
                            className="w-10 h-10 object-contain flex-shrink-0"
                            fallbackMode="icon"
                          />
                          <div className="min-w-0">
                            <div className="font-display text-base font-black text-white uppercase truncate">
                              {item.agent.name}
                            </div>
                            <div className="font-mono text-xs text-muted-fg">
                              {item.maps_played} {item.maps_played === 1 ? t.players.mapPlayed : t.players.mapsPlayedUnit}
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono tabular-nums flex-shrink-0">
                          <div className="text-sm font-bold text-accent">
                            {formatRating(item.avg_rating_3 ?? item.avg_rating)}
                          </div>
                          <div className="text-xs text-muted-fg">{t.players.statRating}</div>
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Recent Matches Preview (last 2 series, full history lives in Matches tab) */}
            <section className="flex flex-col gap-3">
              <PlayerMatchesSection
                matches={matches.slice(0, 2)}
                playerIgn={player.ign}
                isLoading={isMatchesLoading}
              />
              {matches.length > 2 && (
                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" onClick={() => setActiveTab("matches")}>
                    <span>{t.players.viewAllMatches} ({matches.length})</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* MATCHES TAB */}
        {activeTab === "matches" && (
          <div className="fade-in">
            <PlayerMatchesSection
              matches={matches}
              playerIgn={player.ign}
              isLoading={isMatchesLoading}
            />
          </div>
        )}

        {/* TRANSFERS TAB */}
        {activeTab === "transfers" && (
          <div className="fade-in">
            <PlayerTransfersSection transfers={transfers} />
          </div>
        )}

        {/* TROPHIES TAB */}
        {activeTab === "trophies" && (
          <div className="fade-in">
            <PlayerTrophiesSection trophies={trophies} />
          </div>
        )}

        {/* AGENT POOL TAB */}
        {activeTab === "agentPool" && (
          <div className="fade-in">
            <PlayerAgentPoolSection agentPool={agentPool} />
          </div>
        )}
      </div>
    </div>
  );
}
