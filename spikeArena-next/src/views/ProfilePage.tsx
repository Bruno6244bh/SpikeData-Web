"use client";

import { Crown, Flame, Gamepad2, Medal, Trophy, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useArenaProfile, type DailyGameKey } from "@/api/hooks/useArena";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";

const DAILY_GAMES: Array<{ key: DailyGameKey; label: string }> = [
  { key: "valogrid", label: "ValoGrid" },
  { key: "guess_player", label: "Guess Player" },
  { key: "guess_org", label: "Guess Team" },
  { key: "guess_career", label: "Guess Career" },
];

function formatPoints(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

function rankBadgeClass(rank: number | null): string {
  if (rank === 1) return "text-amber-300 border-amber-400/50 bg-amber-400/15";
  if (rank === 2) return "text-slate-200 border-slate-300/40 bg-slate-300/10";
  if (rank === 3) return "text-orange-300 border-orange-400/40 bg-orange-400/10";
  if (rank !== null) return "text-fg border-border bg-card-alt/80";
  return "text-muted-fg border-border/70 bg-card-alt/40";
}

function LeaderboardRankBadge({
  rank,
  totalPlayers,
  label,
}: {
  rank: number | null;
  totalPlayers: number;
  label: string;
}) {
  return (
    <div className="pt-2 flex items-center justify-between gap-2 border-t border-border/60">
      <span className="font-mono text-[10px] uppercase tracking-wider text-muted-fg">
        {label}
      </span>
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 border font-mono text-xs font-bold tabular-nums ${rankBadgeClass(
          rank
        )}`}
      >
        <Medal className="w-3 h-3" />
        {rank !== null ? (
          <>
            #{rank}
            {totalPlayers > 0 && (
              <span className="text-[10px] font-normal opacity-75">/{totalPlayers}</span>
            )}
          </>
        ) : (
          "—"
        )}
      </span>
    </div>
  );
}

export default function ProfilePage() {
  const { user, isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const { data: profile, isLoading } = useArenaProfile(isAuthenticated);

  if (authLoading || (isAuthenticated && isLoading)) {
    return (
      <div className="max-w-3xl mx-auto py-16 flex justify-center">
        <SpikeLoader />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card variant="accent" className="p-6 text-center space-y-4">
          <User className="w-8 h-8 text-primary mx-auto" />
          <h1 className="font-display text-2xl font-extrabold uppercase text-white">
            Profile
          </h1>
          <p className="font-mono text-xs text-fg-dim">
            Faça login para ver suas pontuações e streaks nos desafios diários.
          </p>
          <Button onClick={() => openAuthModal()}>Entrar na conta</Button>
        </Card>
      </div>
    );
  }

  const displayName =
    profile?.nickname ||
    user?.nickname ||
    user?.email?.split("@")[0] ||
    "Player";
  const avatarUrl = profile?.avatarUrl ?? user?.avatarUrl ?? null;

  const streaksByGame = new Map(
    (profile?.streaks ?? []).map((item) => [item.game, item])
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <Card variant="accent" className="p-5 sm:p-6 flex items-center gap-4">
        <div className="w-12 h-12 flex items-center justify-center border border-border-red bg-primary/15 text-primary overflow-hidden flex-shrink-0">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-full h-full object-cover"
            />
          ) : (
            <User className="w-6 h-6" />
          )}
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted-fg">
            Player Profile
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white truncate">
            {displayName}
          </h1>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card variant="accent" className="p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-amber-300">
              <Crown className="w-4 h-4 text-amber-300" />
              Pontuação Geral
            </div>
            <div className="font-display text-3xl font-extrabold text-white tabular-nums">
              {formatPoints(profile?.overallPoints ?? 0)}
            </div>
          </div>
          <LeaderboardRankBadge
            rank={profile?.overallRank ?? null}
            totalPlayers={profile?.overallTotalPlayers ?? 0}
            label="Leaderboard Geral"
          />
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
              <Trophy className="w-4 h-4 text-primary" />
              Pick&apos;em Points
            </div>
            <div className="font-display text-3xl font-extrabold text-white tabular-nums">
              {formatPoints(profile?.pickemPoints ?? 0)}
            </div>
          </div>
          <LeaderboardRankBadge
            rank={profile?.pickemRank ?? null}
            totalPlayers={profile?.pickemTotalPlayers ?? 0}
            label="Leaderboard"
          />
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
              <Trophy className="w-4 h-4 text-accent" />
              Fantasy Points
            </div>
            <div className="font-display text-3xl font-extrabold text-white tabular-nums">
              {formatPoints(profile?.fantasyPoints ?? 0)}
            </div>
          </div>
          <LeaderboardRankBadge
            rank={profile?.fantasyRank ?? null}
            totalPlayers={profile?.fantasyTotalPlayers ?? 0}
            label="Leaderboard"
          />
        </Card>

        <Card className="p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
              <Gamepad2 className="w-4 h-4 text-sky-300" />
              Minigames
            </div>
            <div className="font-display text-3xl font-extrabold text-white tabular-nums">
              {formatPoints(profile?.dailyGamesPoints ?? 0)}
            </div>
            <div className="font-mono text-[10px] text-muted-fg">
              Semana: {formatPoints(profile?.dailyGamesWeekPoints ?? 0)} pts
            </div>
          </div>
          <LeaderboardRankBadge
            rank={profile?.dailyGamesRank ?? null}
            totalPlayers={profile?.dailyGamesTotalPlayers ?? 0}
            label="Leaderboard"
          />
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
          <Flame className="w-4 h-4 text-warn" />
          Daily Challenge Streaks (Vitórias seguidas)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {DAILY_GAMES.map(({ key, label }) => {
            const item = streaksByGame.get(key) ?? {
              game: key,
              currentStreak: 0,
              maxStreak: 0,
              totalWins: 0,
            };
            return (
              <div
                key={key}
                className="flex items-center justify-between border border-border bg-card-alt/60 px-4 py-3"
              >
                <div>
                  <div className="font-display text-base font-bold uppercase text-white">
                    {label}
                  </div>
                  <div className="font-mono text-[11px] text-muted-fg">
                    Max: {item.maxStreak} · Wins: {item.totalWins}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-display text-2xl font-extrabold text-warn tabular-nums">
                  <Flame className="w-5 h-5" />
                  {item.currentStreak}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
