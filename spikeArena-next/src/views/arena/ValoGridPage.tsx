import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Eye, Flame, RefreshCw, Shuffle, Sparkles, Trophy } from "lucide-react";
import {
  fetchValoGridFreeBoard,
  useDailyProgress,
  useSaveDailyProgress,
  useValoGridFullPool,
  useValoGridPool,
  useValoGridTier1Pool,
} from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import DailyLoginGate from "@/components/arena/DailyLoginGate";
import type {
  CellState,
  FreeDifficulty,
  GeneratedBoard,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import {
  generateFreeGrid,
  generateTacticalGrid,
  hydrateFreeBoardFromIds,
} from "@/components/arena/valogrid/gridGenerator";
import { buildLegendCategories } from "@/components/arena/valogrid/categories";
import {
  calculateBingoBonus,
  calculateCellRarityScore,
  calculateFreeCellScore,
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

type ActiveTab = "DAILY" | "FREE";

interface MatchSession {
  board: GeneratedBoard | null;
  grid: CellState[][];
  ammoRemaining: number;
  gameOver: boolean;
}

const EMPTY_SESSION: MatchSession = {
  board: null,
  grid: [],
  ammoRemaining: MAX_AMMO,
  gameOver: false,
};

const FREE_DIFFICULTIES: {
  id: FreeDifficulty;
  ptsLabel: string;
  accent: string;
}[] = [
  { id: "EASY", ptsLabel: "5 PTS", accent: "#10b981" },
  { id: "MEDIUM", ptsLabel: "5–8 PTS", accent: "#38bdf8" },
  { id: "HARD", ptsLabel: "8–10 PTS", accent: "#f59e0b" },
  { id: "EXTREME", ptsLabel: "10 PTS", accent: "#ff4655" },
];

function createEmptyGrid(board: GeneratedBoard): CellState[][] {
  return [0, 1, 2].map((r) =>
    [0, 1, 2].map((c) => ({
      row: r,
      col: c,
      guessedPlayer: null,
      status: "EMPTY",
      rarityScore: 0,
      isRarePick: false,
      validCount: board.validPlayersByCell[r]?.[c]?.length ?? 0,
    }))
  );
}

export default function ValoGridPage({ embedded = false }: { embedded?: boolean }) {
  const { t, language } = useLanguage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const s = t.arena.subpages;
  const { data: pool, isLoading, isFetching, refetch } = useValoGridPool();
  // O tabuleiro diário nasce do core (igual para todos); busca e validação usam tudo.
  const full = useValoGridFullPool(pool);
  // Preset enxuto VCT Tier 1 (2021–2027) para o Modo Livre.
  const { data: tier1Pool } = useValoGridTier1Pool(true);

  const prevFallbackRef = useRef<boolean | undefined>(undefined);
  const freeRequestIdRef = useRef(0);
  const restoredDailySeedRef = useRef<string | null>(null);

  const [activeTab, setActiveTab] = useState<ActiveTab>("DAILY");
  const [freeDifficulty, setFreeDifficulty] = useState<FreeDifficulty>("MEDIUM");
  const [isLoadingFreeBoard, setIsLoadingFreeBoard] = useState(false);

  const [dailySession, setDailySession] = useState<MatchSession>(EMPTY_SESSION);
  const [freeSession, setFreeSession] = useState<MatchSession>(EMPTY_SESSION);

  const dailySeed = dailySession.board?.seed;
  const { data: dailyProgress, isLoading: progressLoading } = useDailyProgress(
    "valogrid",
    dailySeed,
    isAuthenticated
  );
  const saveDailyProgress = useSaveDailyProgress();

  const [searchModalCell, setSearchModalCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(false);
  const [confirmAction, setConfirmAction] = useState<"finish" | "reset" | null>(null);

  const effectiveTab: ActiveTab = activeTab;
  const activeSession = effectiveTab === "DAILY" ? dailySession : freeSession;
  const setActiveSession = effectiveTab === "DAILY" ? setDailySession : setFreeSession;
  const { board, grid, ammoRemaining, gameOver } = activeSession;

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
    if (tier1Pool) {
      for (const org of tier1Pool.orgs) {
        if (!map[org.id]) map[org.id] = org;
      }
    }
    return map;
  }, [full.orgs, tier1Pool]);

  const startDailyBoard = useCallback(() => {
    if (!pool) return;
    const nextBoard = generateTacticalGrid({
      mode: "DAILY",
      players: pool.players,
      orgs: pool.orgs,
      language,
    });
    setDailySession({
      board: nextBoard,
      grid: createEmptyGrid(nextBoard),
      ammoRemaining: MAX_AMMO,
      gameOver: false,
    });
    setSearchModalCell(null);
    setShowAllAnswers(false);
    setConfirmAction(null);
  }, [pool, language]);

  const startFreeBoard = useCallback(
    async (difficulty: FreeDifficulty) => {
      const sourcePool = tier1Pool ?? pool;
      if (!sourcePool) return;
      const reqId = ++freeRequestIdRef.current;
      setIsLoadingFreeBoard(true);
      setSearchModalCell(null);
      setShowAllAnswers(false);
      setConfirmAction(null);

      try {
        const remote = await fetchValoGridFreeBoard(difficulty);
        if (reqId !== freeRequestIdRef.current) return;

        const hydrated = remote
          ? hydrateFreeBoardFromIds({
              rowIds: remote.rowIds,
              colIds: remote.colIds,
              seed: remote.seed,
              difficulty: remote.difficulty,
              players: sourcePool.players,
              orgs: sourcePool.orgs,
              language,
            })
          : null;

        const nextBoard =
          hydrated ??
          generateFreeGrid({
            difficulty,
            players: sourcePool.players,
            orgs: sourcePool.orgs,
            language,
          });

        setFreeSession({
          board: nextBoard,
          grid: createEmptyGrid(nextBoard),
          ammoRemaining: MAX_AMMO,
          gameOver: false,
        });
      } finally {
        if (reqId === freeRequestIdRef.current) {
          setIsLoadingFreeBoard(false);
        }
      }
    },
    [tier1Pool, pool, language]
  );

  useEffect(() => {
    if (!pool) return;
    const wasFallback = prevFallbackRef.current;
    prevFallbackRef.current = pool.isFallback;
    if (!dailySession.board || (wasFallback === true && pool.isFallback === false)) {
      startDailyBoard();
    }
  }, [pool, dailySession.board, startDailyBoard]);

  // Restaura progresso salvo do ValoGrid Diário (impede reset por F5 e trava após concluir).
  useEffect(() => {
    if (!dailySession.board || !dailyProgress?.state) return;
    const seed = dailySession.board.seed;
    if (restoredDailySeedRef.current === seed && !dailyProgress.completed) return;

    const saved = dailyProgress.state as {
      cells?: Array<{
        row: number;
        col: number;
        status: "EMPTY" | "CORRECT" | "REVEALED";
        playerId?: string | null;
        rarityScore?: number;
        isRarePick?: boolean;
      }>;
      ammoRemaining?: number;
      gameOver?: boolean;
    };
    if (!Array.isArray(saved.cells)) return;

    const allKnownPlayers = new Map<string, ValoGridPlayer>();
    for (const p of [...(full.players ?? []), ...(pool?.players ?? [])]) {
      allKnownPlayers.set(p.id, p);
    }

    const savedMap = new Map(saved.cells.map((c) => [`${c.row}:${c.col}`, c]));
    const isCompleted = Boolean(dailyProgress.completed || saved.gameOver);
    const hydratedGrid = createEmptyGrid(dailySession.board).map((rArr, rIdx) =>
      rArr.map((cell, cIdx) => {
        const entry = savedMap.get(`${rIdx}:${cIdx}`);
        if (!entry) {
          return isCompleted ? { ...cell, status: "REVEALED" as const } : cell;
        }
        const player = entry.playerId ? (allKnownPlayers.get(entry.playerId) ?? null) : null;
        if (entry.status === "CORRECT" && player) {
          return {
            ...cell,
            guessedPlayer: player,
            status: "CORRECT" as const,
            rarityScore: entry.rarityScore ?? 5,
            isRarePick: Boolean(entry.isRarePick),
          };
        }
        if (entry.status === "REVEALED" || isCompleted) {
          return { ...cell, status: "REVEALED" as const };
        }
        return cell;
      })
    );

    restoredDailySeedRef.current = seed;
    setDailySession((prev) => ({
      ...prev,
      grid: hydratedGrid,
      ammoRemaining:
        typeof saved.ammoRemaining === "number" ? saved.ammoRemaining : prev.ammoRemaining,
      gameOver: isCompleted,
    }));
  }, [dailySession.board, dailyProgress, full.players, pool?.players]);

  // Keep category headers localized when user switches EN/PT mid-game
  useEffect(() => {
    if (!pool) return;
    const localizedDaily = new Map(
      buildLegendCategories(pool.players, pool.orgs, language).map((c) => [c.id, c])
    );
    setDailySession((prev) => {
      if (!prev.board) return prev;
      return {
        ...prev,
        board: {
          ...prev.board,
          rows: prev.board.rows.map((r) => localizedDaily.get(r.id) ?? r) as typeof prev.board.rows,
          cols: prev.board.cols.map((c) => localizedDaily.get(c.id) ?? c) as typeof prev.board.cols,
        },
      };
    });

    const freeSource = tier1Pool ?? pool;
    const localizedFree = new Map(
      buildLegendCategories(freeSource.players, freeSource.orgs, language, true).map((c) => [
        c.id,
        c,
      ])
    );
    setFreeSession((prev) => {
      if (!prev.board) return prev;
      return {
        ...prev,
        board: {
          ...prev.board,
          rows: prev.board.rows.map((r) => localizedFree.get(r.id) ?? r) as typeof prev.board.rows,
          cols: prev.board.cols.map((c) => localizedFree.get(c.id) ?? c) as typeof prev.board.cols,
        },
      };
    });
  }, [language, pool, tier1Pool]);

  const handleOpenFreeMode = useCallback(() => {
    setActiveTab("FREE");
    setSearchModalCell(null);
    setShowAllAnswers(false);
    setConfirmAction(null);
    if (!freeSession.board) {
      void startFreeBoard(freeDifficulty);
    }
  }, [freeSession.board, freeDifficulty, startFreeBoard]);

  const handleSelectDifficulty = (nextDiff: FreeDifficulty) => {
    setFreeDifficulty(nextDiff);
    void startFreeBoard(nextDiff);
  };

  const solvedCount = useMemo(
    () => grid.flat().filter((c) => c.status === "CORRECT").length,
    [grid]
  );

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

  const persistValoGridDaily = useCallback(
    (nextGrid: CellState[][], nextAmmo: number, isFinished: boolean) => {
      if (effectiveTab !== "DAILY" || !isAuthenticated || !dailySeed || dailyProgress?.completed) {
        return;
      }
      const solvedNow = nextGrid.flat().filter((c) => c.status === "CORRECT").length;
      const cellsScore = nextGrid
        .flat()
        .reduce((acc, c) => acc + (c.status === "CORRECT" ? c.rarityScore : 0), 0);
      const bonus = calculateBingoBonus(nextGrid).totalBonus;
      const finalScore = cellsScore + bonus;

      saveDailyProgress.mutate({
        game: "valogrid",
        challengeId: dailySeed,
        state: {
          cells: nextGrid.flat().map((c) => ({
            row: c.row,
            col: c.col,
            status: c.status,
            playerId: c.guessedPlayer?.id ?? null,
            rarityScore: c.rarityScore,
            isRarePick: Boolean(c.isRarePick),
          })),
          ammoRemaining: nextAmmo,
          gameOver: isFinished,
        },
        completed: isFinished,
        won: solvedNow === 9,
        score: finalScore,
      });
    },
    [effectiveTab, isAuthenticated, dailySeed, dailyProgress?.completed, saveDailyProgress]
  );

  const handleFinishGame = useCallback(() => {
    setActiveSession((prev) => {
      const nextGrid = prev.grid.map((rArr) =>
        rArr.map((cItem) =>
          cItem.status === "EMPTY"
            ? { ...cItem, status: "REVEALED" as const }
            : cItem
        )
      );
      persistValoGridDaily(nextGrid, prev.ammoRemaining, true);
      return {
        ...prev,
        grid: nextGrid,
        gameOver: true,
      };
    });
  }, [setActiveSession, persistValoGridDaily]);

  const handleGuessPlayer = (
    player: ValoGridPlayer
  ): { ok: boolean; reason?: string } => {
    if (!searchModalCell || gameOver || !board) return { ok: false };
    const { row, col } = searchModalCell;
    const rowCat = board.rows[row];
    const colCat = board.cols[col];

    if (rowCat.match(player) && colCat.match(player)) {
      let rarityScore = 50;
      let isRarePick = false;

      if (effectiveTab === "FREE") {
        const vctCount = board.validPlayersByCell[row][col].length;
        const scored = calculateFreeCellScore(vctCount, Boolean(player.isVctTier1));
        rarityScore = scored.score;
        isRarePick = scored.isRarePick;
      } else {
        const tier1Count = board.validPlayersByCell[row][col].filter((p) => p.isTier1).length;
        rarityScore = calculateCellRarityScore(tier1Count);
      }

      const nextGrid = grid.map((rArr, rIdx) =>
        rArr.map((cItem, cIdx) =>
          rIdx === row && cIdx === col
            ? {
                ...cItem,
                guessedPlayer: player,
                status: "CORRECT" as const,
                rarityScore,
                isRarePick,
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

      setActiveSession((prev) => ({
        ...prev,
        grid: nextGrid,
        ammoRemaining: nextAmmo,
        gameOver: isFinished,
      }));
      persistValoGridDaily(nextGrid, nextAmmo, isFinished);
      return { ok: true };
    }

    const nextAmmo = Math.max(0, ammoRemaining - 1);
    if (nextAmmo === 0) {
      const revealedGrid = grid.map((rArr) =>
        rArr.map((cItem) =>
          cItem.status === "EMPTY"
            ? { ...cItem, status: "REVEALED" as const }
            : cItem
        )
      );
      setActiveSession((prev) => ({
        ...prev,
        ammoRemaining: 0,
        grid: revealedGrid,
        gameOver: true,
      }));
      persistValoGridDaily(revealedGrid, 0, true);
      return {
        ok: false,
        reason: s.vgNoTwoCriteriaEnd.replace("{handle}", player.handle),
      };
    }

    setActiveSession((prev) => ({
      ...prev,
      ammoRemaining: nextAmmo,
    }));
    persistValoGridDaily(grid, nextAmmo, false);
    return {
      ok: false,
      reason: s.vgNoTwoCriteriaTry
        .replace("{handle}", player.handle)
        .replace("{row}", rowCat.title)
        .replace("{col}", colCat.title),
    };
  };

  if (isLoading || !pool || (effectiveTab === "DAILY" && !board)) {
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

  const requestNewFreeBoard = () => {
    if (!hasActiveProgress || confirmAction === "reset") {
      setConfirmAction(null);
      void startFreeBoard(freeDifficulty);
      return;
    }
    setConfirmAction("reset");
  };

  const difficultyLabels: Record<FreeDifficulty, string> = {
    EASY: s.vgFreeEasy,
    MEDIUM: s.vgFreeMedium,
    HARD: s.vgFreeHard,
    EXTREME: s.vgFreeExtreme,
  };

  return (
    <div className="space-y-6 fade-in">
      <HeroBanner
        solvedCount={solvedCount}
        ammoRemaining={ammoRemaining}
        maxAmmo={MAX_AMMO}
        gameOver={gameOver}
        confirmFinish={confirmAction === "finish"}
        showBackButton={!embedded}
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

      {/* Barra de alternância Diário / Modo Livre */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 border border-border bg-card-alt p-1 clip-badge">
            <button
              type="button"
              onClick={() => {
                setActiveTab("DAILY");
                setConfirmAction(null);
                setSearchModalCell(null);
              }}
              className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                effectiveTab === "DAILY"
                  ? "bg-primary text-white"
                  : "text-muted-fg hover:text-white"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              <span>{s.vgModeDaily}</span>
            </button>
            <button
              type="button"
              onClick={handleOpenFreeMode}
              className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                effectiveTab === "FREE"
                  ? "bg-accent text-background"
                  : "text-muted-fg hover:text-white"
              }`}
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>{s.vgModeNormal}</span>
            </button>
          </div>

          {effectiveTab === "DAILY" && (
            <span className="font-mono text-xs uppercase tracking-wider text-muted-fg">
              {language === "pt" ? "Reinicia 00:00 BRT" : "Resets 00:00 BRT"}
            </span>
          )}

          {effectiveTab === "FREE" && (
            <Button
              variant="secondary"
              size="sm"
              onClick={requestNewFreeBoard}
              disabled={isLoadingFreeBoard}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFreeBoard ? "animate-spin" : ""}`} />
              <span>{confirmAction === "reset" ? s.vgConfirmNewBoard : s.vgNewBoard}</span>
            </Button>
          )}
        </div>

        {effectiveTab === "FREE" && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border border-border bg-card-alt/60 px-3 py-2.5 clip-badge">
            <div className="flex flex-wrap items-center gap-1.5">
              {FREE_DIFFICULTIES.map((diff) => {
                const isSelected = freeDifficulty === diff.id;
                return (
                  <button
                    key={diff.id}
                    type="button"
                    disabled={isLoadingFreeBoard}
                    onClick={() => handleSelectDifficulty(diff.id)}
                    className={`clip-badge inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      isSelected
                        ? "text-white"
                        : "border-border bg-background text-muted-fg hover:text-white"
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: diff.accent,
                            backgroundColor: `${diff.accent}24`,
                          }
                        : undefined
                    }
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: diff.accent }}
                    />
                    <span>{difficultyLabels[diff.id]}</span>
                    <span className="text-[10px] opacity-75">({diff.ptsLabel})</span>
                  </button>
                );
              })}
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono text-[11px] text-fg-dim">
              <Sparkles className="h-3.5 w-3.5 text-warn shrink-0" />
              <span>{s.vgRarePickHint}</span>
            </div>
          </div>
        )}
      </div>

      {effectiveTab === "DAILY" && !isAuthenticated ? (
        authLoading || progressLoading ? (
          <SpikeLoader label={s.loadingPool} className="py-12" />
        ) : (
          <DailyLoginGate onPlayFree={handleOpenFreeMode} compact={embedded} />
        )
      ) : (
        <>
      {gameOver && board && (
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

          <div className="flex flex-wrap items-center gap-2.5">
            {effectiveTab === "DAILY" && (
              <Button variant="primary" size="sm" onClick={handleOpenFreeMode}>
                <Shuffle className="h-3.5 w-3.5" />
                {s.vgPlayFreeMode}
              </Button>
            )}
            {effectiveTab === "FREE" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => void startFreeBoard(freeDifficulty)}
                disabled={isLoadingFreeBoard}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFreeBoard ? "animate-spin" : ""}`} />
                {s.vgNewBoard}
              </Button>
            )}
            <Button variant="secondary" size="sm" onClick={() => setShowAllAnswers(true)}>
              <Eye className="h-3.5 w-3.5 text-accent" />
              {s.vgViewAllAnswers}
            </Button>
          </div>
        </Card>
      )}

      {isLoadingFreeBoard || !board ? (
        <SpikeLoader label={s.loadingPool} className="py-16" />
      ) : (
        <BingoBoard
          board={board}
          grid={grid}
          completedBingos={completedBingos}
          gameOver={gameOver}
          onSelectCell={(row, col) => setSearchModalCell({ row, col })}
        />
      )}

      {searchModalCell && board && (
        <PlayerSearchModal
          isOpen
          rowCat={board.rows[searchModalCell.row]}
          colCat={board.cols[searchModalCell.col]}
          cell={grid[searchModalCell.row][searchModalCell.col]}
          allPlayers={full.players.length > 0 ? full.players : (tier1Pool?.players ?? pool.players)}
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

      {board && (
        <AllAnswersModal
          isOpen={showAllAnswers}
          board={board}
          grid={grid}
          orgMap={orgMap}
          onClose={() => setShowAllAnswers(false)}
        />
      )}
        </>
      )}
    </div>
  );
}
