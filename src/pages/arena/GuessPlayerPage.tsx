import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Crosshair, Search, XCircle } from "lucide-react";
import { useGuessPlayerDaily, useSubmitGuessPlayer } from "@/api/hooks/useArena";
import type { GuessPlayerCandidate, GuessPlayerResultResponse } from "@/types/arena";

const MAX_TRIES = 6;

export default function GuessPlayerPage() {
  const { data: challenge, isLoading, isError } = useGuessPlayerDaily();
  const submitGuess = useSubmitGuessPlayer();

  const [query, setQuery] = useState("");
  const [attempts, setAttempts] = useState<
    { candidate: GuessPlayerCandidate; correct: boolean }[]
  >([]);
  const [revealed, setRevealed] = useState<
    GuessPlayerResultResponse["revealedPlayer"] | null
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
          c.ign.toLowerCase().includes(q) ||
          (c.realName && c.realName.toLowerCase().includes(q))
      )
      .slice(0, 15);
  }, [challenge, attempts, query]);

  const won = Boolean(revealed);
  const lost = !won && attempts.length >= MAX_TRIES;
  const finished = won || lost;

  const handlePick = async (candidate: GuessPlayerCandidate) => {
    if (!challenge || finished || submitGuess.isPending) return;
    const res = await submitGuess.mutateAsync({
      challengeId: challenge.challengeId,
      guessId: candidate.id,
    });
    setAttempts((prev) => [...prev, { candidate, correct: res.correct }]);
    setQuery("");
    if (res.correct && res.revealedPlayer) {
      setRevealed(res.revealedPlayer);
    }
  };

  if (isLoading) {
    return (
      <div className="py-16 text-center font-mono text-xs uppercase tracking-widest text-muted-fg">
        Carregando desafio diário...
      </div>
    );
  }

  if (isError || !challenge) {
    return (
      <div className="py-16 text-center space-y-3">
        <p className="font-mono text-xs uppercase text-primary">
          API indisponível ou sem jogadores elegíveis no banco.
        </p>
        <Link
          to="/arena"
          className="clip-btn inline-flex items-center gap-2 bg-card border border-border px-4 py-2 font-display text-xs font-bold uppercase text-white no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Voltar para Arena
        </Link>
      </div>
    );
  }

  const h = challenge.hints;
  const unlockedHints = Math.min(4, 1 + attempts.length);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="font-mono text-[10px] text-accent tracking-[0.2em] uppercase">
              DESAFIO DIÁRIO • {challenge.date}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
              ADVINHE O JOGADOR
            </h1>
          </div>
        </div>
        <div className="text-right font-mono text-xs text-muted-fg">
          TENTATIVAS:{" "}
          <span className="text-white font-bold">
            {attempts.length}/{MAX_TRIES}
          </span>
        </div>
      </div>

      <div className="grid sm:grid-cols-[220px_1fr] gap-5 clip-card border border-border bg-card/70 p-5">
        <div className="relative aspect-[4/3] sm:aspect-square border border-border-red bg-background/80 overflow-hidden flex items-center justify-center">
          {h.photoUrl ? (
            <img
              src={h.photoUrl}
              alt="Mystery Pro"
              className={`w-full h-full object-cover object-top transition-all duration-500 ${
                won ? "blur-0" : "blur-md opacity-70 scale-105"
              }`}
            />
          ) : (
            <Crosshair className="w-12 h-12 text-primary/60" />
          )}
          {!won && (
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
          )}
        </div>

        <div className="space-y-3">
          <div className="font-mono text-[10px] text-muted-fg uppercase tracking-[0.16em]">
            DICAS DESBLOQUEADAS ({unlockedHints}/4)
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-[9px] text-muted-fg uppercase">FUNÇÃO</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {h.role}
              </div>
            </div>
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-[9px] text-muted-fg uppercase">PAÍS</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {unlockedHints >= 2 ? h.country ?? "—" : "???"}
              </div>
            </div>
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-[9px] text-muted-fg uppercase">TIME ATUAL</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {unlockedHints >= 3 ? h.teamTag || h.teamName || "Free Agent" : "???"}
              </div>
            </div>
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-[9px] text-muted-fg uppercase">AGENTE / ACS</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {unlockedHints >= 4
                  ? `${h.signatureAgent ?? "—"} · ${h.acs ?? "—"} ACS`
                  : "???"}
              </div>
            </div>
          </div>

          {won && revealed && (
            <div className="flex items-center gap-2.5 border border-accent/60 bg-accent/10 px-3.5 py-2.5 text-sm text-white">
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              <span>
                Acertou! Era <strong>{revealed.ign}</strong>
                {revealed.realName ? ` (${revealed.realName})` : ""}.
              </span>
            </div>
          )}

          {lost && (
            <div className="flex items-center gap-2.5 border border-primary/60 bg-primary/10 px-3.5 py-2.5 text-sm text-white">
              <XCircle className="w-5 h-5 text-primary shrink-0" />
              <span>Fim das tentativas! Volte amanhã para um novo jogador.</span>
            </div>
          )}
        </div>
      </div>

      {!finished && (
        <div className="clip-card border border-border bg-card/70 p-5 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-fg absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar pro player por nick ou nome..."
              className="w-full border border-border bg-background py-2.5 pl-10 pr-4 font-mono text-xs text-white outline-none focus:border-primary"
            />
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-border/60 border border-border bg-background/60">
            {filteredCandidates.map((cand) => (
              <button
                key={cand.id}
                type="button"
                onClick={() => handlePick(cand)}
                className="w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-white/[0.04] cursor-pointer"
              >
                <span className="font-display text-sm font-bold text-white uppercase">
                  {cand.ign}
                </span>
                <span className="font-mono text-[10px] text-muted-fg">
                  {cand.realName ?? ""}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {attempts.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-mono text-[10px] text-muted-fg uppercase tracking-wider">
            PALPITES ANTERIORES
          </div>
          <div className="flex flex-wrap gap-2">
            {attempts.map((a) => (
              <span
                key={a.candidate.id}
                className={`clip-badge inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-xs ${
                  a.correct
                    ? "bg-accent/20 border border-accent text-white"
                    : "bg-primary/15 border border-primary/50 text-fg-dim"
                }`}
              >
                {a.correct ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                ) : (
                  <XCircle className="w-3.5 h-3.5 text-primary" />
                )}
                {a.candidate.ign}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
