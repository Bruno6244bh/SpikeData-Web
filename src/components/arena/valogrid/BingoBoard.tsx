import React from "react";
import { CheckCircle2, Eye, Sparkles } from "lucide-react";
import type {
  BingoLine,
  CellState,
  GeneratedBoard,
  LegendCategory,
} from "@/types/arena";
import { isCellInAnyBingo } from "./bingo";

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
}> = ({ cat, axisLabel, isComplete }) => {
  return (
    <div
      className={`relative flex flex-col justify-between border p-3 sm:p-4 transition-colors ${
        isComplete
          ? "border-[#10b981]/60 bg-[#0d1c18]"
          : "border-[#252a34] bg-[#101319]/95"
      }`}
    >
      <span
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ backgroundColor: isComplete ? "#10b981" : cat.accentColor }}
      />
      <div className="flex items-center justify-between gap-1.5">
        <span
          className="px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase tracking-wider text-black"
          style={{ backgroundColor: cat.accentColor }}
        >
          {cat.badgeText}
        </span>
        <span className="font-mono-tech text-[9px] uppercase tracking-wider text-[#6b7280]">
          {axisLabel}
        </span>
      </div>
      <div className="mt-2.5">
        <div className="font-display text-base sm:text-xl font-extrabold uppercase leading-tight tracking-wide text-white line-clamp-2">
          {cat.title}
        </div>
        <div className="mt-1 font-mono-tech text-[10px] text-[#8b949e] line-clamp-2">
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
  const solvedCount = grid.flat().filter((c) => c.status === "CORRECT").length;

  return (
    <div className="w-full max-w-[840px] mx-auto border border-[#2a151a] bg-[#101319] shadow-2xl">
      <div className="tactical-red-grid p-3 sm:p-6">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3.5">
          <div className="flex flex-col justify-between border border-[#2a151a] bg-[#0b0d11]/95 p-3 sm:p-4">
            <div className="font-mono-tech text-[9px] font-bold uppercase tracking-[0.2em] text-[#ff4655]">
              LINHA × COLUNA
            </div>
            <div className="my-auto py-1">
              <div className="font-display text-3xl sm:text-4xl font-extrabold leading-none text-white">
                {solvedCount}
                <span className="text-[#6b7280]">/9</span>
              </div>
              <div className="mt-1 font-mono-tech text-[9px] uppercase tracking-wider text-[#8b949e]">
                {completedBingos.length} {completedBingos.length === 1 ? "BINGO" : "BINGOS"}
              </div>
            </div>
            <div className="font-mono-tech text-[8px] uppercase tracking-widest text-[#6b7280]">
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
                axisLabel={`COL ${cIdx + 1}`}
                isComplete={colComplete}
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
                  axisLabel={`LIN ${rIdx + 1}`}
                  isComplete={rowComplete}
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
                      className={`group relative flex min-h-[116px] sm:min-h-[144px] flex-col justify-between border p-3 sm:p-4 text-left transition-all cursor-pointer ${
                        cell.status === "CORRECT"
                          ? inBingo
                            ? "border-[#10b981] bg-[#0e261f] shadow-[0_0_20px_rgba(16,185,129,0.22)]"
                            : "border-[#10b981]/65 bg-[#0c1c17]"
                          : cell.status === "REVEALED"
                          ? "border-[#f59e0b]/40 bg-[#17120c]"
                          : "border-[#2a303d] bg-[#0b0e14]/92 hover:border-[#ff4655] hover:bg-[#161015]"
                      }`}
                    >
                      {cell.status === "EMPTY" && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="font-mono-tech text-[9px] text-[#6b7280] group-hover:text-[#ff4655]">
                              L{rIdx + 1}×C{cIdx + 1}
                            </span>
                            <span className="border border-[#232834] bg-[#131720] px-1.5 py-0.5 font-mono-tech text-[8px] font-bold text-[#8b949e]">
                              {validCount}
                            </span>
                          </div>

                          <div className="my-auto flex flex-col items-center justify-center py-2">
                            <span className="font-display text-lg sm:text-xl font-extrabold uppercase tracking-wider text-[#6b7280] transition-colors group-hover:text-white">
                              ESCALAR
                            </span>
                            <span className="mt-0.5 font-mono-tech text-[9px] text-[#525866] group-hover:text-[#ff4655]">
                              + selecionar pro
                            </span>
                          </div>

                          <div className="h-[2px] w-full bg-[#1a1f29] transition-colors group-hover:bg-[#ff4655]" />
                        </>
                      )}

                      {cell.status === "CORRECT" && cell.guessedPlayer && (
                        <>
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1 bg-[#10b981]/15 px-1.5 py-0.5 font-mono-tech text-[9px] font-bold text-[#10b981]">
                              <CheckCircle2 className="h-2.5 w-2.5" />
                              {cell.guessedPlayer.countryCode}
                            </span>
                            <span className="font-mono-tech text-[10px] font-bold text-[#10b981]">
                              +{cell.rarityScore}
                            </span>
                          </div>

                          <div className="my-auto py-1">
                            <div className="truncate font-display text-xl sm:text-2xl font-extrabold uppercase leading-none text-white">
                              {cell.guessedPlayer.handle}
                            </div>
                            <div className="mt-1 truncate font-mono-tech text-[9px] text-[#9ca3af]">
                              {cell.guessedPlayer.orgs.slice(0, 3).join(" · ") || "PRO"}
                            </div>
                          </div>

                          <div className="flex items-center justify-between font-mono-tech text-[8px] text-[#10b981]">
                            <span>{inBingo ? "BINGO!" : "CONFIRMADO"}</span>
                            {inBingo && <Sparkles className="h-2.5 w-2.5" />}
                          </div>
                        </>
                      )}

                      {cell.status === "REVEALED" && (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 font-mono-tech text-[8px] font-bold uppercase text-[#f59e0b]">
                              <Eye className="h-2.5 w-2.5" />
                              OPÇÕES: {validCount}
                            </span>
                          </div>

                          <div className="my-auto py-1">
                            <div className="truncate font-display text-lg sm:text-xl font-extrabold uppercase leading-none text-[#fbbf24]">
                              {topFallback ? topFallback.handle : "—"}
                            </div>
                            <div className="mt-1 truncate font-mono-tech text-[9px] text-[#9ca3af]">
                              {validCount > 1
                                ? `+${validCount - 1} outras respostas`
                                : "única opção"}
                            </div>
                          </div>

                          <div className="font-mono-tech text-[8px] uppercase text-[#6b7280]">
                            {gameOver ? "ver todas" : ""}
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
    </div>
  );
};
