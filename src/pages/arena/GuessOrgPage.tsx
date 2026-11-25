import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, Building2, CheckCircle2, RefreshCw, Search, WifiOff, XCircle } from "lucide-react";
import { useGuessOrgDaily, useSubmitGuessOrg } from "@/api/hooks/useArena";
import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";
import type { GuessOrgCandidate, GuessOrgResultResponse } from "@/types/arena";

const MAX_TRIES = 5;

export default function GuessOrgPage() {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const { data: challenge, isLoading, isError, refetch } = useGuessOrgDaily();
  const submitGuess = useSubmitGuessOrg();

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<
    { candidate: GuessOrgCandidate; correct: boolean }[]
  >([]);
  const [revealed, setRevealed] = useState<
    GuessOrgResultResponse["revealedOrg"] | null
  >(null);
  const [finalAnswer, setFinalAnswer] = useState<
    GuessOrgResultResponse["revealedOrg"] | null
  >(null);

  const filteredCandidates = useMemo(() => {
    if (!challenge) return [];
    const triedIds = new Set(attempts.map((a) => a.candidate.id));
    const q = query.trim().toLowerCase();
    return challenge.candidates
      .filter((c) => !triedIds.has(c.id))
      .filter(
        (c) =>
          !q ||
          c.name.toLowerCase().includes(q) ||
          (c.tag && c.tag.toLowerCase().includes(q))
      )
      .slice(0, 15);
  }, [challenge, attempts, query]);

  const won = Boolean(revealed);
  const lost = !won && attempts.length >= MAX_TRIES;
  const finished = won || lost;

  const handlePick = async (candidate: GuessOrgCandidate) => {
    if (!challenge || finished || submitGuess.isPending) return;
    setSubmitError(null);
    try {
      const res = await submitGuess.mutateAsync({
        challengeId: challenge.challengeId,
        guessId: candidate.id,
      });
      setAttempts((prev) => [...prev, { candidate, correct: res.correct }]);
      setQuery("");
      setSelectedIdx(0);
      if (res.correct && res.revealedOrg) {
        setRevealed(res.revealedOrg);
      } else if (res.revealedOrg) {
        setFinalAnswer(res.revealedOrg);
      }
    } catch {
      setSubmitError(t.common.networkSubmitError);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-muted-fg">
        {s.loadingDaily}
      </div>
    );
  }

  if (isError || !challenge) {
    return (
      <div className="py-16 text-center space-y-4">
        <p className="font-mono text-xs uppercase text-primary">
          {s.guessOrgNoApi}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
          </Button>
          <Link
            to="/arena"
            className="clip-btn inline-flex items-center gap-2 bg-card border border-border px-4 py-2 font-display text-xs font-bold uppercase text-white no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> {s.backToArena}
          </Link>
        </div>
      </div>
    );
  }

  const h = challenge.hints;
  const answerOnLoss = finalAnswer || challenge.secretAnswer;

  return (
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
      {challenge.isFallback && (
        <div className="clip-badge flex flex-wrap items-center justify-between gap-2 border border-amber-500/50 bg-amber-950/30 px-3.5 py-2 font-mono text-xs text-amber-200">
          <span className="inline-flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            {t.common.offlineFallbackBanner}
          </span>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3 h-3" /> {t.common.reconnect}
          </Button>
        </div>
      )}
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            aria-label={s.backToArena}
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="font-mono text-xs text-muted-fg tracking-[0.2em] uppercase">
              {s.dailyChallenge} • {challenge.date}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
              {s.guessOrgTitle}
            </h1>
          </div>
        </div>
        <div className="text-right font-mono text-xs text-muted-fg">
          {s.triesLabel}:{" "}
          <span className="text-white font-bold">
            {attempts.length}/{MAX_TRIES}
          </span>
        </div>
      </div>

      <div className="grid sm:grid-cols-[180px_1fr] gap-5 clip-card border border-border bg-card/70 p-5">
        <div className="aspect-square border border-border bg-background/80 flex items-center justify-center p-4 overflow-hidden">
          {h.logoUrl ? (
            <img
              src={h.logoUrl}
              alt="Org Logo"
              className={`w-28 h-28 object-contain transition-all duration-500 ${
                won ? "blur-0" : "blur-md opacity-60"
              }`}
            />
          ) : (
            <Building2 className="w-12 h-12 text-muted-fg" />
          )}
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-xs text-muted-fg uppercase">{s.guessOrgRegion}</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {h.region ?? s.guessOrgIntl}
              </div>
            </div>
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-xs text-muted-fg uppercase">{s.guessOrgCountry}</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {h.country ?? "—"}
              </div>
            </div>
          </div>

          <div className="border border-border bg-background/50 p-3">
            <div className="font-mono text-xs text-muted-fg uppercase mb-1.5">
              {s.guessOrgRosterTitle}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {h.rosterHandles.length > 0 ? (
                h.rosterHandles.map((handle) => (
                  <span
                    key={handle}
                    className="clip-badge bg-white/5 border border-border px-2 py-0.5 font-mono text-xs text-white"
                  >
                    {handle}
                  </span>
                ))
              ) : (
                <span className="font-mono text-xs text-muted-fg">{s.guessOrgNoRoster}</span>
              )}
            </div>
          </div>

          {won && revealed && (
            <div className="flex items-center gap-2.5 border border-accent/60 bg-accent/10 px-3.5 py-2.5 text-sm text-white">
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              <span>
                {s.guessOrgWonPrefix} <strong>{revealed.name}</strong>
                {revealed.tag ? ` (${revealed.tag})` : ""}.
              </span>
            </div>
          )}

          {lost && (
            <div className="flex items-start gap-2.5 border border-primary/60 bg-primary/10 px-3.5 py-2.5 text-sm text-white">
              <XCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <div>{s.guessOrgLost}</div>
                {answerOnLoss && (
                  <div className="font-mono text-xs text-fg">
                    {s.guessOrgAnswerWas}{" "}
                    <strong className="text-white">{answerOnLoss.name}</strong>
                    {answerOnLoss.tag ? ` (${answerOnLoss.tag})` : ""}.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {!finished && (
        <div className="clip-card border border-border bg-card/70 p-5 space-y-3">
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
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSelectedIdx((prev) =>
                    filteredCandidates.length ? (prev + 1) % filteredCandidates.length : 0
                  );
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSelectedIdx((prev) =>
                    filteredCandidates.length
                      ? (prev - 1 + filteredCandidates.length) % filteredCandidates.length
                      : 0
                  );
                } else if (e.key === "Enter" && filteredCandidates.length > 0) {
                  e.preventDefault();
                  const target = filteredCandidates[selectedIdx] ?? filteredCandidates[0];
                  if (target) handlePick(target);
                }
              }}
              placeholder={s.guessOrgSearch}
              className="w-full border border-border bg-background py-2.5 pl-10 pr-4 font-mono text-xs text-white outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
            />
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-border/60 border border-border bg-background/60">
            {filteredCandidates.map((cand, idx) => (
              <button
                key={cand.id}
                type="button"
                disabled={submitGuess.isPending}
                onClick={() => handlePick(cand)}
                className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  idx === selectedIdx ? "bg-primary/15 text-white" : "hover:bg-white/[0.04]"
                }`}
              >
                <span className="font-display text-sm font-bold text-white uppercase">
                  {cand.name}
                </span>
                <span className="font-mono text-xs text-muted-fg">
                  {cand.tag ?? ""}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
