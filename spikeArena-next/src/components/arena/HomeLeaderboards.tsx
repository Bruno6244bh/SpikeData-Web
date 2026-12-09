import { useState, type ReactNode } from "react";
import { Gamepad2, ListChecks, Swords, Trophy, type LucideIcon } from "lucide-react";
import {
  useDailyGamesLeaderboard,
  useFantasyLeaderboard,
  usePickemLeaderboard,
} from "@/api/hooks/useArena";
import { useCombinedLeaderboard } from "@/api/hooks/useCombinedLeaderboard";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import SpikeLoader from "@/components/ui/SpikeLoader";
import SpikeError from "@/components/ui/SpikeError";

function rankBadgeClass(rank: number): string {
  if (rank === 1) return "text-amber-300 border-amber-400/50 bg-amber-400/15";
  if (rank === 2) return "text-slate-200 border-slate-300/40 bg-slate-300/10";
  if (rank === 3) return "text-orange-300 border-orange-400/40 bg-orange-400/10";
  return "text-muted-fg border-border bg-card-alt/60";
}

function formatPoints(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

interface LeaderboardShellProps {
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  accentColor: string;
  headerRight?: ReactNode;
  isLoading: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyText: string;
  onRetry: () => void;
  className?: string;
  children: ReactNode;
}

function LeaderboardShell({
  title,
  subtitle,
  icon: Icon,
  accentColor,
  headerRight,
  isLoading,
  isError,
  isEmpty,
  emptyText,
  onRetry,
  className = "",
  children,
}: LeaderboardShellProps) {
  const { t } = useLanguage();

  return (
    <section
      className={`clip-card bg-card border border-border-red flex flex-col min-h-0 overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-border bg-card-alt/70 flex items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="w-6 h-6 flex items-center justify-center border flex-shrink-0"
            style={{
              borderColor: `${accentColor}55`,
              background: `${accentColor}1a`,
            }}
          >
            <Icon className="w-3.5 h-3.5" style={{ color: accentColor }} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white leading-none truncate">
              {title}
            </h2>
            {subtitle && (
              <div className="font-mono text-[10px] text-muted-fg tracking-[0.08em] uppercase mt-0.5 truncate">
                {subtitle}
              </div>
            )}
          </div>
        </div>
        {headerRight && <div className="flex items-center gap-1.5 flex-shrink-0">{headerRight}</div>}
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-white/[0.05]">
        {isLoading ? (
          <div className="h-full flex items-center justify-center p-4">
            <SpikeLoader size="sm" />
          </div>
        ) : isError ? (
          <div className="h-full flex items-center justify-center p-3">
            <SpikeError
              compact
              title={title}
              description={t.common.sectionErrorTitle}
              onRetry={onRetry}
            />
          </div>
        ) : isEmpty ? (
          <div className="h-full flex items-center justify-center p-4 text-center font-mono text-xs text-muted-fg">
            {emptyText}
          </div>
        ) : (
          children
        )}
      </div>
    </section>
  );
}

interface LeaderboardRowProps {
  rank: number;
  nickname: string;
  isCurrentUser: boolean;
  youLabel: string;
  detail?: string;
  points: number;
  pointsUnit: string;
  pointsColorClass?: string;
}

function LeaderboardRow({
  rank,
  nickname,
  isCurrentUser,
  youLabel,
  detail,
  points,
  pointsUnit,
  pointsColorClass = "text-white",
}: LeaderboardRowProps) {
  return (
    <div
      className={`px-3 py-2 flex items-center justify-between gap-2 transition-colors ${
        isCurrentUser ? "bg-primary/10" : "hover:bg-white/[0.025]"
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-6 h-5 inline-flex items-center justify-center border font-mono text-[11px] font-bold tabular-nums flex-shrink-0 ${rankBadgeClass(
            rank
          )}`}
        >
          {rank}
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="font-display text-[13px] font-bold text-white uppercase truncate leading-tight">
              {nickname}
            </span>
            {isCurrentUser && (
              <span className="px-1 py-px bg-primary/20 border border-primary/50 font-mono text-[9px] font-bold text-primary uppercase flex-shrink-0">
                {youLabel}
              </span>
            )}
          </div>
          {detail && (
            <div className="font-mono text-[10px] text-muted-fg truncate leading-tight">
              {detail}
            </div>
          )}
        </div>
      </div>

      <div className="text-right flex-shrink-0 tabular-nums">
        <span className={`font-display text-sm font-extrabold leading-none ${pointsColorClass}`}>
          {formatPoints(points)}
        </span>
        <span className="font-mono text-[10px] text-muted-fg ml-1">{pointsUnit}</span>
      </div>
    </div>
  );
}

export function CombinedHomeLeaderboard({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const r = t.arena.homeRankings;
  const { entries: allEntries, isLoading, isError, refetch } = useCombinedLeaderboard();
  const entries = allEntries.slice(0, 10);
  const currentUserId = user ? Number(user.id) : null;

  return (
    <LeaderboardShell
      title={r.combinedTitle}
      subtitle={r.combinedSubtitle}
      icon={Trophy}
      accentColor="#f5a623"
      isLoading={isLoading}
      isError={isError}
      isEmpty={entries.length === 0}
      emptyText={r.emptyCombined}
      onRetry={refetch}
      className={className}
    >
      {entries.map((entry) => (
        <LeaderboardRow
          key={entry.userId}
          rank={entry.rank}
          nickname={entry.nickname}
          isCurrentUser={currentUserId === entry.userId}
          youLabel={r.youBadge}
          detail={`P ${formatPoints(entry.pickemPoints)} · F ${formatPoints(entry.fantasyPoints)} · M ${formatPoints(entry.dailyPoints)}`}
          points={entry.totalPoints}
          pointsUnit={r.ptsShort}
          pointsColorClass="text-warn"
        />
      ))}
    </LeaderboardShell>
  );
}

export function PickemHomeLeaderboard({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const r = t.arena.homeRankings;
  const { data, isLoading, isError, refetch } = usePickemLeaderboard(null);
  const entries = (data?.entries ?? []).slice(0, 5);
  const currentUserId = user ? Number(user.id) : null;

  return (
    <LeaderboardShell
      title={r.pickemTitle}
      icon={ListChecks}
      accentColor="#ff4655"
      isLoading={isLoading}
      isError={isError}
      isEmpty={entries.length === 0}
      emptyText={r.emptyPickem}
      onRetry={() => void refetch()}
      className={className}
    >
      {entries.map((entry) => (
        <LeaderboardRow
          key={entry.userId}
          rank={entry.rank}
          nickname={entry.nickname}
          isCurrentUser={currentUserId === entry.userId}
          youLabel={r.youBadge}
          detail={`${entry.winnerHits}W · ${entry.exactScoreHits}EX`}
          points={entry.totalPoints}
          pointsUnit={r.ptsShort}
          pointsColorClass="text-primary"
        />
      ))}
    </LeaderboardShell>
  );
}

export function FantasyHomeLeaderboard({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const r = t.arena.homeRankings;
  const [scope, setScope] = useState<"season" | "week">("season");
  const { data, isLoading, isError, refetch } = useFantasyLeaderboard(scope);
  const entries = (data?.entries ?? []).slice(0, 5);
  const currentUserId = user ? Number(user.id) : null;

  return (
    <LeaderboardShell
      title={r.fantasyTitle}
      icon={Swords}
      accentColor="#00d4aa"
      isLoading={isLoading}
      isError={isError}
      isEmpty={entries.length === 0}
      emptyText={r.emptyFantasy}
      onRetry={() => void refetch()}
      className={className}
      headerRight={
        <div className="flex border border-border bg-background/60 p-0.5">
          {(["season", "week"] as const).map((sKey) => (
            <button
              key={sKey}
              type="button"
              onClick={() => setScope(sKey)}
              className={`px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                scope === sKey
                  ? "bg-accent/20 text-accent"
                  : "text-muted-fg hover:text-white"
              }`}
            >
              {sKey === "season" ? r.seasonShort : r.weekShort}
            </button>
          ))}
        </div>
      }
    >
      {entries.map((entry) => (
        <LeaderboardRow
          key={entry.userId}
          rank={entry.rank}
          nickname={entry.nickname}
          isCurrentUser={currentUserId === entry.userId}
          youLabel={r.youBadge}
          detail={entry.captainIgn ? `👑 ${entry.captainIgn}` : undefined}
          points={entry.totalPoints}
          pointsUnit={r.ptsShort}
          pointsColorClass="text-accent"
        />
      ))}
    </LeaderboardShell>
  );
}

type DesktopModeTab = "combined" | "fantasy" | "pickem" | "minigames";

export function DesktopModeHomeLeaderboards({ className = "" }: { className?: string }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const r = t.arena.homeRankings;
  const [activeTab, setActiveTab] = useState<DesktopModeTab>("combined");
  const [fantasyScope, setFantasyScope] = useState<"season" | "week">("season");
  const [dailyScope, setDailyScope] = useState<"week" | "season">("week");
  const currentUserId = user ? Number(user.id) : null;

  const combined = useCombinedLeaderboard();
  const pickem = usePickemLeaderboard(null);
  const fantasy = useFantasyLeaderboard(fantasyScope);
  const daily = useDailyGamesLeaderboard(dailyScope);

  const combinedEntries = combined.entries.slice(0, 10);
  const pickemEntries = (pickem.data?.entries ?? []).slice(0, 10);
  const fantasyEntries = (fantasy.data?.entries ?? []).slice(0, 10);
  const dailyEntries = (daily.data?.entries ?? []).slice(0, 10);

  const tabs: { id: DesktopModeTab; label: string; icon: LucideIcon; color: string }[] = [
    { id: "combined", label: language === "pt" ? "Geral" : "Overall", icon: Trophy, color: "#f5a623" },
    { id: "fantasy", label: "Fantasy", icon: Swords, color: "#00d4aa" },
    { id: "pickem", label: "Pick'em", icon: ListChecks, color: "#ff4655" },
    { id: "minigames", label: "Minigames", icon: Gamepad2, color: "#38bdf8" },
  ];

  const isLoading =
    activeTab === "combined"
      ? combined.isLoading
      : activeTab === "pickem"
      ? pickem.isLoading
      : activeTab === "fantasy"
      ? fantasy.isLoading
      : daily.isLoading;

  const isError =
    activeTab === "combined"
      ? combined.isError
      : activeTab === "pickem"
      ? pickem.isError
      : activeTab === "fantasy"
      ? fantasy.isError
      : daily.isError;

  const isEmpty =
    activeTab === "combined"
      ? combinedEntries.length === 0
      : activeTab === "pickem"
      ? pickemEntries.length === 0
      : activeTab === "fantasy"
      ? fantasyEntries.length === 0
      : dailyEntries.length === 0;

  const emptyText =
    activeTab === "combined"
      ? r.emptyCombined
      : activeTab === "pickem"
      ? r.emptyPickem
      : activeTab === "fantasy"
      ? r.emptyFantasy
      : language === "pt"
      ? "Nenhum desafio diário pontuado ainda."
      : "No daily challenges scored yet.";

  const handleRetry = () => {
    if (activeTab === "combined") combined.refetch();
    else if (activeTab === "pickem") void pickem.refetch();
    else if (activeTab === "fantasy") void fantasy.refetch();
    else void daily.refetch();
  };

  return (
    <section
      className={`clip-card bg-card border border-border-red flex flex-col overflow-hidden ${className}`}
    >
      <div className="p-2 border-b border-border bg-card-alt/70 space-y-1.5 flex-shrink-0">
        <div className="flex items-stretch gap-1 bg-background/60 p-0.5 border border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex-auto min-w-0 min-h-[30px] px-1.5 py-1 flex items-center justify-center gap-1 font-display text-[11px] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                  isActive
                    ? "bg-card-alt text-white border border-border-red shadow-sm"
                    : "text-muted-fg hover:text-fg-dim border border-transparent"
                }`}
              >
                <Icon
                  className="w-3 h-3 flex-shrink-0"
                  style={{ color: isActive ? tab.color : undefined }}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "combined" && (
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg truncate">
              {r.combinedSubtitle}
            </span>
          </div>
        )}

        {(activeTab === "fantasy" || activeTab === "minigames") && (
          <div className="flex items-center justify-between gap-2 px-0.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg truncate">
              {activeTab === "minigames"
                ? dailyScope === "week"
                  ? daily.data?.weekCode || (language === "pt" ? "Semana atual" : "This week")
                  : language === "pt"
                  ? "Temporada"
                  : "Season"
                : fantasyScope === "week"
                ? language === "pt"
                  ? "Semana atual"
                  : "This week"
                : language === "pt"
                ? "Temporada"
                : "Season"}
            </span>
            <div className="flex border border-border bg-background/60 p-0.5 flex-shrink-0">
              {activeTab === "fantasy"
                ? (["season", "week"] as const).map((sKey) => (
                    <button
                      key={sKey}
                      type="button"
                      onClick={() => setFantasyScope(sKey)}
                      className={`px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                        fantasyScope === sKey
                          ? "bg-accent/20 text-accent"
                          : "text-muted-fg hover:text-white"
                      }`}
                    >
                      {sKey === "season" ? r.seasonShort : r.weekShort}
                    </button>
                  ))
                : (["week", "season"] as const).map((sKey) => (
                    <button
                      key={sKey}
                      type="button"
                      onClick={() => setDailyScope(sKey)}
                      className={`px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                        dailyScope === sKey
                          ? "bg-sky-400/20 text-sky-300"
                          : "text-muted-fg hover:text-white"
                      }`}
                    >
                      {sKey === "season" ? r.seasonShort : r.weekShort}
                    </button>
                  ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-white/[0.05]">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <SpikeLoader size="sm" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center p-3">
            <SpikeError
              compact
              title={
                activeTab === "combined"
                  ? r.combinedTitle
                  : activeTab === "pickem"
                  ? r.pickemTitle
                  : activeTab === "fantasy"
                  ? r.fantasyTitle
                  : "Minigames"
              }
              description={t.common.sectionErrorTitle}
              onRetry={handleRetry}
            />
          </div>
        ) : isEmpty ? (
          <div className="py-8 px-4 text-center font-mono text-xs text-muted-fg">
            {emptyText}
          </div>
        ) : activeTab === "combined" ? (
          combinedEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`P ${formatPoints(entry.pickemPoints)} · F ${formatPoints(entry.fantasyPoints)} · M ${formatPoints(entry.dailyPoints)}`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-warn"
            />
          ))
        ) : activeTab === "pickem" ? (
          pickemEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`${entry.winnerHits}W · ${entry.exactScoreHits}EX`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-primary"
            />
          ))
        ) : activeTab === "fantasy" ? (
          fantasyEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={entry.captainIgn ? `👑 ${entry.captainIgn}` : undefined}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-accent"
            />
          ))
        ) : (
          dailyEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`${entry.gamesCompleted}D · ${entry.wins}W`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-sky-300"
            />
          ))
        )}
      </div>
    </section>
  );
}

