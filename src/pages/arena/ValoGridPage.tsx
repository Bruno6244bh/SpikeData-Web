import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Eye, RefreshCw, Trophy } from "lucide-react";
import { useValoGridPool } from "@/api/hooks/useArena";
import { useLanguage } from "@/context/LanguageContext";
import type {
  CellState,
  GameMode,
  GeneratedBoard,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { generateTacticalGrid } from "@/components/arena/valogrid/gridGenerator";
import { buildLegendCategories } from "@/components/arena/valogrid/categories";
import {
  calculateCellRarityScore,
  getCompletedBingos,
} from "@/components/arena/valogrid/bingo";
import { HeroBanner } from "@/components/arena/valogrid/HeroBanner";
import { BingoBoard } from "@/components/arena/valogrid/BingoBoard";
import { PlayerSearchModal } from "@/components/arena/valogrid/PlayerSearchModal";
import { AllAnswersModal } from "@/components/arena/valogrid/AllAnswersModal";
import Button from "@/components/ui/Button";
import RulesDisclosure from "@/components/arena/RulesDisclosure";
import Card from "@/components/ui/Card";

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
  const { t, language } = useLanguage();
  const s = t.arena.subpages;
  const { data: pool, isLoading, isFetching, refetch } = useValoGridPool();
  const prevFallbackRef = useRef<boolean | undefined>(undefined);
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
  const [confirmAction, setConfirmAction] = useState<"finish" | "reset" | null>(null);

  useEffect(() => {
    if (!confirmAction) return;
    const timer = window.setTimeout(() => setConfirmAction(null), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmAction]);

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
        language,
      });
      setBoard(nextBoard);
      setGrid(createEmptyGrid(nextBoard));
      setAmmoRemaining(MAX_AMMO);
      setGameOver(false);
      setSearchModalCell(null);
      setShowAllAnswers(false);
    },
    [pool, language]
  );

  useEffect(() => {
    if (!pool) return;
    const wasFallback = prevFallbackRef.current;
    prevFallbackRef.current = pool.isFallback;
    if (!board || (wasFallback === true && pool.isFallback === false)) {
      startBoard(mode);
    }
  }, [pool, board, mode, startBoard]);

  // Keep category headers localized when user switches EN/PT mid-game
  useEffect(() => {
    if (!pool) return;
    const localized = new Map(
      buildLegendCategories(pool.players, pool.orgs, language).map((c) => [c.id, c])
    );
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        rows: prev.rows.map((r) => localized.get(r.id) ?? r) as typeof prev.rows,
        cols: prev.cols.map((c) => localized.get(c.id) ?? c) as typeof prev.cols,
      };
    });
  }, [language, pool]);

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
        reason: s.vgNoTwoCriteriaEnd.replace("{handle}", player.handle),
      };
    }

    return {
      ok: false,
      reason: s.vgNoTwoCriteriaTry
        .replace("{handle}", player.handle)
        .replace("{row}", rowCat.title)
        .replace("{col}", colCat.title),
    };
  };

  if (isLoading || !board || !pool) {
    return (
      <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-muted-fg">
        {s.loadingPool}
      </div>
    );
  }

  const hasActiveProgress = !gameOver && (solvedCount > 0 || ammoRemaining < MAX_AMMO);

  const requestFinishGame = () => {
    if (!hasActiveProgress || confirmAction === "finish") {
      setConfirmAction(null);
      handleFinishGame();
      return;
    }
    setConfirmAction("finish");
  };

  const requestNewBoard = (nextMode: GameMode) => {
    if (!hasActiveProgress || confirmAction === "reset") {
      setConfirmAction(null);
      setMode(nextMode);
      startBoard(nextMode);
      return;
    }
    setConfirmAction("reset");
  };

  return (
    <div className="space-y-6 fade-in">
      <HeroBanner
        solvedCount={solvedCount}
        ammoRemaining={ammoRemaining}
        maxAmmo={MAX_AMMO}
        gameOver={gameOver}
        confirmFinish={confirmAction === "finish"}
        onFinishGame={requestFinishGame}
        onCancelConfirm={() => setConfirmAction(null)}
      />

      <RulesDisclosure
        title={s.howToPlayTitle}
        rules={[s.vgRule1, s.vgRule2, s.vgRule3]}
      />

      {pool.isFallback && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 border border-warn/40 bg-warn/10 px-4 py-2.5 font-mono text-xs text-fg clip-badge"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
            <span>
              {language === "en"
                ? `Offline demo pool active (${pool.totalPlayers} players). Live database unavailable.`
                : `Modo demonstração offline (${pool.totalPlayers} jogadores). Base de dados da API indisponível no momento.`}
            </span>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`} />
            {language === "en" ? "Retry API" : "Reconectar API"}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {(["NORMAL", "DAILY"] as GameMode[]).map((m) => (
            <Button
              key={m}
              variant={mode === m ? "primary" : "secondary"}
              size="sm"
              onClick={() => requestNewBoard(m)}
            >
              {m === "DAILY" ? s.vgModeDaily : s.vgModeNormal}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={confirmAction === "reset" ? "danger" : "secondary"}
            size="sm"
            onClick={() => requestNewBoard(mode)}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {confirmAction === "reset" ? s.vgConfirmNewBoard : s.vgNewBoard}
          </Button>
          {confirmAction === "reset" && (
            <Button variant="ghost" size="sm" onClick={() => setConfirmAction(null)}>
              {s.vgCancel}
            </Button>
          )}
        </div>
      </div>

      {gameOver && (
        <Card
          variant="accent"
          padding="md"
          className="mx-auto max-w-[840px] flex flex-wrap items-center justify-between gap-4 bg-primary-dim"
        >
          <div className="flex items-center gap-3">
            <Trophy className="h-6 w-6 text-warn" />
            <div>
              <div className="font-display text-xl font-extrabold uppercase text-white">
                {solvedCount === 9
                  ? s.vgBoardComplete
                  : s.vgGameOver.replace("{count}", String(solvedCount))}
              </div>
              <div className="font-mono text-xs text-fg-dim">
                {completedBingos.length}{" "}
                {completedBingos.length === 1 ? s.vgBingoSingular : s.vgBingoPlural}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setShowAllAnswers(true)}>
              <Eye className="h-3.5 w-3.5 text-accent" />
              {s.vgViewAllAnswers}
            </Button>

            <Button variant="primary" size="sm" onClick={() => startBoard(mode)}>
              <RefreshCw className="h-3.5 w-3.5" />
              {s.vgNewBoard}
            </Button>
          </div>
        </Card>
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
