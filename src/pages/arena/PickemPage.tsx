import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ListChecks, Lock } from "lucide-react";
import { usePickemMatches } from "@/api/hooks/useArena";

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
  const { data, isLoading, isError } = usePickemMatches();
  const [picks, setPicks] = useState<Record<number, number>>(() => loadPicks());

  const matches = data?.matches ?? [];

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
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="font-mono text-[10px] text-primary tracking-[0.2em] uppercase">
              COMPETITIVO • PALPITES VCT
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase flex items-center gap-2">
              <ListChecks className="w-6 h-6 text-primary" />
              PICK&apos;EM
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-5 font-mono text-xs">
          <div>
            PALPITES: <strong className="text-white">{stats.totalPicked}</strong>
          </div>
          <div>
            ACERTOS: <strong className="text-accent">{stats.correct}</strong>
          </div>
        </div>
      </div>

      {isLoading && (
        <div className="py-16 text-center font-mono text-xs uppercase text-muted-fg">
          Carregando partidas da API...
        </div>
      )}

      {isError && (
        <div className="py-12 text-center font-mono text-xs uppercase text-primary">
          Não foi possível carregar as partidas da API.
        </div>
      )}

      <div className="space-y-3">
        {matches.map((m) => {
          const pickedId = picks[m.id];
          const locked = m.status === "completed";
          return (
            <div
              key={m.id}
              className="clip-card border border-border bg-card/70 p-4 space-y-3"
            >
              <div className="flex items-center justify-between text-[10px] font-mono uppercase text-muted-fg">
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
                    <>
                      {idx === 1 && (
                        <span className="font-display text-xs font-bold text-muted-fg">
                          {locked ? `${m.scoreTeamA} : ${m.scoreTeamB}` : "VS"}
                        </span>
                      )}
                      <button
                        key={team.id}
                        type="button"
                        disabled={locked}
                        onClick={() => handlePick(m.id, team.id, m.status)}
                        className={`flex items-center justify-between gap-2 border px-3.5 py-3 text-left transition-colors ${
                          isPicked
                            ? "border-primary bg-primary/15 text-white"
                            : "border-border bg-background/50 text-fg-dim hover:border-border-red"
                        } ${locked ? "cursor-default" : "cursor-pointer"}`}
                      >
                        <div className="min-w-0">
                          <div className="font-display text-base font-extrabold uppercase truncate">
                            {team.tag || team.name}
                          </div>
                          <div className="font-mono text-[10px] text-muted-fg truncate">
                            {team.name}
                          </div>
                        </div>
                        {isWinner && (
                          <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                        )}
                      </button>
                    </>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
