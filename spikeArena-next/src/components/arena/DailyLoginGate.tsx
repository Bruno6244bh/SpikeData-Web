import { Info, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

interface DailyLoginGateProps {
  onPlayFree?: () => void;
  compact?: boolean;
}

export default function DailyLoginGate({ compact = false }: DailyLoginGateProps) {
  const { openAuthModal } = useAuth();
  const { language } = useLanguage();
  const isPt = language === "pt";

  return (
    <div
      className={`mx-auto flex flex-wrap items-center justify-between gap-2 border border-border/60 bg-card/40 px-3 py-1.5 font-mono text-[11px] text-fg-dim ${
        compact ? "max-w-full" : "max-w-2xl"
      }`}
    >
      <span className="inline-flex items-center gap-1.5">
        <Info className="w-3.5 h-3.5 text-muted-fg shrink-0" />
        <span>
          {isPt
            ? "Entre na conta antes de jogar para pontuar no leaderboard."
            : "Sign in before playing to count points on the leaderboard."}
        </span>
      </span>
      <button
        type="button"
        onClick={() => openAuthModal()}
        className="inline-flex items-center gap-1 text-primary hover:text-white transition-colors uppercase tracking-wider font-semibold cursor-pointer"
      >
        <LogIn className="w-3 h-3" />
        <span>{isPt ? "Entrar" : "Sign in"}</span>
      </button>
    </div>
  );
}
