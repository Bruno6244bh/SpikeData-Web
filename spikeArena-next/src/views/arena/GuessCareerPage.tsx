import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import SpikeLoader from "@/components/ui/SpikeLoader";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Crosshair,
  Flag,
  Flame,
  Lock,
  RefreshCw,
  Search,
  Shuffle,
  Trophy,
  WifiOff,
  XCircle,
} from "lucide-react";
import {
  CAREER_STORAGE_KEY,
  fetchGuessCareerFree,
  readCareerStorage,
  useGuessCareerDaily,
  useSubmitGuessCareer,
  type CareerStorageState,
  type ResilientGuessCareerDaily,
} from "@/api/hooks/useGuessCareer";
import { useDailyProgress, useSaveDailyProgress } from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import DailyLoginGate from "@/components/arena/DailyLoginGate";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import { getAgentIconUrl, getPlayerPhotoUrl, getTeamLogoUrl } from "@/lib/assets";
import type {
  GuessCandidate,
  GuessCareerHints,
  GuessCareerResultResponse,
  GuessFreeDifficulty,
} from "@/types/arena";

type ActiveTab = "DAILY" | "FREE";

const FREE_DIFFICULTIES: { id: GuessFreeDifficulty; accent: string }[] = [
  { id: "NORMAL", accent: "#38bdf8" },
  { id: "EXTREME", accent: "#ff4655" },
];

const POINTS_BY_ATTEMPT = [100, 75, 50, 25] as const;

