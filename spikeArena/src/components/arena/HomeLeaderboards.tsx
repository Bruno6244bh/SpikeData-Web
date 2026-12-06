import { useState, type ReactNode } from "react";
import { ListChecks, Swords, Trophy, type LucideIcon } from "lucide-react";
import { useFantasyLeaderboard, usePickemLeaderboard } from "@/api/hooks/useArena";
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
  /** Render only the body (and headerRight) so the list can live inside a tabbed card. */
  embedded?: boolean;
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
  embedded = false,
  children,
}: LeaderboardShellProps) {
  const { t } = useLanguage();

  if (embedded) {
    return (
      <div className={className}>
        {headerRight && <div className="flex items-center justify-end px-3 pt-3">{headerRight}</div>}
        {isLoading ? (
          <div className="flex items-center justify-center p-6">
            <SpikeLoader size="sm" />
          </div>
        ) : isError ? (
          <div className="p-3">
            <SpikeError
              compact
              tone="warn"
              title={title}
              description={t.common.sectionErrorTitle}
              onRetry={onRetry}
            />
          </div>
        ) : isEmpty ? (
          <div className="p-6 text-center font-mono text-xs text-muted-fg">{emptyText}</div>
        ) : (
          <div className="divide-y divide-white/[0.05]">{children}</div>
        )}
      </div>
    );
  }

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

type EmbedProps = { className?: string; embedded?: boolean };

export function CombinedHomeLeaderboard({ className = "", embedded = false }: EmbedProps) {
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
      embedded={embedded}
    >
      {entries.map((entry) => (
        <LeaderboardRow
          key={entry.userId}
          rank={entry.rank}
          nickname={entry.nickname}
          isCurrentUser={currentUserId === entry.userId}
          youLabel={r.youBadge}
          detail={`P ${formatPoints(entry.pickemPoints)} · F ${formatPoints(entry.fantasyPoints)}`}
          points={entry.totalPoints}
          pointsUnit={r.ptsShort}
          pointsColorClass="text-warn"
        />
      ))}
    </LeaderboardShell>
  );
}

export function PickemHomeLeaderboard({ className = "", embedded = false }: EmbedProps) {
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
      embedded={embedded}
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

export function FantasyHomeLeaderboard({ className = "", embedded = false }: EmbedProps) {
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
      embedded={embedded}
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
