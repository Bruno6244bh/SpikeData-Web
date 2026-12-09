import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Eye, RefreshCw, Trophy } from "lucide-react";
import { useValoGridFullPool, useValoGridPool } from "@/api/hooks/useArena";
import { useArchiveDate, useRecordDailyOnFinish } from "@/api/hooks/useDailyResults";
import DailyArchive, { ArchiveNotice } from "@/components/arena/DailyArchive";
import { todayBrt } from "@/lib/daily";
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
  calculateBingoBonus,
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
import SpikeLoader from "@/components/ui/SpikeLoader";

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

export default function ValoGridPage({ embedded = false }: { embedded?: boolean }) {
  const archiveDate = useArchiveDate(embedded);
  // Keyed by day so switching challenges starts a clean board.
  return <ValoGridDay key={archiveDate ?? "today"} embedded={embedded} archiveDate={archiveDate} />;
}

function ValoGridDay({ embedded, archiveDate }: { embedded: boolean; archiveDate: string | null }) {
  // Fixed when the board opens, so a game that crosses midnight keeps its own day.
  const [day] = useState(() => archiveDate ?? todayBrt());
  const { t, language } = useLanguage();
  const s = t.arena.subpages;
  const { data: pool, isLoading, isFetching, refetch } = useValoGridPool();
  // O tabuleiro nasce do tier 1 (igual para todos no desafio diário); busca e validação usam tudo.
  const full = useValoGridFullPool(pool);
  const prevFallbackRef = useRef<boolean | undefined>(undefined);
  const mode: GameMode = "DAILY";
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
    for (const org of full.orgs) {
      map[org.id] = org;
    }
    return map;
  }, [full.orgs]);

  const startBoard = useCallback(
    (nextMode: GameMode) => {
      if (!pool) return;
      const nextBoard = generateTacticalGrid({
        mode: nextMode,
        seed: `DAILY-${day}`,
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
    [pool, language, day]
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

  useRecordDailyOnFinish("valogrid", gameOver, {
    date: day,
    score: solvedCount,
    won: solvedCount === 9,
  });

  const completedBingos = useMemo(
    () => (grid.length === 3 ? getCompletedBingos(grid) : []),
    [grid]
  );

  const bingoBonus = useMemo(
    () =>
      grid.length === 3
        ? calculateBingoBonus(grid)
        : { linesBonus: 0, fullBoardBonus: 0, totalBonus: 0, completedLines: [] },
    [grid]
  );

  const totalScore = useMemo(() => {
    const cellsScore = grid
      .flat()
      .reduce((acc, c) => acc + (c.status === "CORRECT" ? c.rarityScore : 0), 0);
    return cellsScore + bingoBonus.totalBonus;
  }, [grid, bingoBonus.totalBonus]);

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
      const tier1Count = board.validPlayersByCell[row][col].filter((p) => p.isTier1).length;
      const rarityScore = calculateCellRarityScore(tier1Count);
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
    return <SpikeLoader label={s.loadingPool} className="py-16" />;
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

  return (
    <div className={`fade-in ${embedded ? "space-y-2" : "space-y-6"}`}>
      {archiveDate && <ArchiveNotice game="valogrid" date={archiveDate} />}

      <HeroBanner
        solvedCount={solvedCount}
        ammoRemaining={ammoRemaining}
        maxAmmo={MAX_AMMO}
        gameOver={gameOver}
        confirmFinish={confirmAction === "finish"}
        showBackButton={!embedded}
        compact={embedded}
        footnote={`${
          language === "pt" ? "Diário · reinicia 00:00 BRT" : "Daily · resets 00:00 BRT"
        }${
          pool.isFallback ? (language === "pt" ? " · demo offline" : " · offline demo") : ""
        }`}
        onFinishGame={requestFinishGame}
        onCancelConfirm={() => setConfirmAction(null)}
      />

      <RulesDisclosure
        title={s.howToPlayTitle}
        rules={[s.vgRule1, s.vgRule2, s.vgRule3]}
        flat={embedded}
      />

      {pool.isFallback && !embedded && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 border border-warn/40 bg-warn/10 font-mono text-xs text-fg clip-badge ${
            embedded ? "flex-nowrap px-3 py-1.5" : "flex-wrap px-4 py-2.5"
          }`}
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-warn" />
            <span className={embedded ? "truncate" : undefined}>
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

      <div className={`${embedded ? "hidden" : "flex"} flex-wrap items-center justify-between gap-3`}>
        <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/15 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-primary">
          <span>{s.vgModeDaily}</span>
          <span className="text-muted-fg">·</span>
          <span className="text-fg-dim">
            {language === "pt" ? "Reinicia 00:00 BRT" : "Resets 00:00 BRT"}
          </span>
        </div>
        <DailyArchive game="valogrid" selected={archiveDate} />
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
                {" · "}
                <span className="font-bold text-white">{totalScore} PTS</span>
                {bingoBonus.totalBonus > 0 && (
                  <span className="text-warn"> (+{bingoBonus.totalBonus} bônus)</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setShowAllAnswers(true)}>
              <Eye className="h-3.5 w-3.5 text-accent" />
              {s.vgViewAllAnswers}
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
        compact={embedded}
      />

      {searchModalCell && (
        <PlayerSearchModal
          isOpen
          rowCat={board.rows[searchModalCell.row]}
          colCat={board.cols[searchModalCell.col]}
          cell={grid[searchModalCell.row][searchModalCell.col]}
          allPlayers={full.players}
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