function saveCareerStorage(state: CareerStorageState): void {
  try {
    localStorage.setItem(CAREER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

function isYesterday(prevDate: string | null, todayDate: string): boolean {
  if (!prevDate) return false;
  const prev = new Date(`${prevDate}T00:00:00Z`);
  const curr = new Date(`${todayDate}T00:00:00Z`);
  return Math.round((curr.getTime() - prev.getTime()) / 86_400_000) === 1;
}

export default function GuessCareerPage({ embedded = false }: { embedded?: boolean }) {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const { data: dailyChallenge, isLoading, isError, refetch } = useGuessCareerDaily();

  const supportsFreeMode = !embedded;
  const [activeTab, setActiveTab] = useState<ActiveTab>("DAILY");
  const [freeDifficulty, setFreeDifficulty] = useState<GuessFreeDifficulty>("NORMAL");
  const [freeChallenge, setFreeChallenge] = useState<ResilientGuessCareerDaily | null>(null);
  const [isLoadingFree, setIsLoadingFree] = useState(false);
  const freeReqIdRef = useRef(0);

  const startFreeMatch = useCallback(
    async (difficulty: GuessFreeDifficulty, excludeChallengeId?: string) => {
      if (!dailyChallenge) return;
      const reqId = ++freeReqIdRef.current;
      setIsLoadingFree(true);
      try {
        const next = await fetchGuessCareerFree(difficulty, {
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
    [dailyChallenge]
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
        <p className="font-mono text-xs uppercase text-primary">{s.guessCareerNoApi}</p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
          </Button>
          {!embedded && (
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

  return (
    <GuessCareerBoard
      key={`${effectiveTab}:${activeChallenge.challengeId}`}
      challenge={activeChallenge}
      embedded={embedded}
      isFree={effectiveTab === "FREE"}
      supportsFreeMode={supportsFreeMode}
      freeDifficulty={freeDifficulty}
      isLoadingFree={isLoadingFree || (effectiveTab === "FREE" && !freeChallenge)}
      onSelectDaily={() => setActiveTab("DAILY")}
      onSelectFree={handleOpenFreeMode}
      onSelectDifficulty={handleSelectDifficulty}
      onNewFreeMatch={handleNewFreeMatch}
      onReload={() => {
        if (effectiveTab === "FREE") {
          handleNewFreeMatch();
        } else {
          void refetch();
        }
      }}
    />
  );
}

function GuessCareerBoard({
  challenge,
  embedded,
  isFree,
  supportsFreeMode,
  freeDifficulty,
  isLoadingFree,
  onSelectDaily,
  onSelectFree,
  onSelectDifficulty,
  onNewFreeMatch,
  onReload,
}: {
  challenge: ResilientGuessCareerDaily;
  embedded: boolean;
  isFree: boolean;
  supportsFreeMode: boolean;
  freeDifficulty: GuessFreeDifficulty;
  isLoadingFree: boolean;
  onSelectDaily: () => void;
  onSelectFree: () => void;
  onSelectDifficulty: (diff: GuessFreeDifficulty) => void;
  onNewFreeMatch: () => void;
  onReload: () => void;
}) {
  const { t, language } = useLanguage();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const s = t.arena.subpages;
  const submitGuess = useSubmitGuessCareer();
  const { data: dailyProgress, isLoading: progressLoading } = useDailyProgress(
    "guess_career",
    !isFree ? challenge.challengeId : undefined,
    !isFree && isAuthenticated
  );
  const saveDailyProgress = useSaveDailyProgress();

  const [storage, setStorage] = useState<CareerStorageState>(() => readCareerStorage());
  const [results, setResults] = useState<GuessCareerResultResponse[]>(() => {
    if (isFree) return [];
    const saved = readCareerStorage();
    return saved.daily?.challengeId === challenge.challengeId ? saved.daily.results : [];
  });
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [flagError, setFlagError] = useState(false);

  // Sincroniza progresso salvo do backend para o desafio diário.
  useEffect(() => {
    if (isFree || !dailyProgress?.state) return;
    const saved = (dailyProgress.state as { results?: GuessCareerResultResponse[] }).results;
    if (!Array.isArray(saved) || saved.length === 0) return;
    setResults((prev) => (prev.length >= saved.length ? prev : saved));
  }, [isFree, dailyProgress]);

  const won = results.some((r) => r.correct);
  const finished =
    won || results.length >= challenge.maxTries || (!isFree && Boolean(dailyProgress?.completed));
  const answer = results.find((r) => r.revealedAnswer)?.revealedAnswer;
  const earnedPoints = results.find((r) => r.correct)?.pointsAwarded ?? (!isFree ? (dailyProgress?.score ?? 0) : 0);
  const currentPotentialPoints = finished
    ? earnedPoints
    : (POINTS_BY_ATTEMPT[results.length] ?? 25);

  // Merge all unlocked hints from previous attempts.
  const unlockedHints: GuessCareerHints = useMemo(() => {
    const merged: GuessCareerHints = {};
    for (const r of results) {
      if (r.hints.tournament) merged.tournament = r.hints.tournament;
      if (r.hints.tournamentIsTitle !== undefined && r.hints.tournamentIsTitle !== null) {
        merged.tournamentIsTitle = r.hints.tournamentIsTitle;
      }
      if (r.hints.country) merged.country = r.hints.country;
      if (r.hints.countryCode) merged.countryCode = r.hints.countryCode;
      if (r.hints.mostPlayedAgent) merged.mostPlayedAgent = r.hints.mostPlayedAgent;
    }
    return merged;
  }, [results]);

  useEffect(() => {
    setFlagError(false);
  }, [unlockedHints.countryCode]);

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const triedIds = new Set(results.map((r) => r.guess.id));
    const rank = (c: GuessCandidate) => (c.name.toLowerCase().startsWith(q) ? 0 : 1);
    return challenge.candidates
      .filter(
        (c) =>
          !triedIds.has(c.id) &&
          (c.name.toLowerCase().includes(q) || c.detail?.toLowerCase().includes(q))
      )
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 15);
  }, [challenge.candidates, results, query]);

  const handlePick = async (candidate: GuessCandidate) => {
    if (finished || submitGuess.isPending || isLoadingFree) return;
    setSubmitError(null);
    const typed = query;
    setQuery("");
    setSelectedIdx(0);

    try {
      const attempt = results.length + 1;
      const res = await submitGuess.mutateAsync({
        challengeId: challenge.challengeId,
        guessId: candidate.id,
        attempt,
      });

      const nextResults = [...results, res];
      setResults(nextResults);

      if (!isFree) {
        const justFinished = res.correct || nextResults.length >= challenge.maxTries;
        const prev = readCareerStorage();
        const alreadyCountedToday =
          prev.daily?.challengeId === challenge.challengeId &&
          (prev.daily.results.some((r) => r.correct) ||
            prev.daily.results.length >= challenge.maxTries);

        let nextState: CareerStorageState = {
          ...prev,
          daily: {
            challengeId: challenge.challengeId,
            results: nextResults,
            pointsAwarded: res.correct ? res.pointsAwarded : 0,
          },
        };

        if (justFinished && !alreadyCountedToday) {
          const nextStreak = res.correct
            ? isYesterday(prev.lastWonDate, challenge.date)
              ? prev.streak + 1
              : 1
            : 0;
          nextState = {
            ...nextState,
            totalPoints: prev.totalPoints + (res.correct ? res.pointsAwarded : 0),
            wins: prev.wins + (res.correct ? 1 : 0),
            gamesPlayed: prev.gamesPlayed + 1,
            streak: nextStreak,
            lastWonDate: res.correct ? challenge.date : prev.lastWonDate,
          };
        }

        saveCareerStorage(nextState);
        setStorage(nextState);

        if (isAuthenticated && !dailyProgress?.completed) {
          const nextWon = nextResults.some((r) => r.correct);
          const awarded = nextResults.find((r) => r.correct)?.pointsAwarded ?? 0;
          saveDailyProgress.mutate({
            game: "guess_career",
            challengeId: challenge.challengeId,
            state: { results: nextResults },
            completed: justFinished,
            won: nextWon,
            score: awarded,
          });
        }
      }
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

      {/* Header */}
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
                {s.guessCareerTitle}
              </h1>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 font-mono text-[11px] sm:text-xs">
          <div className="border border-border bg-card px-2 sm:px-3 py-1 sm:py-1.5 text-muted-fg whitespace-nowrap">
            {s.guessCareerWorth}:{" "}
            <span className="text-warn font-bold tabular-nums">{currentPotentialPoints} PTS</span>
          </div>
          <div className="border border-border bg-card px-2 sm:px-3 py-1 sm:py-1.5 text-muted-fg whitespace-nowrap">
            {s.triesLabel}:{" "}
            <span className="text-white font-bold tabular-nums">
              {results.length}/{challenge.maxTries}
            </span>
          </div>
          {!isFree && (
            <div className="hidden sm:block border border-border bg-card px-3 py-1.5 text-muted-fg whitespace-nowrap">
              {s.guessCareerTotalScore}:{" "}
              <span className="text-accent font-bold tabular-nums">{storage.totalPoints}</span>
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
                <span>{s.guessFreeNewCareer}</span>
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
        authLoading || progressLoading ? (
          <SpikeLoader label={s.loadingDaily} className="py-12" />
        ) : (
          <DailyLoginGate
            onPlayFree={supportsFreeMode ? onSelectFree : undefined}
            compact={embedded}
          />
        )
      ) : (
        <>
      {/* Career Orgs Timeline */}
      <div className="clip-card border border-border bg-card/80 p-3 sm:p-5 space-y-2.5 sm:space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 sm:gap-2 font-mono text-[11px] sm:text-xs text-muted-fg tracking-[0.14em] sm:tracking-[0.18em] uppercase">
            <Building2 className="w-3.5 h-3.5 text-accent flex-shrink-0" />
            {s.guessCareerOrgsLabel}
          </span>
          <span className="font-mono text-[11px] sm:text-xs text-muted-fg flex-shrink-0">
            {challenge.orgs.length} {challenge.orgs.length === 1 ? "ORG" : "ORGS"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
          {challenge.orgs.map((org, idx) => (
            <div key={`${org.id}-${idx}`} className="flex items-center gap-1.5 sm:gap-2.5">
              <div className="flex items-center gap-2 sm:gap-2.5 border border-border bg-background/70 px-2.5 py-1.5 sm:px-3 sm:py-2">
                <AssetImage
                  src={org.logoUrl ? getTeamLogoUrl(org.logoUrl) : null}
                  alt={org.name}
                  className="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
                />
                <div className="leading-tight">
                  <div className="font-display text-xs sm:text-sm font-bold text-white uppercase">
                    {org.tag || org.name}
                  </div>
                  {org.tag && org.name !== org.tag && (
                    <div className="font-mono text-[9px] sm:text-[10px] text-muted-fg">{org.name}</div>
                  )}
                </div>
              </div>
              {idx < challenge.orgs.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-muted-fg shrink-0" aria-hidden="true" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Progressive Hints */}
      <div className="space-y-2">
        <div className="font-mono text-[11px] sm:text-xs text-muted-fg tracking-[0.14em] sm:tracking-[0.18em] uppercase">
          {s.guessCareerHintsLabel}
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-3">
          {/* Hint 1: Tournament */}
          <div
            className={`clip-card border p-2 sm:p-3.5 space-y-1 sm:space-y-1.5 min-w-0 ${
              unlockedHints.tournament
                ? "border-warn/50 bg-warn/10"
                : "border-border/70 bg-card/40 text-muted-fg"
            }`}
          >
            <div className="flex items-center gap-1 sm:gap-2 font-mono text-[9px] sm:text-[11px] uppercase tracking-wider">
              {unlockedHints.tournament ? (
                <Trophy className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-warn flex-shrink-0" />
              ) : (
                <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-fg flex-shrink-0" />
              )}
              <span className="truncate">
                {unlockedHints.tournamentIsTitle === false
                  ? s.guessCareerHint1PlayedTitle
                  : s.guessCareerHint1Title}
              </span>
            </div>
            {unlockedHints.tournament ? (
              <div className="font-display text-xs sm:text-sm font-bold text-white leading-snug break-words">
                {unlockedHints.tournament}
              </div>
            ) : (
              <div className="font-mono text-[10px] sm:text-xs text-muted-fg leading-tight">{s.guessCareerHint1Locked}</div>
            )}
          </div>

          {/* Hint 2: Country Flag */}
          <div
            className={`clip-card border p-2 sm:p-3.5 space-y-1 sm:space-y-1.5 min-w-0 ${
              unlockedHints.country
                ? "border-accent/50 bg-accent/10"
                : "border-border/70 bg-card/40 text-muted-fg"
            }`}
          >
            <div className="flex items-center gap-1 sm:gap-2 font-mono text-[9px] sm:text-[11px] uppercase tracking-wider">
              {unlockedHints.country ? (
                <Flag className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-accent flex-shrink-0" />
              ) : (
                <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-fg flex-shrink-0" />
              )}
              <span className="truncate">{s.guessCareerHint2Title}</span>
            </div>
            {unlockedHints.country ? (
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                {unlockedHints.countryCode && !flagError ? (
                  <img
                    src={`https://flagcdn.com/w80/${unlockedHints.countryCode.toLowerCase()}.png`}
                    alt={unlockedHints.country}
                    className="w-5 h-3.5 sm:w-7 sm:h-5 object-cover border border-border shrink-0"
                    onError={() => setFlagError(true)}
                  />
                ) : (
                  <span className="border border-border bg-background px-1 py-0.5 font-mono text-[10px] sm:text-xs text-white">
                    {unlockedHints.countryCode ?? "??"}
                  </span>
                )}
                <span className="font-display text-xs sm:text-sm font-bold text-white uppercase truncate">
                  {unlockedHints.country}
                </span>
              </div>
            ) : (
              <div className="font-mono text-[10px] sm:text-xs text-muted-fg leading-tight">{s.guessCareerHint2Locked}</div>
            )}
          </div>

          {/* Hint 3: Most Played Agent */}
          <div
            className={`clip-card border p-2 sm:p-3.5 space-y-1 sm:space-y-1.5 min-w-0 ${
              unlockedHints.mostPlayedAgent
                ? "border-primary/50 bg-primary/10"
                : "border-border/70 bg-card/40 text-muted-fg"
            }`}
          >
            <div className="flex items-center gap-1 sm:gap-2 font-mono text-[9px] sm:text-[11px] uppercase tracking-wider">
              {unlockedHints.mostPlayedAgent ? (
                <Crosshair className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-primary flex-shrink-0" />
              ) : (
                <Lock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-muted-fg flex-shrink-0" />
              )}
              <span className="truncate">{s.guessCareerHint3Title}</span>
            </div>
            {unlockedHints.mostPlayedAgent ? (
              <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
                <AssetImage
                  src={getAgentIconUrl(unlockedHints.mostPlayedAgent)}
                  alt={unlockedHints.mostPlayedAgent}
                  className="w-5 h-5 sm:w-7 sm:h-7 object-contain shrink-0"
                />
                <span className="font-display text-xs sm:text-sm font-bold text-white uppercase truncate">
                  {unlockedHints.mostPlayedAgent}
                </span>
              </div>
            ) : (
              <div className="font-mono text-[10px] sm:text-xs text-muted-fg leading-tight">{s.guessCareerHint3Locked}</div>
            )}
          </div>
        </div>
      </div>

      {/* Result Banner */}
      {finished && (
        <div
          role="status"
          className={`clip-card flex flex-wrap items-center justify-between gap-4 border p-4 text-sm text-white ${
            won ? "border-accent/60 bg-accent/10" : "border-primary/60 bg-primary/10"
          }`}
        >
          <div className="flex items-center gap-4">
            {answer && (
              <AssetImage
                src={answer.imageUrl ? getPlayerPhotoUrl(answer.imageUrl) : null}
                alt={answer.name}
                className="w-16 h-16 shrink-0 border border-border object-cover object-top"
              />
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                {won ? (
                  <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-primary shrink-0" />
                )}
                {!won && <span>{s.guessCareerLost}</span>}
              </div>
              {answer && (
                <div>
                  {won ? s.guessWonPrefix : s.guessAnswerWas} <strong>{answer.name}</strong>
                  {answer.detail ? ` (${answer.detail})` : ""}.
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {won && (
              <div className="clip-badge bg-accent px-3 py-1.5 font-display text-sm font-black text-background uppercase">
                {s.guessCareerPointsEarned.replace("{pts}", String(earnedPoints))}
              </div>
            )}
            {isFree && (
              <Button
                variant="primary"
                size="sm"
                onClick={onNewFreeMatch}
                disabled={isLoadingFree}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFree ? "animate-spin" : ""}`} />
                <span>{s.guessFreePlayAgain}</span>
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Search & Guess */}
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
              aria-label={s.guessPlayerSearch}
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
              placeholder={language === "pt" ? "Digite o nick do jogador..." : "Type player IGN..."}
              className="w-full border border-border bg-card py-2.5 sm:py-3 pl-9 sm:pl-10 pr-3 sm:pr-4 font-mono text-base sm:text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
            />
          </div>

          {query.trim() !== "" && (
            <div className="max-h-56 overflow-y-auto divide-y divide-border/60 border border-border bg-background/60">
              {filteredCandidates.length === 0 && (
                <div className="px-3.5 py-2.5 font-mono text-xs text-muted-fg">
                  {s.guessNoResults}
                </div>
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

      {/* Guess History */}
      {results.length === 0 ? (
        <p className="text-center font-body text-sm text-fg-dim">{s.guessCareerIntro}</p>
      ) : (
        <div className="space-y-2">
          <div className="font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
            {s.guessCareerGuesses}
          </div>
          <ol className="space-y-2">
            {[...results].reverse().map((r) => (
              <li
                key={r.guess.id}
                className={`flex items-center justify-between gap-3 border px-3.5 py-2.5 ${
                  r.correct
                    ? "border-accent/60 bg-accent/10"
                    : "border-primary/40 bg-primary/10"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {r.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-primary shrink-0" />
                  )}
                  <span className="font-display text-sm font-bold text-white uppercase">
                    {r.guess.name}
                  </span>
                  {r.guess.detail && (
                    <span className="font-mono text-xs text-muted-fg">{r.guess.detail}</span>
                  )}
                </div>
                {r.correct && (
                  <span className="font-mono text-xs font-bold text-accent">
                    +{r.pointsAwarded} PTS
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
        </>
      )}
    </div>
  );
}
