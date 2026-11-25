import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ListChecks, Lock, RefreshCw, WifiOff } from "lucide-react";
import { usePickemMatches } from "@/api/hooks/useArena";
import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import RulesDisclosure from "@/components/arena/RulesDisclosure";

const STORAGE_KEY = "spikedata_pickem_picks_v1";

function loadPicks(): Record<number, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function PickemPage() {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const { data, isLoading, isError, refetch } = usePickemMatches();
  const [picks, setPicks] = useState<Record<number, number>>(() => loadPicks());
  const [savedToast, setSavedToast] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const matches = useMemo(() => data?.matches ?? [], [data?.matches]);

  const stats = useMemo(() => {
    let correct = 0;
    let totalPicked = 0;
    for (const m of matches) {
      const pickedTeamId = picks[m.id];
      if (!pickedTeamId) continue;
      totalPicked++;
      if (m.status === "completed" && m.winnerTeamId === pickedTeamId) {
        correct++;
      }
    }
    return { correct, totalPicked };
  }, [matches, picks]);

  const handlePick = (matchId: number, teamId: number, status: string) => {
    if (status === "completed") return;
    setPicks((prev) => {
      const next = { ...prev, [matchId]: teamId };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        setSavedToast(true);
        if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = window.setTimeout(() => setSavedToast(false), 2200);
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 fade-in">
      {data?.isFallback && (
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

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            aria-label={s.backToArena}
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase flex items-center gap-2">
              <ListChecks className="w-6 h-6 text-primary" />
              PICK&apos;EM
            </h1>
            <div className="mt-0.5 font-mono text-xs text-muted-fg tracking-[0.14em] uppercase">
              {s.pickemEyebrow}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 font-mono text-xs">
          {savedToast && (
            <span
              role="status"
              className="clip-badge inline-flex items-center gap-1 bg-accent-dim border border-accent/40 px-2.5 py-1 text-accent font-bold fade-in"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.common.savedLocally}
            </span>
          )}
          <div>
            {s.pickemPicks}: <strong className="text-white">{stats.totalPicked}</strong>
          </div>
          <div>
            {s.pickemHits}: <strong className="text-accent">{stats.correct}</strong>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="py-16 text-center font-mono text-xs uppercase text-muted-fg">
          {s.loadingMatches}
        </div>
      )}

      <RulesDisclosure
        title={s.howToPlayTitle}
        rules={[s.pickemRule1, s.pickemRule2]}
      />

      {isError && (
        <div className="py-12 text-center space-y-3" role="alert">
          <p className="font-mono text-xs uppercase text-primary">{s.noMatchesError}</p>
          <Button variant="primary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
          </Button>
        </div>
      )}

      <div className="space-y-3">
        {matches.map((m) => {
          const pickedId = picks[m.id];
          const locked = m.status === "completed";
          return (
            <Card key={m.id} padding="md" className="bg-card/70 space-y-3">
              <div className="flex items-center justify-between text-xs font-mono uppercase text-muted-fg">
                <span>
                  {m.tournamentName ?? "VCT"} {m.stageName ? `· ${m.stageName}` : ""} · BO{m.bestOf}
                </span>
                <span className="inline-flex items-center gap-1">
                  {locked && <Lock className="w-3 h-3" />}
                  {m.status}
                </span>
              </div>

              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                {[m.teamA, m.teamB].map((team, idx) => {
                  if (!team) return <div key={idx} />;
                  const isPicked = pickedId === team.id;
                  const isWinner = locked && m.winnerTeamId === team.id;
                  return (
                    <Fragment key={team.id}>
                      {idx === 1 && (
                        <span className="font-display text-xs font-bold text-muted-fg">
                          {locked ? `${m.scoreTeamA} : ${m.scoreTeamB}` : "VS"}
                        </span>
                      )}
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => handlePick(m.id, team.id, m.status)}
                        className={`flex items-center justify-between gap-2 border px-3.5 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isPicked
                            ? "border-primary bg-primary/15 text-white"
                            : "border-border bg-background/50 text-fg-dim hover:border-border-red"
                        } ${locked ? "cursor-default" : "cursor-pointer"}`}
                      >
                        <div className="min-w-0">
                          <div className="font-display text-base font-extrabold uppercase truncate">
                            {team.tag || team.name}
                          </div>
                          <div className="font-mono text-xs text-muted-fg truncate">
                            {team.name}
                          </div>
                        </div>
                        {isWinner && (
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                        )}
                      </button>
                    </Fragment>
                  );
                })}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
