import { useMemo, useRef, useState } from "react";
import { Shield, Trophy } from "lucide-react";
import type { PickemMatchDetail, PickemUserPick } from "@/types/arena";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import PickemScoreButtons, { alignPickScoresToMatch } from "@/components/arena/pickem/PickemScoreButtons";
import {
  projectPlayoffBracket,
  type BracketColumn,
  type ProjectedPickemMatch,
} from "@/components/arena/pickem/pickemProjection";

interface PickemBracketMatchBoxProps {
  match: ProjectedPickemMatch;
  pick?: PickemUserPick;
  isAuthenticated: boolean;
  isSaving: boolean;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
}

function PickemBracketMatchBox({
  match,
  pick,
  isAuthenticated,
  isSaving,
  onSelectScore,
  onRequireAuth,
}: PickemBracketMatchBoxProps) {
  const isCompleted =
    match.status === "completed" ||
    (match.winnerTeamId != null && match.status !== "ongoing");
  const isLive = match.status === "ongoing";

  const aWon =
    isCompleted &&
    (match.winnerTeamId === match.teamA?.id || match.scoreTeamA > match.scoreTeamB);
  const bWon =
    isCompleted &&
    (match.winnerTeamId === match.teamB?.id || match.scoreTeamB > match.scoreTeamA);

  const effectivePick =
    pick &&
    (!match.teamA ||
      !match.teamB ||
      pick.predictedWinnerTeamId === match.teamA.id ||
      pick.predictedWinnerTeamId === match.teamB.id)
      ? pick
      : undefined;
  const alignedPick = alignPickScoresToMatch(effectivePick, match);

  const renderSlot = (
    team: PickemMatchDetail["teamA"],
    realScore: number,
    predictedScore: number | undefined,
    isWinner: boolean,
    isLoser: boolean,
    isPickedTeam: boolean,
    isTop: boolean
  ) => (
    <div
      className={`h-[34px] flex items-center justify-between gap-2 px-2 transition-colors ${
        isTop ? "border-b border-white/10" : ""
      } ${
        isWinner
          ? "bg-[#242834]"
          : isLoser
          ? "bg-[#161820] opacity-75"
          : isPickedTeam
          ? "bg-primary/15"
          : "bg-[#1c1f29]"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="w-5 h-5 bg-background/80 border border-white/10 flex items-center justify-center p-0.5 shrink-0">
          {team?.logoUrl ? (
            <AssetImage
              src={getTeamLogoUrl(team.logoUrl)}
              alt={team.name}
              fallbackLabel={team.tag || "TBD"}
              className="w-full h-full object-contain"
            />
          ) : (
            <Shield className="w-3 h-3 text-muted-fg" />
          )}
        </div>
        <span
          className={`font-display text-[13px] font-extrabold uppercase tracking-wide truncate ${
            isWinner || isPickedTeam ? "text-white" : isLoser ? "text-muted-fg" : "text-fg"
          }`}
        >
          {team?.tag || team?.name || "TBD"}
        </span>
      </div>

      <span
        className={`w-6 h-5 flex items-center justify-center font-mono text-xs font-bold tabular-nums shrink-0 ${
          isWinner
            ? "bg-primary/20 text-primary border border-primary/40"
            : isPickedTeam && !isCompleted
            ? "bg-primary text-white"
            : isLive
            ? "bg-white/10 text-white"
            : "bg-black/25 text-muted-fg"
        }`}
      >
        {isCompleted || isLive ? realScore : predictedScore ?? "–"}
      </span>
    </div>
  );

  return (
    <div
      className={`w-[244px] border bg-[#13161e] shadow-[0_6px_18px_rgba(0,0,0,0.45)] ${
        match.isProjected
          ? "border-dashed border-primary/70"
          : match.isPickable
          ? "border-primary/60"
          : isLive
          ? "border-primary"
          : "border-white/15"
      }`}
    >
      {match.isProjected && (
        <div className="px-2 py-0.5 bg-primary/15 border-b border-primary/30 font-mono text-[9px] font-bold uppercase tracking-wider text-primary flex items-center justify-between">
          <span>Confronto Projetado</span>
          <span>MD{match.bestOf}</span>
        </div>
      )}
      {renderSlot(
        match.teamA,
        match.scoreTeamA,
        alignedPick?.scoreA,
        aWon,
        bWon,
        effectivePick?.predictedWinnerTeamId === match.teamA?.id,
        true
      )}
      {renderSlot(
        match.teamB,
        match.scoreTeamB,
        alignedPick?.scoreB,
        bWon,
        aWon,
        effectivePick?.predictedWinnerTeamId === match.teamB?.id,
        false
      )}
      <div className="px-2 pb-2 bg-[#10131a]">
        <PickemScoreButtons
          match={match}
          pick={pick}
          isAuthenticated={isAuthenticated}
          isSaving={isSaving}
          compact
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      </div>
    </div>
  );
}

function PickemBracketSection({
  title,
  columns,
  accentClass,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
}: {
  title: string;
  columns: BracketColumn[];
  accentClass: string;
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
}) {
  if (columns.length === 0) return null;

  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeRoundIdx, setActiveRoundIdx] = useState(0);

  const scrollToRound = (idx: number) => {
    setActiveRoundIdx(idx);
    const el = scrollRef.current;
    if (!el) return;
    const child = el.querySelector<HTMLElement>(`[data-round-idx="${idx}"]`);
    if (child) {
      child.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  };

  return (
    <Card
      padding="md"
      className="bg-[#0e1015] border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden"
    >
      <div className="flex items-center justify-between pb-3 mb-3 md:mb-4 border-b border-white/10">
        <h3 className={`font-display text-lg font-black uppercase tracking-[0.14em] ${accentClass}`}>
          {title}
        </h3>
        <span className="font-mono text-[11px] text-muted-fg uppercase">
          {columns.reduce((sum, c) => sum + c.matches.length, 0)} partidas
        </span>
      </div>

      {/* Mobile round navigator pills */}
      {columns.length > 1 && (
        <div className="md:hidden flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-3 mb-2">
          {columns.map((col, idx) => (
            <button
              key={`pill-${col.key}`}
              type="button"
              onClick={() => scrollToRound(idx)}
              className={`shrink-0 whitespace-nowrap px-2.5 py-1 border font-mono text-[10px] font-bold uppercase cursor-pointer transition-colors ${
                activeRoundIdx === idx
                  ? "border-primary bg-primary/20 text-white"
                  : "border-border bg-card text-muted-fg hover:text-white"
              }`}
            >
              {col.label}
            </button>
          ))}
        </div>
      )}

      <div
        ref={scrollRef}
        className="overflow-x-auto scrollbar-none pb-2 snap-x snap-mandatory md:snap-none"
      >
        <div className="inline-flex items-stretch min-w-full">
          {columns.map((col, colIdx) => {
            const nextCol = columns[colIdx + 1];
            const hasNext = Boolean(nextCol);
            const sameCountAsNext = Boolean(nextCol && nextCol.matches.length === col.matches.length);
            const mergesTwoToOne = Boolean(
              nextCol && col.matches.length >= 2 && nextCol.matches.length < col.matches.length
            );

            return (
              <div key={col.key} data-round-idx={colIdx} className="flex items-stretch snap-center md:snap-none">
                <div className="flex flex-col min-w-[260px] md:min-w-[244px]">
                  <div className="text-center mb-4">
                    <div className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-fg-dim">
                      {col.label}
                    </div>
                    <div className="w-px h-2 bg-white/40 mx-auto mt-1" />
                  </div>

                  <div className="flex-1 flex flex-col justify-around gap-5">
                    {col.matches.map((m, mIdx) => {
                      const isTopOfPair = mergesTwoToOne && mIdx % 2 === 0;
                      const isBottomOfPair = mergesTwoToOne && mIdx % 2 === 1;

                      return (
                        <div key={m.id} className="relative flex items-center">
                          {colIdx > 0 && (
                            <div className="w-4 h-0.5 bg-white/30 -ml-4 shrink-0" />
                          )}

                          <PickemBracketMatchBox
                            match={m}
                            pick={picksByMatchId.get(m.id)}
                            isAuthenticated={isAuthenticated}
                            isSaving={savingMatchId === m.id}
                            onSelectScore={onSelectScore}
                            onRequireAuth={onRequireAuth}
                          />

                          {hasNext && sameCountAsNext && (
                            <div className="w-8 h-0.5 bg-white/30 shrink-0" />
                          )}

                          {hasNext && mergesTwoToOne && (
                            <div className="relative w-8 self-stretch flex items-center shrink-0">
                              <div className="w-4 h-0.5 bg-white/30" />
                              {isTopOfPair && (
                                <div className="absolute left-4 top-1/2 bottom-[-22px] w-0.5 bg-white/30" />
                              )}
                              {isBottomOfPair && (
                                <div className="absolute left-4 top-[-22px] bottom-1/2 w-0.5 bg-white/30" />
                              )}
                            </div>
                          )}

                          {hasNext && !sameCountAsNext && !mergesTwoToOne && (
                            <div className="w-8 h-0.5 bg-white/30 shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

interface PickemBracketViewProps {
  matches: PickemMatchDetail[];
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
}

export default function PickemBracketView({
  matches,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
}: PickemBracketViewProps) {
  const { upperCols, middleCols, lowerCols, grandFinalMatches } = useMemo(
    () => projectPlayoffBracket(matches, picksByMatchId),
    [matches, picksByMatchId]
  );

  if (!matches?.length) return null;

  return (
    <div className="flex flex-col gap-5">
      {(upperCols?.length ?? 0) > 0 && (
        <PickemBracketSection
          title="Upper Bracket"
          columns={upperCols}
          accentClass="text-white"
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      )}

      {(middleCols?.length ?? 0) > 0 && (
        <PickemBracketSection
          title="Middle Bracket"
          columns={middleCols}
          accentClass="text-amber-400"
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      )}

      {(lowerCols?.length ?? 0) > 0 && (
        <PickemBracketSection
          title="Lower Bracket"
          columns={lowerCols}
          accentClass="text-primary"
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      )}

      {(grandFinalMatches?.length ?? 0) > 0 && (
        <Card padding="md" className="bg-[#0e1015] border border-amber-500/35">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="font-display text-lg font-black uppercase tracking-wider text-amber-400">
              Grand Final
            </h3>
          </div>
          <div className="flex flex-wrap gap-4">
            {grandFinalMatches.map((m) => (
              <PickemBracketMatchBox
                key={m.id}
                match={m}
                pick={picksByMatchId.get(m.id)}
                isAuthenticated={isAuthenticated}
                isSaving={savingMatchId === m.id}
                onSelectScore={onSelectScore}
                onRequireAuth={onRequireAuth}
              />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
