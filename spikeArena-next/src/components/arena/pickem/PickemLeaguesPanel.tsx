import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Crown, KeyRound, LogIn, LogOut, Plus, Trash2, Trophy, Users } from "lucide-react";
import {
  useCreatePickemLeague,
  useJoinPickemLeague,
  useLeavePickemLeague,
  usePickemMyLeague,
} from "@/api/hooks/useArena";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SpikeLoader from "@/components/ui/SpikeLoader";

interface PickemLeaguesPanelProps {
  isAuthenticated: boolean;
  selectedTournamentId: number | null;
  onRequireAuth: () => void;
}

export default function PickemLeaguesPanel({
  isAuthenticated,
  selectedTournamentId,
  onRequireAuth,
}: PickemLeaguesPanelProps) {
  const [scope, setScope] = useState<"global" | "tournament">("global");
  const [selectedLeagueId, setSelectedLeagueId] = useState<number | null>(null);
  const { data, isLoading } = usePickemMyLeague(
    isAuthenticated,
    scope === "tournament" ? selectedTournamentId : null,
    selectedLeagueId
  );
  const createMutation = useCreatePickemLeague();
  const joinMutation = useJoinPickemLeague();
  const leaveMutation = useLeavePickemLeague();

  const [leagueName, setLeagueName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  const myLeagues = useMemo(() => {
    if (data?.leagues?.length) return data.leagues;
    return data?.league ? [data.league] : [];
  }, [data]);

  const maxLeagues = data?.maxLeagues ?? 3;
  const hasOwnedLeague = myLeagues.some((l) => l.isOwner);
  const canCreate = data?.canCreate ?? (myLeagues.length < maxLeagues && !hasOwnedLeague);
  const canJoin = data?.canJoin ?? myLeagues.length < maxLeagues;
  const activeLeague = data?.league ?? myLeagues[0] ?? null;

  useEffect(() => {
    setConfirmLeave(false);
  }, [activeLeague?.id]);

  if (!isAuthenticated) {
    return (
      <Card padding="lg" className="border-primary/40 bg-card/70 text-center space-y-3">
        <Users className="w-8 h-8 text-primary mx-auto" />
        <h2 className="font-display text-lg font-black uppercase text-white">
          Ligas Privadas do Pick&apos;em
        </h2>
        <p className="font-mono text-xs text-fg-dim max-w-md mx-auto">
          Entre na sua conta para criar uma liga privada com código de convite ou entrar em até 3
          ligas com seus amigos.
        </p>
        <div>
          <Button variant="primary" size="sm" onClick={onRequireAuth}>
            <LogIn className="w-3.5 h-3.5" /> Entrar / Criar conta
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading && !data) {
    return <SpikeLoader label="Carregando suas ligas..." className="py-12" />;
  }

  const extractError = (err: unknown, fallback: string) =>
    (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || fallback;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (leagueName.trim().length < 2) {
      setStatusMsg({ type: "err", msg: "Digite um nome com pelo menos 2 caracteres." });
      return;
    }
    try {
      const res = await createMutation.mutateAsync(leagueName.trim());
      setLeagueName("");
      if (res.league?.id) setSelectedLeagueId(res.league.id);
      setStatusMsg({ type: "ok", msg: "Liga criada com sucesso!" });
    } catch (err) {
      setStatusMsg({ type: "err", msg: extractError(err, "Não foi possível criar a liga.") });
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (inviteCode.trim().length < 4) {
      setStatusMsg({ type: "err", msg: "Digite um código de convite válido." });
      return;
    }
    try {
      const res = await joinMutation.mutateAsync(inviteCode.trim().toUpperCase());
      setInviteCode("");
      if (res.league?.id) setSelectedLeagueId(res.league.id);
      setStatusMsg({ type: "ok", msg: "Você entrou na liga!" });
    } catch (err) {
      setStatusMsg({
        type: "err",
        msg: extractError(err, "Código inválido ou liga não encontrada."),
      });
    }
  };

  const handleLeave = async () => {
    if (!activeLeague) return;
    setStatusMsg(null);
    try {
      await leaveMutation.mutateAsync(activeLeague.id);
      setConfirmLeave(false);
      setSelectedLeagueId(null);
      setStatusMsg({
        type: "ok",
        msg: activeLeague.isOwner ? "Liga excluída com sucesso." : "Você saiu da liga.",
      });
    } catch (err) {
      setStatusMsg({ type: "err", msg: extractError(err, "Não foi possível sair da liga.") });
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-5">
      {/* Top: Criar Liga Privada & Entrar com Código (sempre visíveis) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card padding="md" className="bg-card/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              <h3 className="font-display text-base font-black uppercase text-white">
                Criar Liga Privada
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase text-muted-fg">
              {hasOwnedLeague ? "1/1 criada" : "0/1 criada"}
            </span>
          </div>
          <p className="font-mono text-xs text-muted-fg">
            Crie sua própria liga e compartilhe o código com seus amigos. Cada jogador pode
            participar de até {maxLeagues} ligas (máx. 1 criada).
          </p>
          <form onSubmit={handleCreate} className="space-y-2.5">
            <input
              type="text"
              maxLength={60}
              disabled={!canCreate || createMutation.isPending}
              value={leagueName}
              onChange={(e) => setLeagueName(e.target.value)}
              placeholder="Nome da liga (ex: Radiantes BR)"
              className="w-full bg-background border border-border px-3 py-2 font-mono text-base sm:text-xs text-white placeholder:text-muted-fg disabled:opacity-50 focus:outline-none focus:border-primary"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={!canCreate || createMutation.isPending}
              >
                <Plus className="w-3.5 h-3.5" />
                {createMutation.isPending ? "Criando..." : "Criar Liga"}
              </Button>
              {!canCreate && (
                <span className="font-mono text-[11px] text-warn">
                  {hasOwnedLeague
                    ? "Você já criou sua 1 liga própria."
                    : `Limite de ${maxLeagues} ligas atingido.`}
                </span>
              )}
            </div>
          </form>
        </Card>

        <Card padding="md" className="bg-card/70 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-accent" />
              <h3 className="font-display text-base font-black uppercase text-white">
                Entrar com Código
              </h3>
            </div>
            <span className="font-mono text-[10px] uppercase text-muted-fg">
              {myLeagues.length}/{maxLeagues} ligas
            </span>
          </div>
          <p className="font-mono text-xs text-muted-fg">
            Recebeu um código de convite de um amigo? Insira abaixo para entrar na liga dele (até{" "}
            {maxLeagues} ligas no total).
          </p>
          <form onSubmit={handleJoin} className="space-y-2.5">
            <input
              type="text"
              maxLength={12}
              disabled={!canJoin || joinMutation.isPending}
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              placeholder="Código (ex: VCT9X4K2)"
              className="w-full bg-background border border-border px-3 py-2 font-mono text-base sm:text-xs uppercase tracking-widest text-white placeholder:text-muted-fg disabled:opacity-50 focus:outline-none focus:border-accent"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={!canJoin || joinMutation.isPending}
              >
                <LogIn className="w-3.5 h-3.5" />
                {joinMutation.isPending ? "Entrando..." : "Entrar na Liga"}
              </Button>
              {!canJoin && (
                <span className="font-mono text-[11px] text-warn">
                  Limite de {maxLeagues} ligas atingido.
                </span>
              )}
            </div>
          </form>
        </Card>
      </div>

      {statusMsg && (
        <div
          role="status"
          className={`border px-3.5 py-2 font-mono text-xs font-bold ${
            statusMsg.type === "ok"
              ? "border-accent/40 bg-accent-dim text-accent"
              : "border-red-500/50 bg-red-950/40 text-red-200"
          }`}
        >
          {statusMsg.msg}
        </div>
      )}

      {/* Minhas Ligas (X/3) */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-black text-white uppercase tracking-wide flex items-center gap-2">
          <Users className="w-4 h-4 text-primary" />
          Minhas Ligas ({myLeagues.length}/{maxLeagues})
        </h3>

        {myLeagues.length === 0 ? (
          <Card padding="md" className="bg-card/60 text-center font-mono text-xs text-muted-fg">
            Você ainda não participa de nenhuma liga privada. Crie a sua acima ou entre com o
            código de um amigo.
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {myLeagues.map((lg) => {
                const isSelected = activeLeague?.id === lg.id;
                return (
                  <button
                    key={lg.id}
                    type="button"
                    onClick={() => setSelectedLeagueId(lg.id)}
                    className={`clip-card border p-3 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary/10"
                        : "border-border bg-card/70 hover:border-border-red"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`px-1.5 py-0.5 border font-mono text-[10px] font-bold uppercase ${
                          lg.isOwner
                            ? "border-amber-400/50 bg-amber-500/15 text-amber-300"
                            : "border-accent/40 bg-accent-dim text-accent"
                        }`}
                      >
                        {lg.isOwner ? "DONO" : "MEMBRO"}
                      </span>
                      <span className="font-mono text-[10px] text-muted-fg tabular-nums">
                        {lg.membersCount} membro(s)
                      </span>
                    </div>
                    <div className="font-display text-base font-black text-white uppercase truncate">
                      {lg.name}
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-muted-fg">
                      CÓDIGO: <strong className="text-fg">{lg.code}</strong>
                    </div>
                  </button>
                );
              })}
            </div>

            {activeLeague && (
              <div className="space-y-4">
                <Card
                  padding="md"
                  className="bg-card/70 border-primary/40 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Users className="w-4 h-4 text-primary shrink-0" />
                      <h2 className="font-display text-xl font-black uppercase text-white truncate">
                        {activeLeague.name}
                      </h2>
                      <span
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 border font-mono text-[10px] font-bold uppercase ${
                          activeLeague.isOwner
                            ? "bg-amber-500/15 border-amber-400/40 text-amber-300"
                            : "bg-accent-dim border-accent/40 text-accent"
                        }`}
                      >
                        {activeLeague.isOwner && <Crown className="w-3 h-3" />}
                        {activeLeague.isOwner ? "Dono" : "Membro"}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-muted-fg">
                      {activeLeague.membersCount} membro(s) · Criada por{" "}
                      <strong className="text-white">{activeLeague.ownerNickname}</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeLeague.code)}
                      className="inline-flex items-center gap-2 border border-border bg-background px-3 py-1.5 font-mono text-xs text-white hover:border-primary transition-colors cursor-pointer"
                      title="Copiar código de convite"
                    >
                      <span className="text-muted-fg uppercase text-[10px]">Código:</span>
                      <strong className="tracking-widest text-primary">{activeLeague.code}</strong>
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-accent" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-muted-fg" />
                      )}
                    </button>

                    {!confirmLeave ? (
                      <Button variant="secondary" size="sm" onClick={() => setConfirmLeave(true)}>
                        {activeLeague.isOwner ? (
                          <Trash2 className="w-3.5 h-3.5" />
                        ) : (
                          <LogOut className="w-3.5 h-3.5" />
                        )}
                        {activeLeague.isOwner ? "Excluir Liga" : "Sair da Liga"}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <Button
                          variant="primary"
                          size="sm"
                          disabled={leaveMutation.isPending}
                          onClick={handleLeave}
                        >
                          Confirmar
                        </Button>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setConfirmLeave(false)}
                        >
                          Cancelar
                        </Button>
                      </div>
                    )}
                  </div>
                </Card>

                <Card padding="none" className="overflow-hidden border border-border bg-card/70">
                  <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-400" />
                      <h3 className="font-display text-base font-black text-white uppercase">
                        Leaderboard • {activeLeague.name}
                      </h3>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant={scope === "global" ? "primary" : "secondary"}
                        size="sm"
                        onClick={() => setScope("global")}
                      >
                        Geral
                      </Button>
                      {selectedTournamentId !== null && (
                        <Button
                          variant={scope === "tournament" ? "primary" : "secondary"}
                          size="sm"
                          onClick={() => setScope("tournament")}
                        >
                          Este Torneio
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-border bg-card-alt/40 font-mono text-[10px] text-muted-fg uppercase tracking-wider">
                          <th className="py-2.5 px-2.5 sm:px-4 w-10 sm:w-14 text-center">#</th>
                          <th className="py-2.5 px-2.5 sm:px-4">Jogador</th>
                          <th className="py-2.5 px-2 sm:px-4 text-center">Palpites</th>
                          <th className="py-2.5 px-2 sm:px-4 text-center">Venc.</th>
                          <th className="py-2.5 px-2 sm:px-4 text-center">Exatos</th>
                          <th className="py-2.5 px-2.5 sm:px-4 text-right">Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                        {(data?.leaderboard ?? []).map((entry) => (
                          <tr
                            key={entry.userId}
                            className="even:bg-white/[0.015] hover:bg-white/[0.03]"
                          >
                            <td className="py-2.5 px-2.5 sm:px-4 text-center font-bold text-white">
                              {entry.rank}
                            </td>
                            <td className="py-2.5 px-2.5 sm:px-4 font-display text-sm font-extrabold text-white">
                              {entry.nickname}
                            </td>
                            <td className="py-2.5 px-2 sm:px-4 text-center text-fg-dim">
                              {entry.totalPicks}
                            </td>
                            <td className="py-2.5 px-2 sm:px-4 text-center text-accent font-bold">
                              {entry.winnerHits}
                            </td>
                            <td className="py-2.5 px-2 sm:px-4 text-center text-amber-300 font-bold">
                              {entry.exactScoreHits}
                            </td>
                            <td className="py-2.5 px-2.5 sm:px-4 text-right font-black text-primary text-sm">
                              {entry.totalPoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
