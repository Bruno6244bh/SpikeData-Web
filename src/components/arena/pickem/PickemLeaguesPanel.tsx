import { useState } from "react";
import { Check, Copy, Crown, KeyRound, LogIn, LogOut, Plus, Trash2, Trophy, Users } from "lucide-react";
import {
  useCreatePickemLeague,
  useJoinPickemLeague,
  useLeavePickemLeague,
  usePickemMyLeague,
} from "@/api/hooks/useArena";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";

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
  const { data, isLoading } = usePickemMyLeague(
    isAuthenticated,
    scope === "tournament" ? selectedTournamentId : null
  );
  const createMutation = useCreatePickemLeague();
  const joinMutation = useJoinPickemLeague();
  const leaveMutation = useLeavePickemLeague();

  const [leagueName, setLeagueName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isAuthenticated) {
    return (
      <Card padding="lg" className="border-primary/40 bg-card/70 text-center space-y-3">
        <Users className="w-8 h-8 text-primary mx-auto" />
        <h2 className="font-display text-lg font-black uppercase text-white">
          Ligas Privadas do Pick&apos;em
        </h2>
        <p className="font-mono text-xs text-fg-dim max-w-md mx-auto">
          Entre na sua conta para criar uma liga privada com código de convite ou entrar na liga
          dos seus amigos.
        </p>
        <div>
          <Button variant="primary" size="sm" onClick={onRequireAuth}>
            <LogIn className="w-3.5 h-3.5" /> Entrar / Criar conta
          </Button>
        </div>
      </Card>
    );
  }

  if (isLoading) {
    return (
      <div className="py-12 text-center font-mono text-xs uppercase text-muted-fg">
        Carregando sua liga...
      </div>
    );
  }

  const extractError = (err: unknown, fallback: string) =>
    (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || fallback;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (leagueName.trim().length < 2) {
      setErrorMsg("Digite um nome com pelo menos 2 caracteres.");
      return;
    }
    try {
      await createMutation.mutateAsync(leagueName.trim());
      setLeagueName("");
    } catch (err) {
      setErrorMsg(extractError(err, "Não foi possível criar a liga."));
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (inviteCode.trim().length < 4) {
      setErrorMsg("Digite um código de convite válido.");
      return;
    }
    try {
      await joinMutation.mutateAsync(inviteCode.trim().toUpperCase());
      setInviteCode("");
    } catch (err) {
      setErrorMsg(extractError(err, "Código inválido ou liga não encontrada."));
    }
  };

  const handleLeave = async () => {
    setErrorMsg(null);
    try {
      await leaveMutation.mutateAsync();
      setConfirmLeave(false);
    } catch (err) {
      setErrorMsg(extractError(err, "Não foi possível sair da liga."));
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

  if (!data?.hasLeague || !data.league) {
    return (
      <div className="space-y-4">
        {errorMsg && (
          <div className="border border-red-500/50 bg-red-950/40 px-3.5 py-2 font-mono text-xs text-red-200">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card padding="md" className="bg-card/70 space-y-3">
            <div className="flex items-center gap-2">
              <Plus className="w-4 h-4 text-primary" />
              <h3 className="font-display text-base font-black uppercase text-white">
                Criar Liga Privada
              </h3>
            </div>
            <p className="font-mono text-xs text-muted-fg">
              Crie sua própria liga e compartilhe o código alfanumérico gerado com seus amigos.
              Cada jogador pode participar de 1 liga por vez.
            </p>
            <form onSubmit={handleCreate} className="space-y-2.5">
              <input
                type="text"
                maxLength={60}
                value={leagueName}
                onChange={(e) => setLeagueName(e.target.value)}
                placeholder="Nome da liga (ex: Radiantes BR)"
                className="w-full bg-background border border-border px-3 py-2 font-mono text-xs text-white placeholder:text-muted-fg focus:outline-none focus:border-primary"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={createMutation.isPending}
              >
                <Plus className="w-3.5 h-3.5" />
                {createMutation.isPending ? "Criando..." : "Criar Liga"}
              </Button>
            </form>
          </Card>

          <Card padding="md" className="bg-card/70 space-y-3">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-accent" />
              <h3 className="font-display text-base font-black uppercase text-white">
                Entrar com Código
              </h3>
            </div>
            <p className="font-mono text-xs text-muted-fg">
              Recebeu um código de convite de um amigo? Insira abaixo para entrar na liga dele.
            </p>
            <form onSubmit={handleJoin} className="space-y-2.5">
              <input
                type="text"
                maxLength={12}
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                placeholder="Código (ex: VCT9X4K2)"
                className="w-full bg-background border border-border px-3 py-2 font-mono text-xs uppercase tracking-widest text-white placeholder:text-muted-fg focus:outline-none focus:border-accent"
              />
              <Button
                type="submit"
                variant="secondary"
                size="sm"
                disabled={joinMutation.isPending}
              >
                <LogIn className="w-3.5 h-3.5" />
                {joinMutation.isPending ? "Entrando..." : "Entrar na Liga"}
              </Button>
            </form>
          </Card>
        </div>
      </div>
    );
  }

  const league = data.league;

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="border border-red-500/50 bg-red-950/40 px-3.5 py-2 font-mono text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      <Card padding="md" className="bg-card/70 border-primary/40 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            <h2 className="font-display text-xl font-black uppercase text-white">
              {league.name}
            </h2>
            {league.isOwner && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-[10px] font-bold uppercase">
                <Crown className="w-3 h-3" /> Dono
              </span>
            )}
          </div>
          <div className="font-mono text-xs text-muted-fg">
            {league.membersCount} membro(s) · Criada por{" "}
            <strong className="text-white">{league.ownerNickname}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleCopyCode(league.code)}
            className="inline-flex items-center gap-2 border border-border bg-background px-3 py-1.5 font-mono text-xs text-white hover:border-primary transition-colors cursor-pointer"
            title="Copiar código de convite"
          >
            <span className="text-muted-fg uppercase text-[10px]">Código:</span>
            <strong className="tracking-widest text-primary">{league.code}</strong>
            {copied ? (
              <Check className="w-3.5 h-3.5 text-accent" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-muted-fg" />
            )}
          </button>

          {!confirmLeave ? (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmLeave(true)}
            >
              {league.isOwner ? <Trash2 className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
              {league.isOwner ? "Excluir Liga" : "Sair da Liga"}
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
              Leaderboard da Liga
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
                <th className="py-2.5 px-4 w-14 text-center">#</th>
                <th className="py-2.5 px-4">Jogador</th>
                <th className="py-2.5 px-4 text-center">Palpites</th>
                <th className="py-2.5 px-4 text-center">Vencedores</th>
                <th className="py-2.5 px-4 text-center">Placares Exatos</th>
                <th className="py-2.5 px-4 text-right">Pontos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
              {data.leaderboard.map((entry) => (
                <tr key={entry.userId} className="even:bg-white/[0.015] hover:bg-white/[0.03]">
                  <td className="py-2.5 px-4 text-center font-bold text-white">{entry.rank}</td>
                  <td className="py-2.5 px-4 font-display text-sm font-extrabold text-white">
                    {entry.nickname}
                  </td>
                  <td className="py-2.5 px-4 text-center text-fg-dim">{entry.totalPicks}</td>
                  <td className="py-2.5 px-4 text-center text-accent font-bold">
                    {entry.winnerHits}
                  </td>
                  <td className="py-2.5 px-4 text-center text-amber-300 font-bold">
                    {entry.exactScoreHits}
                  </td>
                  <td className="py-2.5 px-4 text-right font-black text-primary text-sm">
                    {entry.totalPoints}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
