import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  Flame,
  RefreshCw,
  Search,
  Shuffle,
  Trophy,
  WifiOff,
  X,
  XCircle,
} from "lucide-react";
import {
  fetchGuessFree,
  useGuessDaily,
  useSubmitGuess,
  type GuessGameId,
  type ResilientGuessDaily,
} from "@/api/hooks/useGuess";
import {
  useDailyProgress,
  useSaveDailyProgress,
  type DailyGameKey,
} from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import DailyLoginGate from "@/components/arena/DailyLoginGate";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";
import type {
  GuessAttribute,
  GuessAttributeStatus,
  GuessCandidate,
  GuessFreeDifficulty,
  GuessResultResponse,
} from "@/types/arena";

type ActiveTab = "DAILY" | "FREE";

const GUESS_POINTS_BY_ATTEMPT = [100, 100, 75, 75, 50, 50] as const;

const FREE_DIFFICULTIES: { id: GuessFreeDifficulty; accent: string }[] = [
  { id: "NORMAL", accent: "#38bdf8" },
  { id: "EXTREME", accent: "#ff4655" },
];

const REGION_LABELS: Record<string, string> = {
  AMERICAS: "Americas",
  EMEA: "EMEA",
  PACIFIC: "Pacific",
  CN: "China",
};

const STATUS_STYLES: Record<GuessAttributeStatus, { tile: string; Icon: typeof Check }> = {
  match: { tile: "border-accent bg-accent/25", Icon: Check },
  miss: { tile: "border-primary bg-primary/25", Icon: X },
  higher: { tile: "border-warn bg-warn/25", Icon: ArrowUp },
  lower: { tile: "border-warn bg-warn/25", Icon: ArrowDown },
};

export interface GuessGameProps {
  game: GuessGameId;
  /** Texts that differ between games; everything else is shared. */
  copy: { title: string; intro: string; search: string; lost: string; noApi: string };
  /** Resolves the revealed answer's image path into a URL. */
  imageUrl: (path: string) => string;
  /** Layout classes for that image (photos are cropped, logos are contained). */
  imageClassName: string;
  /** Hide the back-to-home arrow when rendered inside the Home spotlight. */
  embedded?: boolean;
}

