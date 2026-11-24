import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Building2, CheckCircle2, Search, XCircle } from "lucide-react";
import { useGuessOrgDaily, useSubmitGuessOrg } from "@/api/hooks/useArena";
import type { GuessOrgCandidate, GuessOrgResultResponse } from "@/types/arena";

const MAX_TRIES = 5;

export default function GuessOrgPage() {
  const { data: challenge, isLoading, isError } = useGuessOrgDaily();
  const submitGuess = useSubmitGuessOrg();

  const [query, setQuery] = useState("");
  const [attempts, setAttempts] = useState<
    { candidate: GuessOrgCandidate; correct: boolean }[]
  >([]);
  const [revealed, setRevealed] = useState<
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
    const res = await submitGuess.mutateAsync({
      challengeId: challenge.challengeId,
      guessId: candidate.id,
    });
    setAttempts((prev) => [...prev, { candidate, correct: res.correct }]);
    setQuery("");
    if (res.correct && res.revealedOrg) {
      setRevealed(res.revealedOrg);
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
          API indisponível ou sem organizações elegíveis no banco.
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
            <div className="font-mono text-[10px] text-muted-fg tracking-[0.2em] uppercase">
              DESAFIO DIÁRIO • {challenge.date}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase">
              ADVINHE A ORG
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
              <div className="font-mono text-[9px] text-muted-fg uppercase">REGIÃO</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {h.region ?? "Internacional"}
              </div>
            </div>
            <div className="border border-border bg-background/50 p-3">
              <div className="font-mono text-[9px] text-muted-fg uppercase">PAÍS</div>
              <div className="font-display text-base font-bold text-white uppercase mt-0.5">
                {h.country ?? "—"}
              </div>
            </div>
          </div>

          <div className="border border-border bg-background/50 p-3">
            <div className="font-mono text-[9px] text-muted-fg uppercase mb-1.5">
              JOGADORES QUE PASSARAM PELO ELENCO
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
                <span className="font-mono text-xs text-muted-fg">Sem elenco registrado</span>
              )}
            </div>
          </div>

          {won && revealed && (
            <div className="flex items-center gap-2.5 border border-accent/60 bg-accent/10 px-3.5 py-2.5 text-sm text-white">
              <CheckCircle2 className="w-5 h-5 text-accent shrink-0" />
              <span>
                Acertou! Era <strong>{revealed.name}</strong>
                {revealed.tag ? ` (${revealed.tag})` : ""}.
              </span>
            </div>
          )}

          {lost && (
            <div className="flex items-center gap-2.5 border border-primary/60 bg-primary/10 px-3.5 py-2.5 text-sm text-white">
              <XCircle className="w-5 h-5 text-primary shrink-0" />
              <span>Fim das tentativas! Volte amanhã para uma nova organização.</span>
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
              placeholder="Buscar organização por nome ou tag..."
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
                  {cand.name}
                </span>
                <span className="font-mono text-[10px] text-muted-fg">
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
