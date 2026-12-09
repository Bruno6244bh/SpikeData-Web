"use client";

import { Flame, Trophy, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useArenaProfile, type DailyGameKey } from "@/api/hooks/useArena";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";

const GAME_LABELS: Record<DailyGameKey, string> = {
  valogrid: "ValoGrid",
  guess_player: "Guess the Player",
  guess_org: "Guess the Org",
  guess_career: "Guess by Career",
};

export default function ProfilePage() {
  const { isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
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

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      <Card variant="accent" className="p-5 sm:p-6 flex items-center gap-4">
        <div className="w-12 h-12 flex items-center justify-center border border-border-red bg-primary/15 text-primary">
          <User className="w-6 h-6" />
        </div>
        <div>
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted-fg">
            Player Profile
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase text-white">
            {profile?.nickname ?? "Player"}
          </h1>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="p-5 space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
            <Trophy className="w-4 h-4 text-primary" />
            Pick&apos;em Points
          </div>
          <div className="font-display text-3xl font-extrabold text-white tabular-nums">
            {profile?.pickemPoints ?? 0}
          </div>
        </Card>

        <Card className="p-5 space-y-1">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
            <Trophy className="w-4 h-4 text-accent" />
            Fantasy Points
          </div>
          <div className="font-display text-3xl font-extrabold text-white tabular-nums">
            {profile?.fantasyPoints ?? 0}
          </div>
        </Card>
      </div>

      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted-fg">
          <Flame className="w-4 h-4 text-warn" />
          Daily Challenge Streaks (Vitórias seguidas)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(profile?.streaks ?? []).map((item) => (
            <div
              key={item.game}
              className="flex items-center justify-between border border-border bg-card-alt/60 px-4 py-3"
            >
              <div>
                <div className="font-display text-base font-bold uppercase text-white">
                  {GAME_LABELS[item.game]}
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
          ))}
        </div>
      </Card>
    </div>
  );
}
