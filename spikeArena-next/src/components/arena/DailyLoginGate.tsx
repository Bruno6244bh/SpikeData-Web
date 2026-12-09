import { Lock, LogIn, Shuffle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

interface DailyLoginGateProps {
  onPlayFree?: () => void;
  compact?: boolean;
}

export default function DailyLoginGate({ onPlayFree, compact = false }: DailyLoginGateProps) {
  const { openAuthModal } = useAuth();
  const { language } = useLanguage();
  const isPt = language === "pt";

  return (
    <Card
      variant="accent"
      className={`mx-auto max-w-xl text-center space-y-4 ${compact ? "p-5" : "p-6 sm:p-8"}`}
    >
      <div className="mx-auto w-11 h-11 flex items-center justify-center border border-border-red bg-primary/15 text-primary">
        <Lock className="w-5 h-5" />
      </div>
      <div className="space-y-1.5">
        <h2 className="font-display text-xl sm:text-2xl font-black uppercase text-white">
          {isPt ? "Entre para jogar o Desafio Diário" : "Sign in to play the Daily Challenge"}
        </h2>
        <p className="font-mono text-xs text-fg-dim max-w-md mx-auto">
          {isPt
            ? "O Desafio Diário conta pontos para o Leaderboard Semanal de Minigames e para o Ranking Global. Faça login para registrar sua pontuação única do dia."
            : "The Daily Challenge awards points for the Weekly Minigames Leaderboard and Overall Ranking. Sign in to record your single daily attempt."}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <Button variant="primary" size="sm" onClick={() => openAuthModal()}>
          <LogIn className="w-4 h-4" />
          <span>{isPt ? "Entrar na conta" : "Sign in"}</span>
        </Button>
        {onPlayFree && (
          <Button variant="secondary" size="sm" onClick={onPlayFree}>
            <Shuffle className="w-4 h-4" />
            <span>{isPt ? "Jogar Modo Livre" : "Play Free Mode"}</span>
          </Button>
        )}
      </div>
    </Card>
  );
}