export default function GuessGame(props: GuessGameProps) {
  const { t } = useLanguage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const s = t.arena.subpages;
  const { data: dailyChallenge, isLoading, isError, refetch } = useGuessDaily(props.game);

  const dailyGameKey: DailyGameKey = props.game === "player" ? "guess_player" : "guess_org";
  const { data: dailyProgress, isLoading: progressLoading } = useDailyProgress(
    dailyGameKey,
    dailyChallenge?.challengeId,
    isAuthenticated
  );
  const saveDailyProgress = useSaveDailyProgress();

  const supportsFreeMode = !props.embedded;
  const [activeTab, setActiveTab] = useState<ActiveTab>("DAILY");
  const [freeDifficulty, setFreeDifficulty] = useState<GuessFreeDifficulty>("NORMAL");
  const [freeChallenge, setFreeChallenge] = useState<ResilientGuessDaily | null>(null);
  const [isLoadingFree, setIsLoadingFree] = useState(false);
  const freeReqIdRef = useRef(0);

  const [resultsByChallenge, setResultsByChallenge] = useState<
    Record<string, GuessResultResponse[]>
  >({});

  // Restaura progresso salvo do desafio diário (impede reset por F5 e trava após conclusão).
  useEffect(() => {
    if (!dailyChallenge?.challengeId || !dailyProgress?.state) return;
    const saved = (dailyProgress.state as { results?: GuessResultResponse[] }).results;
    if (!Array.isArray(saved) || saved.length === 0) return;
    setResultsByChallenge((prev) => {
      const current = prev[dailyChallenge.challengeId] ?? [];
      if (current.length >= saved.length) return prev;
      return { ...prev, [dailyChallenge.challengeId]: saved };
    });
  }, [dailyChallenge?.challengeId, dailyProgress]);

  const startFreeMatch = useCallback(
    async (difficulty: GuessFreeDifficulty, excludeChallengeId?: string) => {
      if (!dailyChallenge) return;
      const reqId = ++freeReqIdRef.current;
      setIsLoadingFree(true);
      try {
        const next = await fetchGuessFree(props.game, difficulty, {
          excludeChallengeId,
          cachedCandidates: dailyChallenge.candidates,
        });
        if (reqId !== freeReqIdRef.current) return;
        setFreeChallenge(next);
      } finally {
        if (reqId === freeReqIdRef.current) {
          setIsLoadingFree(false);
        }
      }
    },
    [dailyChallenge, props.game]
  );

  const handleOpenFreeMode = useCallback(() => {
    if (!supportsFreeMode) return;
    setActiveTab("FREE");
    if (!freeChallenge && !isLoadingFree) {
      void startFreeMatch(freeDifficulty);
    }
  }, [supportsFreeMode, freeChallenge, isLoadingFree, startFreeMatch, freeDifficulty]);

  const handleSelectDifficulty = useCallback(
    (difficulty: GuessFreeDifficulty) => {
      setFreeDifficulty(difficulty);
      void startFreeMatch(difficulty, freeChallenge?.challengeId);
    },
    [startFreeMatch, freeChallenge?.challengeId]
  );

  const handleNewFreeMatch = useCallback(() => {
    void startFreeMatch(freeDifficulty, freeChallenge?.challengeId);
  }, [startFreeMatch, freeDifficulty, freeChallenge?.challengeId]);

  if (isLoading) {
    return <SpikeLoader label={s.loadingDaily} className="py-16" />;
  }

  if (isError || !dailyChallenge) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="font-mono text-xs uppercase text-primary">{props.copy.noApi}</p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
          </Button>
          {!props.embedded && (
            <Link
              to="/"
              className="clip-btn inline-flex items-center gap-2 bg-card border border-border px-4 py-2 font-display text-xs font-bold uppercase text-white no-underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> {s.backToArena}
            </Link>
          )}
        </div>
      </div>
    );
  }

  const effectiveTab: ActiveTab = supportsFreeMode ? activeTab : "DAILY";
  const activeChallenge =
    effectiveTab === "FREE" ? (freeChallenge ?? dailyChallenge) : dailyChallenge;
  const activeResults = resultsByChallenge[activeChallenge.challengeId] ?? [];
  const dailyLockedCompleted = effectiveTab === "DAILY" && Boolean(dailyProgress?.completed);

  return (
    <GuessBoard
      key={`${props.game}:${effectiveTab}:${activeChallenge.challengeId}`}
      {...props}
      challenge={activeChallenge}
      results={activeResults}
      isAuthenticated={isAuthenticated}
      authLoading={authLoading || (effectiveTab === "DAILY" && isAuthenticated && progressLoading)}
      dailyLockedCompleted={dailyLockedCompleted}
      savedDailyScore={effectiveTab === "DAILY" ? (dailyProgress?.score ?? null) : null}
      onAddResult={(res) => {
        const nextResults = [...activeResults, res];
        setResultsByChallenge((prev) => ({
          ...prev,
          [activeChallenge.challengeId]: nextResults,
        }));
        if (effectiveTab === "DAILY" && isAuthenticated && !dailyProgress?.completed) {
          const nextWon = nextResults.some((r) => r.correct);
          const nextFinished = nextWon || nextResults.length >= activeChallenge.maxTries;
          const winIdx = nextResults.findIndex((r) => r.correct);
          const awarded =
            nextWon && winIdx >= 0
              ? (nextResults[winIdx].pointsAwarded ?? GUESS_POINTS_BY_ATTEMPT[winIdx] ?? 50)
              : 0;
          saveDailyProgress.mutate({
            game: dailyGameKey,
            challengeId: activeChallenge.challengeId,
            state: { results: nextResults },
            completed: nextFinished,
            won: nextWon,
            score: awarded,
          });
        }
      }}
      onReload={() => {
        if (effectiveTab === "FREE") {
          handleNewFreeMatch();
        } else {
          void refetch();
        }
      }}
      supportsFreeMode={supportsFreeMode}
      activeTab={effectiveTab}
      freeDifficulty={freeDifficulty}
      isLoadingFree={isLoadingFree}
      onSelectDaily={() => setActiveTab("DAILY")}
      onSelectFree={handleOpenFreeMode}
      onSelectDifficulty={handleSelectDifficulty}
      onNewFreeMatch={handleNewFreeMatch}
    />
  );
}