type MobileLeaderboardTab = "combined" | "pickem" | "fantasy" | "minigames";

export function MobileHomeLeaderboards({ className = "" }: { className?: string }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const r = t.arena.homeRankings;
  const [activeTab, setActiveTab] = useState<MobileLeaderboardTab>("combined");
  const [fantasyScope, setFantasyScope] = useState<"season" | "week">("season");
  const [dailyScope, setDailyScope] = useState<"week" | "season">("week");
  const currentUserId = user ? Number(user.id) : null;

  const combined = useCombinedLeaderboard();
  const pickem = usePickemLeaderboard(null);
  const fantasy = useFantasyLeaderboard(fantasyScope);
  const daily = useDailyGamesLeaderboard(dailyScope);

  const combinedEntries = combined.entries.slice(0, 10);
  const pickemEntries = (pickem.data?.entries ?? []).slice(0, 5);
  const fantasyEntries = (fantasy.data?.entries ?? []).slice(0, 5);
  const dailyEntries = (daily.data?.entries ?? []).slice(0, 5);

  const tabs: { id: MobileLeaderboardTab; label: string; icon: LucideIcon; color: string }[] = [
    { id: "combined", label: language === "pt" ? "Geral" : "Overall", icon: Trophy, color: "#f5a623" },
    { id: "fantasy", label: "Fantasy", icon: Swords, color: "#00d4aa" },
    { id: "pickem", label: "Pick'em", icon: ListChecks, color: "#ff4655" },
    { id: "minigames", label: "Games", icon: Gamepad2, color: "#38bdf8" },
  ];

  const isLoading =
    activeTab === "combined"
      ? combined.isLoading
      : activeTab === "pickem"
      ? pickem.isLoading
      : activeTab === "fantasy"
      ? fantasy.isLoading
      : daily.isLoading;

  const isError =
    activeTab === "combined"
      ? combined.isError
      : activeTab === "pickem"
      ? pickem.isError
      : activeTab === "fantasy"
      ? fantasy.isError
      : daily.isError;

  const isEmpty =
    activeTab === "combined"
      ? combinedEntries.length === 0
      : activeTab === "pickem"
      ? pickemEntries.length === 0
      : activeTab === "fantasy"
      ? fantasyEntries.length === 0
      : dailyEntries.length === 0;

  const emptyText =
    activeTab === "combined"
      ? r.emptyCombined
      : activeTab === "pickem"
      ? r.emptyPickem
      : activeTab === "fantasy"
      ? r.emptyFantasy
      : language === "pt"
      ? "Nenhum desafio diário pontuado ainda."
      : "No daily challenges scored yet.";

  const handleRetry = () => {
    if (activeTab === "combined") combined.refetch();
    else if (activeTab === "pickem") void pickem.refetch();
    else if (activeTab === "fantasy") void fantasy.refetch();
    else void daily.refetch();
  };

  return (
    <section
      className={`clip-card bg-card border border-border-red flex flex-col overflow-hidden ${className}`}
    >
      {/* Segmented Tabs Header */}
      <div className="p-2 border-b border-border bg-card-alt/70 flex items-center justify-between gap-2">
        <div className="grid grid-cols-4 gap-1 flex-1 bg-background/60 p-0.5 border border-border">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[36px] px-1.5 py-1.5 flex items-center justify-center gap-1 font-display text-[11px] font-bold uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                  isActive
                    ? "bg-card-alt text-white border border-border-red shadow-sm"
                    : "text-muted-fg hover:text-fg-dim border border-transparent"
                }`}
              >
                <Icon
                  className="w-3.5 h-3.5 flex-shrink-0"
                  style={{ color: isActive ? tab.color : undefined }}
                />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "fantasy" && (
          <div className="flex border border-border bg-background/60 p-0.5 flex-shrink-0">
            {(["season", "week"] as const).map((sKey) => (
              <button
                key={sKey}
                type="button"
                onClick={() => setFantasyScope(sKey)}
                className={`px-2 py-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                  fantasyScope === sKey
                    ? "bg-accent/20 text-accent"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                {sKey === "season" ? r.seasonShort : r.weekShort}
              </button>
            ))}
          </div>
        )}

        {activeTab === "minigames" && (
          <div className="flex border border-border bg-background/60 p-0.5 flex-shrink-0">
            {(["week", "season"] as const).map((sKey) => (
              <button
                key={sKey}
                type="button"
                onClick={() => setDailyScope(sKey)}
                className={`px-2 py-1.5 font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                  dailyScope === sKey
                    ? "bg-sky-400/20 text-sky-300"
                    : "text-muted-fg hover:text-white"
                }`}
              >
                {sKey === "season" ? r.seasonShort : r.weekShort}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Dynamic-height body capped at 280px (no empty black voids) */}
      <div className="max-h-[280px] overflow-y-auto divide-y divide-white/[0.05]">
        {isLoading ? (
          <div className="flex items-center justify-center py-6">
            <SpikeLoader size="sm" />
          </div>
        ) : isError ? (
          <div className="flex items-center justify-center p-3">
            <SpikeError
              compact
              title={
                activeTab === "combined"
                  ? r.combinedTitle
                  : activeTab === "pickem"
                  ? r.pickemTitle
                  : activeTab === "fantasy"
                  ? r.fantasyTitle
                  : "Minigames"
              }
              description={t.common.sectionErrorTitle}
              onRetry={handleRetry}
            />
          </div>
        ) : isEmpty ? (
          <div className="py-6 px-4 text-center font-mono text-xs text-muted-fg">
            {emptyText}
          </div>
        ) : activeTab === "combined" ? (
          combinedEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`P ${formatPoints(entry.pickemPoints)} · F ${formatPoints(entry.fantasyPoints)} · M ${formatPoints(entry.dailyPoints)}`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-warn"
            />
          ))
        ) : activeTab === "pickem" ? (
          pickemEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`${entry.winnerHits}W · ${entry.exactScoreHits}EX`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-primary"
            />
          ))
        ) : activeTab === "fantasy" ? (
          fantasyEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={entry.captainIgn ? `👑 ${entry.captainIgn}` : undefined}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-accent"
            />
          ))
        ) : (
          dailyEntries.map((entry) => (
            <LeaderboardRow
              key={entry.userId}
              rank={entry.rank}
              nickname={entry.nickname}
              isCurrentUser={currentUserId === entry.userId}
              youLabel={r.youBadge}
              detail={`${entry.gamesCompleted}D · ${entry.wins}W`}
              points={entry.totalPoints}
              pointsUnit={r.ptsShort}
              pointsColorClass="text-sky-300"
            />
          ))
        )}
      </div>
    </section>
  );
}
