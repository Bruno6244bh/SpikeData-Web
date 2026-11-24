import React from "react";
import { CheckCircle2, Users, X } from "lucide-react";
import type {
  CellState,
  GeneratedBoard,
  ValoGridOrganization,
} from "@/types/arena";

interface AllAnswersModalProps {
  isOpen: boolean;
  board: GeneratedBoard;
  grid: CellState[][];
  orgMap: Record<string, ValoGridOrganization>;
  onClose: () => void;
}

export const AllAnswersModal: React.FC<AllAnswersModalProps> = ({
  isOpen,
  board,
  grid,
  orgMap,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] flex flex-col border border-[#2d3340] bg-[#0e1117] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#2a1215] bg-[#131720] px-5 py-4">
          <div>
            <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff4655]">
              GABARITO DA CARTELA • 9 CRUZAMENTOS
            </div>
            <h2 className="mt-0.5 font-display text-2xl font-extrabold uppercase tracking-wide text-white">
              TODAS AS RESPOSTAS POSSÍVEIS
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#262c38] bg-[#171c26] p-1.5 text-[#8b949e] hover:border-[#ff4655] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {[0, 1, 2].map((r) =>
            [0, 1, 2].map((c) => {
              const rowCat = board.rows[r];
              const colCat = board.cols[c];
              const validPlayers = board.validPlayersByCell[r][c];
              const cell = grid[r][c];
              const userPlayer = cell.guessedPlayer;

              return (
                <div
                  key={`${r}-${c}`}
                  className="flex flex-col border border-[#232834] bg-[#0b0d12] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-[#1a1f29] pb-2.5">
                    <div className="min-w-0">
                      <div className="font-mono-tech text-[9px] font-bold uppercase tracking-wider text-[#ff4655]">
                        L{r + 1} × C{c + 1}
                      </div>
                      <div className="truncate font-display text-base font-extrabold uppercase text-white">
                        {rowCat.title} <span className="text-[#ff4655]">×</span>{" "}
                        {colCat.title}
                      </div>
                    </div>
                    <span className="shrink-0 border border-[#272d3a] bg-[#141821] px-2 py-0.5 font-mono-tech text-[9px] font-bold text-[#10b981]">
                      {validPlayers.length} {validPlayers.length === 1 ? "opção" : "opções"}
                    </span>
                  </div>

                  {userPlayer && (
                    <div className="mt-2.5 flex items-center gap-1.5 border border-[#10b981]/40 bg-[#0d1f1a] px-2.5 py-1.5 font-mono-tech text-[10px] text-[#10b981]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Seu acerto: <strong className="text-white">{userPlayer.handle}</strong>
                      </span>
                    </div>
                  )}

                  <div className="mt-2.5 max-h-[170px] overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                    {validPlayers.map((p) => {
                      const isUserPick = userPlayer?.id === p.id;
                      return (
                        <span
                          key={p.id}
                          title={`${p.realName} (${p.nationality}) • Orgs: ${p.orgs
                            .map((o) => orgMap[o]?.shortName ?? o)
                            .join(", ")}`}
                          className={`inline-flex items-center gap-1 border px-2 py-1 font-mono-tech text-[10px] ${
                            isUserPick
                              ? "border-[#10b981] bg-[#10b981]/20 font-bold text-white"
                              : "border-[#222733] bg-[#131720] text-[#d1d5db]"
                          }`}
                        >
                          <span>{p.handle}</span>
                          <span className="text-[8px] text-[#6b7280]">{p.countryCode}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#1f242d] bg-[#131720] px-5 py-3">
          <div className="flex items-center gap-2 font-mono-tech text-[10px] text-[#8b949e]">
            <Users className="h-3.5 w-3.5 text-[#ff4655]" />
            <span>
              Total de respostas válidas neste tabuleiro:{" "}
              <strong className="text-white">{board.totalPossibleCombinations}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#ff4655] bg-[#ff4655] px-4 py-1.5 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-white hover:bg-[#e13c4a] cursor-pointer"
          >
            FECHAR GABARITO
          </button>
        </div>
      </div>
    </div>
  );
};
