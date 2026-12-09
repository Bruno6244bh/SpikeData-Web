import React from "react";
import { CheckCircle2, Eye, Award, Sparkles } from "lucide-react";
import type {
  BingoLine,
  CellState,
  GeneratedBoard,
  LegendCategory,
} from "@/types/arena";
import { isCellInAnyBingo } from "./bingo";
import { useLanguage } from "@/context/LanguageContext";
import Card from "@/components/ui/Card";

interface BingoBoardProps {
  board: GeneratedBoard;
  grid: CellState[][];
  completedBingos: BingoLine[];
  gameOver: boolean;
  onSelectCell: (row: number, col: number) => void;
  compact?: boolean;
}

const CategoryHeaderCard: React.FC<{
  cat: LegendCategory;
  axisLabel: string;
  isComplete: boolean;
  compact?: boolean;
}> = ({ cat, axisLabel, isComplete, compact = false }) => {
  return (
    <div
      className={`clip-badge relative flex min-w-0 flex-col border transition-colors ${
        compact ? "justify-center gap-1 p-3" : "justify-between p-3 sm:p-4"
      } ${
        isComplete
          ? "border-accent/60 bg-accent-dim"
          : "border-border bg-card-alt"
      }`}
    >
      <span
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: isComplete ? "var(--color-accent)" : cat.accentColor }}
      />
      <div className="flex items-center justify-between gap-1.5">
        <span
          className="clip-badge min-w-0 truncate px-1.5 py-0.5 font-mono text-xs font-bold uppercase tracking-normal text-background"
          style={{ backgroundColor: cat.accentColor }}
        >
          {cat.badgeText}
        </span>
        <span className="font-mono text-xs uppercase tracking-wider text-muted-fg whitespace-nowrap shrink-0">
          {axisLabel}
        </span>
      </div>
      <div className={compact ? "mt-1.5 min-w-0" : "mt-2.5"}>
        <div className={`font-display font-extrabold uppercase leading-tight tracking-wide text-white line-clamp-2 break-words ${compact ? "text-[15px]" : "text-base sm:text-xl"}`}>
          {cat.title}
        </div>
        <div className={`mt-1 font-body text-fg-dim line-clamp-2 break-words ${compact ? "text-[13px] leading-snug" : "text-sm"}`}>
          {cat.subtitle}
        </div>
      </div>
    </div>
  );
};

