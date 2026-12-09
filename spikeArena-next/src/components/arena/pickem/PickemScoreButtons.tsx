import { CheckCircle2, Lock, Sparkles } from "lucide-react";
import type { PickemMatchDetail, PickemUserPick } from "@/types/arena";

export function alignPickScoresToMatch(
  pick: PickemUserPick | undefined,
  match: { teamA?: { id: number } | null; teamB?: { id: number } | null }
): { scoreA: number; scoreB: number } | undefined {
  if (!pick) return undefined;
  const winScore = Math.max(pick.predictedScoreA, pick.predictedScoreB);
  const loseScore = Math.min(pick.predictedScoreA, pick.predictedScoreB);
  if (match.teamA && pick.predictedWinnerTeamId === match.teamA.id) {
    return { scoreA: winScore, scoreB: loseScore };
  }
  if (match.teamB && pick.predictedWinnerTeamId === match.teamB.id) {
    return { scoreA: loseScore, scoreB: winScore };
  }
  return { scoreA: pick.predictedScoreA, scoreB: pick.predictedScoreB };
}

export function getValidScoresForBestOf(bestOf: number): Array<[number, number]> {
  const bo = Math.max(1, bestOf || 3);
  const win = Math.floor(bo / 2) + 1;
  const pairs: Array<[number, number]> = [];
  for (let lose = 0; lose < win; lose++) {
    pairs.push([win, lose]);
  }
  for (let lose = win - 1; lose >= 0; lose--) {
    pairs.push([lose, win]);
  }
  return pairs;
}

export function getLockReasonLabel(reason: PickemMatchDetail["lockReason"]): string {
  switch (reason) {
    case "completed":
      return "Encerrada";
    case "ongoing":
      return "Ao vivo";
    case "started":
      return "Iniciada";
    case "tbd":
      return "Aguardando times";
    case "future_phase":
      return "Fase futura";
    default:
      return "Bloqueada";
  }
}

interface PickemScoreButtonsProps {
  match: PickemMatchDetail;
  pick?: PickemUserPick;
  isAuthenticated: boolean;
  isSaving?: boolean;
  compact?: boolean;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
}

export default function PickemScoreButtons({
  match,
  pick,
  isAuthenticated,
  isSaving = false,
  compact = false,
  onSelectScore,
  onRequireAuth,
}: PickemScoreButtonsProps) {
  const scoreOptions = getValidScoresForBestOf(match.bestOf);
  const isCompleted = match.status === "completed" || match.lockReason === "completed";
  const effectivePick =
    pick &&
    (!match.teamA ||
      !match.teamB ||
      pick.predictedWinnerTeamId === match.teamA.id ||
      pick.predictedWinnerTeamId === match.teamB.id)
      ? pick
      : undefined;
  const alignedScores = alignPickScoresToMatch(effectivePick, match);

  if (isCompleted && effectivePick && alignedScores) {
    const pts = effectivePick.pointsAwarded;
    const badgeClass =
      pts >= 20
        ? "bg-amber-500/15 border-amber-400/50 text-amber-300"
        : pts >= 10
        ? "bg-accent/15 border-accent/40 text-accent"
        : "bg-red-500/10 border-red-500/30 text-red-400";
    return (
      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 font-mono text-[11px]">
        <span className="text-muted-fg">
          Palpite:{" "}
          <strong className="text-white">
            {alignedScores.scoreA}-{alignedScores.scoreB}
          </strong>
        </span>
        <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 border font-bold ${badgeClass}`}>
          {pts >= 20 ? <Sparkles className="w-3 h-3" /> : pts >= 10 ? <CheckCircle2 className="w-3 h-3" /> : null}
          +{pts} PTS
        </span>
      </div>
    );
  }

  if (!match.isPickable) {
    return (
      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 font-mono text-[10px] text-muted-fg uppercase">
        <span className="inline-flex items-center gap-1">
          <Lock className="w-3 h-3" />
          {getLockReasonLabel(match.lockReason)}
        </span>
        {effectivePick && alignedScores && (
          <span className="text-white font-bold">
            Palpite: {alignedScores.scoreA}-{alignedScores.scoreB}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="pt-2 border-t border-white/10">
      <div className="flex items-center justify-between gap-1 mb-1.5 font-mono text-[10px] text-muted-fg uppercase">
        <span className="truncate">{match.teamA?.tag || match.teamA?.name || "A"}</span>
        <span className="text-[9px] tracking-wider text-primary font-bold">PLACAR MD{match.bestOf}</span>
        <span className="truncate text-right">{match.teamB?.tag || match.teamB?.name || "B"}</span>
      </div>
      <div className={`grid gap-1 ${scoreOptions.length <= 2 ? "grid-cols-2" : scoreOptions.length <= 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {scoreOptions.map(([sa, sb]) => {
          const isSelected =
            alignedScores?.scoreA === sa && alignedScores?.scoreB === sb;
          const isTeamAWinner = sa > sb;
          return (
            <button
              key={`${sa}-${sb}`}
              type="button"
              disabled={isSaving}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onSelectScore(match.id, sa, sb, match.teamA?.id, match.teamB?.id);
              }}
              className={`${
                compact ? "py-1.5 sm:py-1 px-1 text-[11px] min-h-[34px] sm:min-h-0" : "py-2 sm:py-1.5 px-2 text-xs min-h-[38px] sm:min-h-0"
              } font-mono font-bold tabular-nums border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? "border-primary bg-primary text-white shadow-[0_0_12px_rgba(255,70,85,0.35)]"
                  : isTeamAWinner
                  ? "border-white/15 bg-white/[0.04] text-fg hover:border-primary/70 hover:text-white"
                  : "border-white/15 bg-black/30 text-fg-dim hover:border-primary/70 hover:text-white"
              }`}
            >
              {sa}-{sb}
            </button>
          );
        })}
      </div>
    </div>
  );
}