function GuessBoard({
  game,
  copy,
  imageUrl,
  imageClassName,
  embedded = false,
  challenge,
  results,
  isAuthenticated,
  authLoading,
  dailyLockedCompleted,
  savedDailyScore,
  onAddResult,
  onReload,
  supportsFreeMode,
  activeTab,
  freeDifficulty,
  isLoadingFree,
  onSelectDaily,
  onSelectFree,
  onSelectDifficulty,
  onNewFreeMatch,
}: GuessGameProps & {
  challenge: ResilientGuessDaily;
  results: GuessResultResponse[];
  isAuthenticated: boolean;
  authLoading: boolean;
  dailyLockedCompleted: boolean;
  savedDailyScore: number | null;
  onAddResult: (res: GuessResultResponse) => void;
  onReload: () => void;
  supportsFreeMode: boolean;
  activeTab: ActiveTab;
  freeDifficulty: GuessFreeDifficulty;
  isLoadingFree: boolean;
  onSelectDaily: () => void;
  onSelectFree: () => void;
  onSelectDifficulty: (diff: GuessFreeDifficulty) => void;
  onNewFreeMatch: () => void;
}) {
  const { t, language } = useLanguage();
  const s = t.arena.subpages;
  const submitGuess = useSubmitGuess(game);

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isFree = activeTab === "FREE";
  const won = results.some((r) => r.correct);
  const finished = won || results.length >= challenge.maxTries || dailyLockedCompleted;
  const answer = results.find((r) => r.revealedAnswer)?.revealedAnswer;
  const winIdx = results.findIndex((r) => r.correct);
  const earnedPoints = won
    ? (results[winIdx]?.pointsAwarded ?? GUESS_POINTS_BY_ATTEMPT[winIdx] ?? savedDailyScore ?? 0)
    : 0;
  const nextPointsAtStake = GUESS_POINTS_BY_ATTEMPT[results.length] ?? 50;

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const triedIds = new Set(results.map((r) => r.guess.id));
    // Names that start with the query come first.
    const rank = (c: GuessCandidate) => (c.name.toLowerCase().startsWith(q) ? 0 : 1);
    return challenge.candidates
      .filter(
        (c) =>
          !triedIds.has(c.id) &&
          (c.name.toLowerCase().includes(q) || c.detail?.toLowerCase().includes(q))
      )
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 15);
  }, [challenge, results, query]);

  const handlePick = async (candidate: GuessCandidate) => {
    if (finished || submitGuess.isPending || isLoadingFree) return;
    setSubmitError(null);
    // Clear the search right away; the pending row below takes its place.
    const typed = query;
    setQuery("");
    setSelectedIdx(0);
    try {
      const res = await submitGuess.mutateAsync({
        challengeId: challenge.challengeId,
        guessId: candidate.id,
        attempt: results.length + 1,
      });
      onAddResult(res);
    } catch (error) {
      setQuery(typed);
      const status = (error as { response?: { status?: number } }).response?.status;
      if (status === 409) {
        setSubmitError(s.guessExpired);
        onReload();
      } else {
        setSubmitError(t.common.networkSubmitError);
      }
    }
  };

  const pending = submitGuess.isPending
    ? challenge.candidates.find((c) => c.id === submitGuess.variables.guessId)
    : undefined;
  const tileCount = results[0]?.guess.attributes.length ?? (game === "player" ? 7 : 5);

  const formatValue = ({ key, value }: GuessAttribute) => {
    if (value === null || value === undefined || value === "") return "—";
    if (key === "region") return REGION_LABELS[value] ?? value;
    if (key === "role") return (s.guessRoles as Record<string, string>)[value] ?? value;
    return value;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6 fade-in">
      {challenge.isFallback && (
        <div className="clip-badge flex flex-wrap items-center justify-between gap-2 border border-amber-500/50 bg-amber-950/30 px-3.5 py-2 font-mono text-xs text-amber-200">
          <span className="inline-flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            {t.common.offlineFallbackBanner}
          </span>
          <Button variant="secondary" size="sm" onClick={onReload}>
            <RefreshCw className="w-3 h-3" /> {t.common.reconnect}
          </Button>
        </div>
      )}

      <div className={`flex flex-wrap items-center justify-between gap-2.5 sm:gap-4 border-b border-border ${embedded ? "pb-2.5 sm:pb-3" : "pb-3.5 sm:pb-4"}`}>
        <div className="flex items-center gap-3 min-w-0">
          {!embedded && (
            <Link
              to="/"
              aria-label={s.backToArena}
              className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          )}
          <div className="min-w-0">
            <div className="font-mono text-[11px] sm:text-xs text-accent tracking-[0.14em] sm:tracking-[0.2em] uppercase truncate">
              {isFree
                ? `${s.vgModeNormal} • ${freeDifficulty === "EXTREME" ? s.guessFreeExtreme : s.guessFreeNormal}`
                : `${s.dailyChallenge} • ${challenge.date}`}
            </div>
            {!embedded && (
              <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
                {copy.title}
              </h1>
            )}
          </div>
        </div>
        <div className="text-right font-mono text-xs text-muted-fg whitespace-nowrap space-y-0.5">
          <div>
            {s.triesLabel}:{" "}
            <span className="text-white font-bold tabular-nums">
              {results.length}/{challenge.maxTries}
            </span>
          </div>
          {!isFree && (
            <div className="text-[11px] text-warn font-bold tabular-nums">
              {finished ? `${earnedPoints} PTS` : `${nextPointsAtStake} PTS`}
            </div>
          )}
        </div>
      </div>

      {supportsFreeMode && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1 border border-border bg-card-alt p-1 clip-badge">
              <button
                type="button"
                onClick={onSelectDaily}
                className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  !isFree ? "bg-primary text-white" : "text-muted-fg hover:text-white"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                <span>{s.vgModeDaily}</span>
              </button>
              <button
                type="button"
                onClick={onSelectFree}
                className={`inline-flex items-center gap-2 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                  isFree ? "bg-accent text-background" : "text-muted-fg hover:text-white"
                }`}
              >
                <Shuffle className="h-3.5 w-3.5" />
                <span>{s.vgModeNormal}</span>
              </button>
            </div>

            {!isFree ? (
              <span className="font-mono text-xs uppercase tracking-wider text-muted-fg">
                {language === "pt" ? "Reinicia 00:00 BRT" : "Resets 00:00 BRT"}
              </span>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={onNewFreeMatch}
                disabled={isLoadingFree}
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingFree ? "animate-spin" : ""}`} />
                <span>{game === "org" ? s.guessFreeNewOrg : s.guessFreeNewPlayer}</span>
              </Button>
            )}
          </div>

          {isFree && (
            <div className="flex flex-wrap items-center justify-between gap-2.5 border border-border bg-card-alt/60 px-3 py-2.5 clip-badge">
              <div className="flex flex-wrap items-center gap-1.5">
                {FREE_DIFFICULTIES.map((diff) => {
                  const isSelected = freeDifficulty === diff.id;
                  const label = diff.id === "EXTREME" ? s.guessFreeExtreme : s.guessFreeNormal;
                  const poolLabel =
                    diff.id === "EXTREME" ? s.guessFreeExtremePool : s.guessFreeNormalPool;
                  return (
                    <button
                      key={diff.id}
                      type="button"
                      disabled={isLoadingFree}
                      onClick={() => onSelectDifficulty(diff.id)}
                      className={`clip-badge inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                        isSelected
                          ? "text-white"
                          : "border-border bg-background text-muted-fg hover:text-white"
                      }`}
                      style={
                        isSelected
                          ? { borderColor: diff.accent, backgroundColor: `${diff.accent}24` }
                          : undefined
                      }
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: diff.accent }}
                      />
                      <span>{label}</span>
                      <span className="text-[10px] opacity-75">({poolLabel})</span>
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[11px] text-fg-dim">{s.guessFreeNoStreakHint}</span>
            </div>
          )}
        </div>
      )}

      {!isFree && !isAuthenticated ? (
        authLoading ? (
          <SpikeLoader label={s.loadingDaily} className="py-12" />
        ) : (
          <DailyLoginGate
            onPlayFree={supportsFreeMode ? onSelectFree : undefined}
            compact={embedded}
          />
        )
      ) : (
        <>
      {finished && (
        <div
          role="status"
          className={`clip-card flex flex-wrap items-center gap-3 sm:gap-4 border p-3 sm:p-4 text-sm text-white ${
            won ? "border-accent/60 bg-accent/10" : "border-primary/60 bg-primary/10"
          }`}
        >
          {answer && (
            <AssetImage
              src={answer.imageUrl ? imageUrl(answer.imageUrl) : null}
              alt={answer.name}
              className={`w-12 h-12 sm:w-16 sm:h-16 shrink-0 border border-border ${imageClassName}`}
            />
          )}
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {won ? (
                <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-primary shrink-0" />
              )}
              {!won && <span>{copy.lost}</span>}
              {!isFree && (
                <span className="inline-flex items-center gap-1 border border-warn/40 bg-warn/15 px-2 py-0.5 font-mono text-xs font-bold text-warn">
                  <Trophy className="w-3 h-3" />+{earnedPoints} PTS
                </span>
              )}
            </div>
            {answer && (
              <div>
                {won ? s.guessWonPrefix : s.guessAnswerWas} <strong>{answer.name}</strong>
                {answer.detail ? ` (${answer.detail})` : ""}.
              </div>
            )}
          </div>
          {isFree ? (
            <Button
              variant="primary"
              size="sm"
              onClick={onNewFreeMatch}
              disabled={isLoadingFree}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFree ? "animate-spin" : ""}`} />
              <span>{s.guessFreePlayAgain}</span>
            </Button>
          ) : (
            supportsFreeMode && (
              <Button variant="primary" size="sm" onClick={onSelectFree}>
                <Shuffle className="w-3.5 h-3.5" />
                <span>{s.vgPlayFreeMode}</span>
              </Button>
            )
          )}
        </div>
      )}

      {!finished && (
        <div className="space-y-2">
          {submitError && (
            <div
              role="alert"
              className="flex items-center gap-2 border border-border-red bg-primary-dim px-3 py-2 font-mono text-xs text-white"
            >
              <AlertTriangle className="w-4 h-4 text-primary shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          <div className="relative">
            <Search className="w-4 h-4 text-muted-fg absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              disabled={isLoadingFree}
              aria-label={copy.search}
              autoComplete="off"
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIdx(0);
              }}
              onKeyDown={(e) => {
                const total = filteredCandidates.length;
                if (e.key === "Escape") {
                  setQuery("");
                } else if (total === 0) {
                  return;
                } else if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSelectedIdx((prev) => (prev + 1) % total);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSelectedIdx((prev) => (prev - 1 + total) % total);
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  handlePick(filteredCandidates[selectedIdx] ?? filteredCandidates[0]);
                }
              }}
              placeholder={copy.search}
              className="w-full border border-border bg-card py-2.5 sm:py-3 pl-9 sm:pl-10 pr-3 sm:pr-4 font-mono text-base sm:text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
            />
          </div>

          {query.trim() !== "" && (
            <div className="max-h-56 overflow-y-auto divide-y divide-border/60 border border-border bg-background/60">
              {filteredCandidates.length === 0 && (
                <div className="px-3.5 py-2.5 font-mono text-xs text-muted-fg">{s.guessNoResults}</div>
              )}
              {filteredCandidates.map((cand, idx) => (
                <button
                  key={cand.id}
                  type="button"
                  disabled={submitGuess.isPending}
                  onClick={() => handlePick(cand)}
                  className={`w-full min-h-[44px] flex items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    idx === selectedIdx ? "bg-primary/15 text-white" : "hover:bg-white/[0.04]"
                  }`}
                >
                  <span className="font-display text-sm font-bold text-white uppercase">
                    {cand.name}
                  </span>
                  <span className="font-mono text-xs text-muted-fg">{cand.detail ?? ""}</span>
                </button>
              ))}
            </div>
          )}

          <div className="text-center font-mono text-xs text-muted-fg">
            {s.guessRemaining.replace("{n}", String(challenge.maxTries - results.length))}
          </div>
        </div>
      )}

      {pending && (
        <div className="space-y-2.5 border-b border-border pb-4" aria-busy="true">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-display text-lg font-black text-white uppercase">{pending.name}</span>
            <span className="font-mono text-xs text-muted-fg">{pending.detail ?? ""}</span>
          </div>
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2" aria-hidden="true">
            {Array.from({ length: tileCount }, (_, i) => (
              <div key={i} className="h-[64px] sm:h-[66px] sm:min-w-[92px] animate-pulse border border-border bg-card" />
            ))}
          </div>
        </div>
      )}

      {results.length === 0 ? (
        !pending && <p className="text-center font-body text-sm text-fg-dim">{copy.intro}</p>
      ) : (
        <div className="space-y-4">
          {/* Newest guess first, right under the search box. */}
          <ol className="space-y-4" aria-live="polite">
            {[...results].reverse().map(({ guess }) => (
              <li key={guess.id} className="space-y-2.5 border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-display text-lg font-black text-white uppercase">
                    {guess.name}
                  </span>
                  {guess.tag && (
                    <span className="clip-badge border border-warn/50 bg-warn/10 px-2 py-0.5 font-mono text-xs text-warn">
                      {guess.tag}
                    </span>
                  )}
                  <span className="font-mono text-xs text-muted-fg">{guess.detail ?? ""}</span>
                </div>
                <ul className="grid grid-cols-3 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                  {guess.attributes.map((attribute) => {
                    const { tile, Icon } = STATUS_STYLES[attribute.status];
                    return (
                      <li
                        key={attribute.key}
                        className={`flex sm:min-w-[92px] flex-col items-center justify-center gap-1 border px-1.5 sm:px-2.5 py-2 text-center min-w-0 ${tile}`}
                      >
                        <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-fg truncate max-w-full">
                          {s.guessAttributes[attribute.key]}
                        </span>
                        <span className="font-display text-sm sm:text-base font-bold leading-none text-white truncate max-w-full">
                          {formatValue(attribute)}
                        </span>
                        <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" strokeWidth={3} aria-hidden="true" />
                        <span className="sr-only">{s.guessStatus[attribute.status]}</span>
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
          <p className="text-center font-mono text-xs text-muted-fg">{s.guessLegend}</p>
        </div>
      )}
        </>
      )}
    </div>
  );
}