export const BingoBoard: React.FC<BingoBoardProps> = ({
  board,
  grid,
  completedBingos,
  gameOver,
  onSelectCell,
  compact = false,
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const solvedCount = grid.flat().filter((c) => c.status === "CORRECT").length;

  return (
    <Card
      variant="accent"
      className={`w-full mx-auto ${
        compact
          ? "max-w-[660px] overflow-x-auto lg:overflow-hidden border-0! bg-transparent!"
          : "max-w-[840px] shadow-2xl overflow-x-auto"
      }`}
      style={compact ? { clipPath: "none" } : undefined}
    >
      <div className="sm:hidden px-3 pt-3 font-mono text-xs text-muted-fg">
        {s.vgSwipeHint}
      </div>
      <div className={compact ? "p-0 min-w-[600px] lg:min-w-0" : "p-3 sm:p-6 min-w-[620px]"}>
        <div className={`grid grid-cols-4 ${compact ? "gap-2.5" : "gap-2.5 sm:gap-3.5"}`}>
          <div
            className={`clip-badge flex min-w-0 flex-col justify-between border border-border-red bg-background ${
              compact ? "p-3" : "p-3 sm:p-4"
            }`}
          >
            <div className="font-mono text-xs font-bold uppercase tracking-[0.06em] text-primary">
              {s.vgRowColHeader}
            </div>
            <div className="my-auto py-1 tabular-nums">
              <div className={`font-display font-extrabold leading-none text-white ${compact ? "text-2xl" : "text-3xl sm:text-4xl"}`}>
                {solvedCount}
                <span className="text-muted-fg">/9</span>
              </div>
              <div className="mt-1 font-mono text-xs uppercase tracking-wider text-fg-dim">
                {completedBingos.length} {completedBingos.length === 1 ? "BINGO" : "BINGOS"}
              </div>
            </div>
            <div className="truncate font-mono text-xs uppercase tracking-wider text-muted-fg">
              {board.seed}
            </div>
          </div>

          {board.cols.map((colCat, cIdx) => {
            const colComplete = [0, 1, 2].every(
              (rIdx) => grid[rIdx]?.[cIdx]?.status === "CORRECT"
            );
            return (
              <CategoryHeaderCard
                key={`col-${colCat.id}-${cIdx}`}
                cat={colCat}
                axisLabel={`${s.vgColPrefix} ${cIdx + 1}`}
                isComplete={colComplete}
                compact={compact}
              />
            );
          })}

          {[0, 1, 2].map((rIdx) => {
            const rowCat = board.rows[rIdx];
            const rowComplete = [0, 1, 2].every(
              (cIdx) => grid[rIdx]?.[cIdx]?.status === "CORRECT"
            );

            return (
              <React.Fragment key={`row-${rowCat.id}-${rIdx}`}>
                <CategoryHeaderCard
                  cat={rowCat}
                  axisLabel={`${s.vgRowPrefix} ${rIdx + 1}`}
                  isComplete={rowComplete}
                  compact={compact}
                />

                {[0, 1, 2].map((cIdx) => {
                  const cell = grid[rIdx][cIdx];
                  const inBingo = isCellInAnyBingo(rIdx, cIdx, completedBingos);
                  const validCount = board.validPlayersByCell[rIdx][cIdx].length;
                  const topFallback = board.validPlayersByCell[rIdx][cIdx][0];

                  return (
                    <button
                      key={`cell-${rIdx}-${cIdx}`}
                      type="button"
                      onClick={() => onSelectCell(rIdx, cIdx)}
                      className={`clip-badge group relative flex min-w-0 flex-col justify-between border text-left ${
                        compact ? "min-h-[104px] self-stretch p-3" : "min-h-[124px] p-3 sm:min-h-[144px] sm:p-4"
                      } transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                        cell.status === "CORRECT"
                          ? inBingo
                            ? "border-accent bg-accent-dim"
                            : "border-accent/60 bg-card-alt"
                          : cell.status === "REVEALED"
                          ? "border-warn/50 bg-card-alt"
                          : "border-border bg-background hover:border-primary hover:bg-card-alt"
                      }`}
                    >
                      {cell.status === "EMPTY" && (
                        <>
                          <div className="flex items-center justify-between w-full">
                            <span className="font-mono text-xs text-muted-fg group-hover:text-primary">
                              L{rIdx + 1}×C{cIdx + 1}
                            </span>
                            <span
                              title={s.vgFitTitle}
                              className="border border-border bg-card px-1.5 py-0.5 font-mono text-xs font-bold text-fg-dim tabular-nums"
                            >
                              {validCount.toLocaleString()}{" "}
                              <span className="font-body font-medium text-muted-fg">{s.vgFit}</span>
                            </span>
                          </div>

                          <div className={`my-auto flex w-full flex-col items-center justify-center ${compact ? "py-0" : "py-2"}`}>
                            <span className={`font-display ${compact ? "text-base" : "text-lg sm:text-xl"} font-extrabold uppercase tracking-wider text-fg-dim transition-colors group-hover:text-white`}>
                              {s.vgAssignCell}
                            </span>
                            <span className="mt-0.5 max-w-full truncate font-body text-sm text-muted-fg group-hover:text-primary">
                              {s.vgSelectPro}
                            </span>
                          </div>

                          <div className="h-[2px] w-full bg-border transition-colors group-hover:bg-primary" />
                        </>
                      )}

                      {cell.status === "CORRECT" && cell.guessedPlayer && (
                        <>
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span className="inline-flex items-center gap-1 bg-accent-dim px-1.5 py-0.5 font-mono text-xs font-bold text-accent">
                              <CheckCircle2 className="h-3 w-3" />
                              {cell.guessedPlayer.countryCode}
                            </span>
                            <span
                              className={`font-mono text-xs font-bold tabular-nums ${
                                cell.isRarePick ? "text-warn" : "text-accent"
                              }`}
                            >
                              +{cell.rarityScore}
                            </span>
                          </div>

                          <div className="my-auto py-1 w-full">
                            <div className={`truncate font-display font-extrabold uppercase leading-none text-white ${compact ? "text-lg" : "text-xl sm:text-2xl"}`}>
                              {cell.guessedPlayer.handle}
                            </div>
                            <div className="mt-1 truncate font-body text-[13px] text-fg-dim">
                              {cell.guessedPlayer.orgs.slice(0, 3).join(" · ") || "PRO"}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-1 w-full font-mono text-xs font-bold text-accent">
                            {cell.isRarePick ? (
                              <span className="inline-flex items-center gap-1 text-warn">
                                <Sparkles className="h-3 w-3" />
                                {s.vgRarePickTag}
                              </span>
                            ) : (
                              <span>{inBingo ? s.vgBingoTag : s.vgConfirmedTag}</span>
                            )}
                            {inBingo && <Award className="h-3.5 w-3.5 shrink-0" />}
                          </div>
                        </>
                      )}

                      {cell.status === "REVEALED" && (
                        <>
                          <div className="flex items-center justify-between w-full">
                            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase text-warn">
                              <Eye className="h-3 w-3" />
                              {s.vgOptionsCount} {validCount}
                            </span>
                          </div>

                          <div className="my-auto py-1 w-full">
                            <div className={`truncate font-display font-extrabold uppercase leading-none text-warn ${compact ? "text-base" : "text-lg sm:text-xl"}`}>
                              {topFallback ? topFallback.handle : "—"}
                            </div>
                            <div className="mt-1 truncate font-body text-[13px] text-fg-dim">
                              {validCount > 1
                                ? (validCount - 1 === 1 ? s.vgOtherAnswer : s.vgOtherAnswers).replace("{count}", String(validCount - 1))
                                : s.vgUniqueOption}
                            </div>
                          </div>

                          <div className="font-mono text-xs uppercase text-muted-fg">
                            {gameOver ? s.vgViewAllMini : ""}
                          </div>
                        </>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </Card>
  );
};
