import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  CheckCircle2,
  RefreshCw,
  Search,
  WifiOff,
  X,
  XCircle,
} from "lucide-react";
import {
  useGuessDaily,
  useSubmitGuess,
  type GuessGameId,
  type ResilientGuessDaily,
} from "@/api/hooks/useGuess";
import { useLanguage } from "@/context/LanguageContext";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import SpikeLoader from "@/components/ui/SpikeLoader";
import { useArchiveDate, useRecordDailyOnFinish } from "@/api/hooks/useDailyResults";
import DailyArchive, { ArchiveNotice } from "@/components/arena/DailyArchive";
import type {
  GuessAttribute,
  GuessAttributeStatus,
  GuessCandidate,
  GuessResultResponse,
} from "@/types/arena";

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
  const s = t.arena.subpages;
  const archiveDate = useArchiveDate(props.embedded);
  const { data: challenge, isLoading, isError, refetch } = useGuessDaily(props.game, archiveDate);

  if (isLoading) {
    return <SpikeLoader label={s.loadingDaily} className="py-16" />;
  }

  if (isError || !challenge) {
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

  // Keyed by challenge so a new day (or going back online) starts a clean board.
  return (
    <GuessBoard
      key={`${props.game}:${challenge.challengeId}`}
      {...props}
      archiveDate={archiveDate}
      challenge={challenge}
      onReload={() => refetch()}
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
  onReload,
  archiveDate,
}: GuessGameProps & {
  challenge: ResilientGuessDaily;
  onReload: () => void;
  archiveDate: string | null;
}) {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const submitGuess = useSubmitGuess(game);

  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [results, setResults] = useState<GuessResultResponse[]>([]);

  const won = results.some((r) => r.correct);
  const finished = won || results.length >= challenge.maxTries;
  const dailyId = game === "player" ? "guess-player" : "guess-org";
  useRecordDailyOnFinish(dailyId, finished, {
    date: challenge.date,
    score: won ? results.length : null,
    won,
  });
  const answer = results.find((r) => r.revealedAnswer)?.revealedAnswer;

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
    if (finished || submitGuess.isPending) return;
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
      setResults((prev) => [...prev, res]);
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
    <div className="max-w-3xl mx-auto space-y-6 fade-in">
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

      {archiveDate && <ArchiveNotice game={dailyId} date={archiveDate} />}

      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          {!embedded && (
            <Link
              to="/"
              aria-label={s.backToArena}
              className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
          )}
          <div>
            <div className="font-mono text-xs text-accent tracking-[0.2em] uppercase">
              {s.dailyChallenge} • {challenge.date}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
              {copy.title}
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-3 font-mono text-xs text-muted-fg">
          <span>
            {s.triesLabel}:{" "}
            <span className="text-white font-bold">
              {results.length}/{challenge.maxTries}
            </span>
          </span>
          {!embedded && <DailyArchive game={dailyId} selected={archiveDate} />}
        </div>
      </div>

      {finished && (
        <div
          role="status"
          className={`clip-card flex items-center gap-4 border p-4 text-sm text-white ${
            won ? "border-accent/60 bg-accent/10" : "border-primary/60 bg-primary/10"
          }`}
        >
          {answer && (
            <AssetImage
              src={answer.imageUrl ? imageUrl(answer.imageUrl) : null}
              alt={answer.name}
              className={`w-16 h-16 shrink-0 border border-border ${imageClassName}`}
            />
          )}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {won ? (
                <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              ) : (
                <XCircle className="w-5 h-5 text-primary shrink-0" />
              )}
              {!won && <span>{copy.lost}</span>}
            </div>
            {answer && (
              <div>
                {won ? s.guessWonPrefix : s.guessAnswerWas} <strong>{answer.name}</strong>
                {answer.detail ? ` (${answer.detail})` : ""}.
              </div>
            )}
          </div>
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
              className="w-full border border-border bg-card py-3 pl-10 pr-4 font-mono text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
            />
          </div>

          {query.trim() !== "" && (
            <div className="max-h-56 overflow-y-auto divide-y divide-border/60 border border-border bg-background/60">
              {filteredCandidates.length === 0 && (
                <div className="px-3.5 py-2 font-mono text-xs text-muted-fg">{s.guessNoResults}</div>
              )}
              {filteredCandidates.map((cand, idx) => (
                <button
                  key={cand.id}
                  type="button"
                  disabled={submitGuess.isPending}
                  onClick={() => handlePick(cand)}
                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2 text-left transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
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
          <div className="flex flex-wrap gap-2" aria-hidden="true">
            {Array.from({ length: tileCount }, (_, i) => (
              <div key={i} className="h-[66px] min-w-[92px] animate-pulse border border-border bg-card" />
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
                <ul className="flex flex-wrap gap-2">
                  {guess.attributes.map((attribute) => {
                    const { tile, Icon } = STATUS_STYLES[attribute.status];
                    return (
                      <li
                        key={attribute.key}
                        className={`flex min-w-[92px] flex-col items-center gap-1 border px-2.5 py-2 text-center ${tile}`}
                      >
                        <span className="font-mono text-[10px] uppercase tracking-wider text-fg">
                          {s.guessAttributes[attribute.key]}
                        </span>
                        <span className="font-display text-base font-bold leading-none text-white">
                          {formatValue(attribute)}
                        </span>
                        <Icon className="w-4 h-4 text-white" strokeWidth={3} aria-hidden="true" />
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
    </div>
  );
}
