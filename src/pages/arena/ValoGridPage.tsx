import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, RefreshCw, Trophy } from "lucide-react";
import { useValoGridPool } from "@/api/hooks/useArena";
import type {
  CellState,
  GameMode,
  GeneratedBoard,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { generateTacticalGrid } from "@/components/arena/valogrid/gridGenerator";
import {
  calculateCellRarityScore,
  getCompletedBingos,
} from "@/components/arena/valogrid/bingo";
import { HeroBanner } from "@/components/arena/valogrid/HeroBanner";
import { BingoBoard } from "@/components/arena/valogrid/BingoBoard";
import { PlayerSearchModal } from "@/components/arena/valogrid/PlayerSearchModal";
import { AllAnswersModal } from "@/components/arena/valogrid/AllAnswersModal";

const MAX_AMMO = 11;

function createEmptyGrid(board: GeneratedBoard): CellState[][] {
  return [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => ({
      row: r,
      col: c,
      guessedPlayer: null,
      status: "EMPTY",
      rarityScore: 0,
      validCount: board.validPlayersByCell[r]?.[c]?.length ?? 0,
    }))
  );
}

export default function ValoGridPage() {
  const { data: pool, isLoading } = useValoGridPool();
  const [mode, setMode] = useState<GameMode>("NORMAL");
  const [board, setBoard] = useState<GeneratedBoard | null>(null);
  const [grid, setGrid] = useState<CellState[][]>([]);
  const [ammoRemaining, setAmmoRemaining] = useState<number>(MAX_AMMO);
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [searchModalCell, setSearchModalCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);

  const orgMap = useMemo(() => {
    const map: Record<string, ValoGridOrganization> = {};
    for (const org of pool?.orgs ?? []) {
      map[org.id] = org;
    }
    return map;
  }, [pool]);

  const startBoard = useCallback(
    (nextMode: GameMode) => {
      if (!pool) return;
      const nextBoard = generateTacticalGrid({
        mode: nextMode,
        players: pool.players,
        orgs: pool.orgs,
      });
      setBoard(nextBoard);
      setGrid(createEmptyGrid(nextBoard));
      setAmmoRemaining(MAX_AMMO);
      setGameOver(false);
      setSearchModalCell(null);
      setShowAllAnswers(false);
    },
    [pool]
  );

  useEffect(() => {
    if (pool && !board) {
      startBoard(mode);
    }
  }, [pool, board, mode, startBoard]);

  const solvedCount = useMemo(
    () => grid.flat().filter((c) => c.status === "CORRECT").length,
    [grid]
  );

  const completedBingos = useMemo(
    () => (grid.length === 3 ? getCompletedBingos(grid) : []),
    [grid]
  );

  const usedPlayerIds = useMemo(() => {
    const ids = new Set<string>();
    for (const row of grid) {
      for (const cell of row) {
        if (cell.status === "CORRECT" && cell.guessedPlayer) {
          ids.add(cell.guessedPlayer.id);
        }
      }
    }
    return ids;
  }, [grid]);

  const handleFinishGame = useCallback(() => {
    setGrid((prev) =>
      prev.map((rArr) =>
        rArr.map((cItem) =>
          cItem.status === "EMPTY"
            ? { ...cItem, status: "REVEALED" as const }
            : cItem
        )
      )
    );
    setGameOver(true);
  }, []);

  const handleGuessPlayer = (
    player: ValoGridPlayer
  ): { ok: boolean; reason?: string } => {
    if (!searchModalCell || gameOver || !board) return { ok: false };
    const { row, col } = searchModalCell;
    const rowCat = board.rows[row];
    const colCat = board.cols[col];

    if (rowCat.match(player) && colCat.match(player)) {
      const validCount = board.validPlayersByCell[row][col].length;
      const rarityScore = calculateCellRarityScore(validCount);
      const nextGrid = grid.map((rArr, rIdx) =>
        rArr.map((cItem, cIdx) =>
          rIdx === row && cIdx === col
            ? {
                ...cItem,
                guessedPlayer: player,
                status: "CORRECT" as const,
                rarityScore,
              }
            : cItem
        )
      );

      const solvedNow = nextGrid
        .flat()
        .filter((c) => c.status === "CORRECT").length;
      const nextAmmo = Math.max(0, ammoRemaining - 1);
      const isFinished = solvedNow === 9 || nextAmmo === 0;

      if (isFinished && solvedNow < 9) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 3; c++) {
            if (nextGrid[r][c].status === "EMPTY") {
              nextGrid[r][c].status = "REVEALED";
            }
          }
        }
      }

      setGrid(nextGrid);
      setAmmoRemaining(nextAmmo);
      if (isFinished) setGameOver(true);
      return { ok: true };
    }

    const nextAmmo = Math.max(0, ammoRemaining - 1);
    setAmmoRemaining(nextAmmo);
    if (nextAmmo === 0) {
      handleFinishGame();
      return {
        ok: false,
        reason: `${player.handle} não satisfaz os dois critérios. Suas tentativas acabaram!`,
      };
    }

    return {
      ok: false,
      reason: `${player.handle} não cumpre "${rowCat.title}" + "${colCat.title}". (-1 tentativa)`,
    };
  };

  if (isLoading || !board || !pool) {
    return (
      <div className="py-16 text-center font-mono-tech text-xs uppercase tracking-widest text-muted-fg">
        Carregando pool de jogadores da API...
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <HeroBanner
        solvedCount={solvedCount}
        ammoRemaining={ammoRemaining}
        maxAmmo={MAX_AMMO}
        gameOver={gameOver}
        onFinishGame={handleFinishGame}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["NORMAL", "DAILY"] as GameMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                startBoard(m);
              }}
              className={`clip-btn px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                mode === m
                  ? "bg-primary text-white"
                  : "bg-card border border-border text-muted-fg hover:text-white"
              }`}
            >
              {m === "DAILY" ? "DESAFIO DIÁRIO" : "MODO LIVRE"}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => startBoard(mode)}
          className="clip-btn inline-flex items-center gap-1.5 border border-border bg-card px-3 py-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-fg-dim hover:border-primary hover:text-white cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          NOVO TABULEIRO
        </button>
      </div>

      {gameOver && (
        <div className="mx-auto max-w-[840px] flex flex-wrap items-center justify-between gap-4 border border-[#ff4655]/50 bg-[#150c10] px-5 py-4">
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-[#f59e0b]" />
            <div>
              <div className="font-display text-xl font-extrabold uppercase text-white">
                {solvedCount === 9
                  ? "CARTELA COMPLETA!"
                  : `FIM DE JOGO • ${solvedCount}/9 ACERTOS`}
              </div>
              <div className="font-mono-tech text-[11px] text-[#9ca3af]">
                {completedBingos.length}{" "}
                {completedBingos.length === 1 ? "bingo completo" : "bingos completos"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowAllAnswers(true)}
              className="flex items-center gap-1.5 border border-[#2d3340] bg-[#141821] px-4 py-2 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-white hover:border-[#10b981] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5 text-[#10b981]" />
              VER TODAS AS RESPOSTAS
            </button>

            <button
              type="button"
              onClick={() => startBoard(mode)}
              className="flex items-center gap-1.5 border border-[#ff4655] bg-[#ff4655] px-4 py-2 font-mono-tech text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#e13c4a] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              NOVO TABULEIRO
            </button>
          </div>
        </div>
      )}

      <BingoBoard
        board={board}
        grid={grid}
        completedBingos={completedBingos}
        gameOver={gameOver}
        onSelectCell={(row, col) => setSearchModalCell({ row, col })}
      />

      {searchModalCell && (
        <PlayerSearchModal
          isOpen
          rowCat={board.rows[searchModalCell.row]}
          colCat={board.cols[searchModalCell.col]}
          cell={grid[searchModalCell.row][searchModalCell.col]}
          allPlayers={pool.players}
          orgMap={orgMap}
          validPlayers={
            board.validPlayersByCell[searchModalCell.row][searchModalCell.col]
          }
          usedPlayerIds={usedPlayerIds}
          gameOver={gameOver}
          onClose={() => setSearchModalCell(null)}
          onGuessPlayer={handleGuessPlayer}
        />
      )}

      <AllAnswersModal
        isOpen={showAllAnswers}
        board={board}
        grid={grid}
        orgMap={orgMap}
        onClose={() => setShowAllAnswers(false)}
      />
    </div>
  );
}
