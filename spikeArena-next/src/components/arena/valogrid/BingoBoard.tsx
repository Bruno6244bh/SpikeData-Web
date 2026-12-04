import React, { useRef, useState } from "react";
import { CheckCircle2, Eye, Award } from "lucide-react";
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
}

const CategoryHeaderCard: React.FC<{
  cat: LegendCategory;
  axisLabel: string;
  isComplete: boolean;
  className?: string;
}> = ({ cat, axisLabel, isComplete, className = "" }) => {
  return (
    <div
      className={`clip-badge relative flex flex-col justify-between border p-2 sm:p-4 transition-colors ${
        isComplete
          ? "border-accent/60 bg-accent-dim"
          : "border-border bg-card-alt"
      } ${className}`}
    >
      <span
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: isComplete ? "var(--color-accent)" : cat.accentColor }}
      />
      <div className="flex items-center justify-between gap-1">
        <span
          className="clip-badge px-1 sm:px-1.5 py-0.5 font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider text-background truncate"
          style={{ backgroundColor: cat.accentColor }}
        >
          {cat.badgeText}
        </span>
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted-fg whitespace-nowrap shrink-0">
          {axisLabel}
        </span>
      </div>
      <div className="mt-1.5 sm:mt-2.5">
        <div className="font-display text-sm sm:text-xl font-extrabold uppercase leading-tight tracking-wide text-white line-clamp-2">
          {cat.title}
        </div>
        <div className="mt-0.5 sm:mt-1 font-mono text-[10px] sm:text-xs text-fg-dim line-clamp-2">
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
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const solvedCount = grid.flat().filter((c) => c.status === "CORRECT").length;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeCol, setActiveCol] = useState(0);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const colWidth = 140;
    const idx = Math.min(2, Math.max(0, Math.round(el.scrollLeft / colWidth)));
    if (idx !== activeCol) setActiveCol(idx);
  };

  const scrollToCol = (idx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    setActiveCol(idx);
    el.scrollTo({ left: idx * 140, behavior: "smooth" });
  };

  return (
    <Card variant="accent" className="w-full max-w-[840px] mx-auto shadow-2xl overflow-hidden">
      {/* Mobile swipe hint + column indicator (C1 • C2 • C3) */}
      <div className="sm:hidden px-3 pt-2.5 pb-1 flex items-center justify-between gap-2 border-b border-border/60 bg-card-alt/50">
        <span className="font-mono text-[11px] text-muted-fg truncate">
          {s.vgSwipeHint}
        </span>
        <div className="flex items-center gap-1 flex-shrink-0" role="group" aria-label="Columns">
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => scrollToCol(idx)}
              className={`px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase border cursor-pointer transition-colors ${
                activeCol === idx
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border bg-background/60 text-muted-fg"
              }`}
            >
              C{idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="overflow-x-auto scrollbar-none snap-x snap-mandatory sm:snap-none"
      >
        <div className="p-2.5 sm:p-6 grid grid-cols-[104px_repeat(3,132px)] sm:grid-cols-4 gap-2 sm:gap-3.5">
          {/* Top-left corner cell (sticky on mobile) */}
          <div className="sticky left-0 z-10 sm:static sm:z-auto shadow-[6px_0_12px_-6px_rgba(0,0,0,0.9)] sm:shadow-none clip-badge flex flex-col justify-between border border-border-red bg-background p-2 sm:p-4">
            <div className="font-mono text-[10px] sm:text-xs font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-primary">
              {s.vgRowColHeader}
            </div>
            <div className="my-auto py-1 tabular-nums">
              <div className="font-display text-2xl sm:text-4xl font-extrabold leading-none text-white">
                {solvedCount}
                <span className="text-muted-fg">/9</span>
              </div>
              <div className="mt-1 font-mono text-[10px] sm:text-xs uppercase tracking-wider text-fg-dim">
                {completedBingos.length} {completedBingos.length === 1 ? "BINGO" : "BINGOS"}
              </div>
            </div>
            <div className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-muted-fg truncate">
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
                className="snap-start sm:snap-none"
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
                  className="sticky left-0 z-10 sm:static sm:z-auto shadow-[6px_0_12px_-6px_rgba(0,0,0,0.9)] sm:shadow-none bg-[#181b24]"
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
                      className={`snap-start sm:snap-none clip-badge group relative flex min-h-[112px] sm:min-h-[144px] flex-col justify-between border p-2.5 sm:p-4 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
                            <span className="font-mono text-[10px] sm:text-xs text-muted-fg group-hover:text-primary">
                              L{rIdx + 1}×C{cIdx + 1}
                            </span>
                            <span className="border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] sm:text-xs font-bold text-fg-dim tabular-nums">
                              {validCount}
                            </span>
                          </div>

                          <div className="my-auto flex flex-col items-center justify-center py-1.5 sm:py-2 w-full">
                            <span className="font-display text-base sm:text-xl font-extrabold uppercase tracking-wider text-fg-dim transition-colors group-hover:text-white">
                              {s.vgAssignCell}
                            </span>
                            <span className="mt-0.5 font-mono text-[10px] sm:text-xs text-muted-fg group-hover:text-primary">
                              {s.vgSelectPro}
                            </span>
                          </div>

                          <div className="h-[2px] w-full bg-border transition-colors group-hover:bg-primary" />
                        </>
                      )}

                      {cell.status === "CORRECT" && cell.guessedPlayer && (
                        <>
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span className="inline-flex items-center gap-1 bg-accent-dim px-1 sm:px-1.5 py-0.5 font-mono text-[10px] sm:text-xs font-bold text-accent">
                              <CheckCircle2 className="h-3 w-3" />
                              {cell.guessedPlayer.countryCode}
                            </span>
                            <span className="font-mono text-[10px] sm:text-xs font-bold text-accent tabular-nums">
                              +{cell.rarityScore}
                            </span>
                          </div>

                          <div className="my-auto py-1 w-full">
                            <div className="truncate font-display text-lg sm:text-2xl font-extrabold uppercase leading-none text-white">
                              {cell.guessedPlayer.handle}
                            </div>
                            <div className="mt-1 truncate font-mono text-[10px] sm:text-xs text-fg-dim">
                              {cell.guessedPlayer.orgs.slice(0, 3).join(" · ") || "PRO"}
                            </div>
                          </div>

                          <div className="flex items-center justify-between w-full font-mono text-[10px] sm:text-xs font-bold text-accent">
                            <span>{inBingo ? s.vgBingoTag : s.vgConfirmedTag}</span>
                            {inBingo && <Award className="h-3.5 w-3.5" />}
                          </div>
                        </>
                      )}

                      {cell.status === "REVEALED" && (
                        <>
                          <div className="flex items-center justify-between w-full">
                            <span className="inline-flex items-center gap-1 font-mono text-[10px] sm:text-xs font-bold uppercase text-warn">
                              <Eye className="h-3 w-3" />
                              {s.vgOptionsCount} {validCount}
                            </span>
                          </div>

                          <div className="my-auto py-1 w-full">
                            <div className="truncate font-display text-base sm:text-xl font-extrabold uppercase leading-none text-warn">
                              {topFallback ? topFallback.handle : "—"}
                            </div>
                            <div className="mt-1 truncate font-mono text-[10px] sm:text-xs text-fg-dim">
                              {validCount > 1
                                ? (validCount - 1 === 1 ? s.vgOtherAnswer : s.vgOtherAnswers).replace("{count}", String(validCount - 1))
                                : s.vgUniqueOption}
                            </div>
                          </div>

                          <div className="font-mono text-[10px] sm:text-xs uppercase text-muted-fg">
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
