import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  History,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Save,
  Swords,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import {
  useCreateFantasyLeague,
  useDeleteFantasyLeague,
  useFantasyCurrentWeek,
  useFantasyLeaderboard,
  useFantasyPlayers,
  useJoinFantasyLeague,
  useLeaveFantasyLeague,
  useLockFantasyRoster,
  useMyFantasyHistory,
  useMyFantasyLeague,
  useMyFantasyRoster,
  useMyLeagueLeaderboard,
  useSaveFantasyRoster,
} from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getPlayerPhotoUrl } from "@/lib/assets";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SpikeLoader from "@/components/ui/SpikeLoader";
import RulesDisclosure from "@/components/arena/RulesDisclosure";
import type { FantasyPlayer, FantasySlotName } from "@/types/arena";

const SLOTS: FantasySlotName[] = ["Duelist", "Initiator", "Controller", "Sentinel", "Flex"];
const MAX_PER_ORG = 2;

type FantasyTab = "lineup" | "leaderboard" | "league" | "history";

function formatCountdownDdHhMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const dd = Math.floor(totalSec / 86400);
  const hh = Math.floor((totalSec % 86400) / 3600);
  const mm = Math.floor((totalSec % 3600) / 60);
  const ss = totalSec % 60;
  return [dd, hh, mm, ss].map((v) => String(v).padStart(2, "0")).join(":");
}

export default function FantasyPage() {
  const { t, language } = useLanguage();
  const { isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();
  const queryClient = useQueryClient();
  const s = t.arena.subpages;

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [search]);

  const { data: weekData } = useFantasyCurrentWeek();
  const { data: poolData, isLoading: poolLoading } = useFantasyPlayers(debouncedSearch);
  const { data: myRosterData } = useMyFantasyRoster(isAuthenticated);
  const saveMutation = useSaveFantasyRoster();
  const lockMutation = useLockFantasyRoster();

  const [tab, setTab] = useState<FantasyTab>("lineup");
  const [lbScope, setLbScope] = useState<"week" | "season">("week");
  const [leagueScope, setLeagueScope] = useState<"week" | "season">("week");
  const [leagueNameInput, setLeagueNameInput] = useState("");
  const [inviteCodeInput, setInviteCodeInput] = useState("");
  const [leagueMsg, setLeagueMsg] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const { data: leaderboardData } = useFantasyLeaderboard(lbScope);
  const { data: myLeagueData } = useMyFantasyLeague(isAuthenticated);
  const inLeague = Boolean(myLeagueData?.inLeague && myLeagueData.league);
  const { data: leagueLeaderboardData } = useMyLeagueLeaderboard(
    isAuthenticated && inLeague && tab === "league",
    leagueScope
  );
  const createLeagueMutation = useCreateFantasyLeague();
  const joinLeagueMutation = useJoinFantasyLeague();
  const leaveLeagueMutation = useLeaveFantasyLeague();
  const deleteLeagueMutation = useDeleteFantasyLeague();
  const { data: historyData } = useMyFantasyHistory(isAuthenticated && tab === "history");

  const [roster, setRoster] = useState<Partial<Record<FantasySlotName, FantasyPlayer>>>({});
  const [captainId, setCaptainId] = useState<number | null>(null);
  const [activeSlot, setActiveSlot] = useState<FantasySlotName>("Duelist");
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);

  useEffect(() => {
    if (!myRosterData?.hasRoster) return;
    const next: Partial<Record<FantasySlotName, FantasyPlayer>> = {};
    for (const item of myRosterData.slots) {
      next[item.slot] = item.player;
    }
    setRoster(next);
    setCaptainId(myRosterData.captainPlayerId ?? null);
  }, [myRosterData]);

  const week = myRosterData?.week ?? weekData;
  const isLocked = Boolean(myRosterData?.isLocked || week?.isLocked);

  const [countdownMs, setCountdownMs] = useState<number | null>(null);
  const rolledWeekRef = useRef<string | null>(null);

  useEffect(() => {
    if (!week?.locksAt) {
      setCountdownMs(null);
      return;
    }
    const targetMs = new Date(week.locksAt).getTime();
    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setCountdownMs(0);
        if (rolledWeekRef.current !== week.code) {
          rolledWeekRef.current = week.code;
          setRoster({});
          setCaptainId(null);
          void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy"] });
        }
      } else {
        setCountdownMs(diff);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [week?.code, week?.locksAt, queryClient]);
  const players = useMemo(() => poolData?.players ?? [], [poolData?.players]);

  const selectedIds = useMemo(
    () =>
      new Set(
        Object.values(roster)
          .filter((p): p is FantasyPlayer => Boolean(p))
          .map((p) => p.id)
      ),
    [roster]
  );

  const orgCounts = useMemo(() => {
    const counts = new Map<number, number>();
    for (const slot of SLOTS) {
      if (slot === activeSlot) continue;
      const p = roster[slot];
      if (p?.teamId) {
        counts.set(p.teamId, (counts.get(p.teamId) ?? 0) + 1);
      }
    }
    return counts;
  }, [roster, activeSlot]);

  const slotScoreBySlot = useMemo(() => {
    const map = new Map<FantasySlotName, NonNullable<typeof myRosterData>["slots"][number]>();
    for (const item of myRosterData?.slots ?? []) {
      map.set(item.slot, item);
    }
    return map;
  }, [myRosterData]);

  const availablePlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return players
      .filter((p) => !selectedIds.has(p.id))
      .filter(
        (p) =>
          p.ign.toLowerCase().includes(q) ||
          (p.teamTag && p.teamTag.toLowerCase().includes(q)) ||
          (p.teamName && p.teamName.toLowerCase().includes(q))
      )
      .slice(0, 60);
  }, [players, selectedIds, search]);

  const isComplete = SLOTS.every((slot) => Boolean(roster[slot]));

  const assignPlayer = (player: FantasyPlayer) => {
    if (isLocked) return;
    if (player.teamId && (orgCounts.get(player.teamId) ?? 0) >= MAX_PER_ORG) return;
    setRoster((prev) => {
      const next = { ...prev, [activeSlot]: player };
      if (!captainId || !Object.values(next).some((p) => p?.id === captainId)) {
        setCaptainId(player.id);
      }
      return next;
    });
    setFeedback(null);
  };

  const removePlayer = (slot: FantasySlotName) => {
    if (isLocked) return;
    setRoster((prev) => {
      const removed = prev[slot];
      const next = { ...prev };
      delete next[slot];
      if (removed && captainId === removed.id) {
        const firstRemaining = SLOTS.map((sl) => next[sl]).find(Boolean);
        setCaptainId(firstRemaining?.id ?? null);
      }
      return next;
    });
    setFeedback(null);
  };

  const handleSave = async () => {
    if (!isComplete || !captainId) return;
    setFeedback(null);
    try {
      await saveMutation.mutateAsync({
        duelistPlayerId: roster.Duelist!.id,
        initiatorPlayerId: roster.Initiator!.id,
        controllerPlayerId: roster.Controller!.id,
        sentinelPlayerId: roster.Sentinel!.id,
        flexPlayerId: roster.Flex!.id,
        captainPlayerId: captainId,
      });
      setFeedback({ type: "ok", msg: "Escalação salva para a semana!" });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Não foi possível salvar a escalação.";
      setFeedback({ type: "err", msg: detail });
    }
  };

  const handleLock = async () => {
    if (!isComplete || !captainId) return;
    setFeedback(null);
    try {
      await saveMutation.mutateAsync({
        duelistPlayerId: roster.Duelist!.id,
        initiatorPlayerId: roster.Initiator!.id,
        controllerPlayerId: roster.Controller!.id,
        sentinelPlayerId: roster.Sentinel!.id,
        flexPlayerId: roster.Flex!.id,
        captainPlayerId: captainId,
      });
      await lockMutation.mutateAsync();
      setFeedback({ type: "ok", msg: "Time travado! Boa sorte na rodada." });
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Não foi possível travar o time.";
      setFeedback({ type: "err", msg: detail });
    }
  };

  const getSlotLabel = (slot: string) => (t.roles as Record<string, string>)[slot] ?? slot;

  return (
    <div className="max-w-5xl mx-auto space-y-6 fade-in">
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
            <div className="font-mono text-xs text-warn tracking-[0.14em] uppercase flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              {week ? `${week.title} (${week.code})` : language === "pt" ? "FANTASY SEMANAL" : "WEEKLY FANTASY"}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase flex items-center gap-2">
              <Swords className="w-6 h-6 text-warn" />
              FANTASY LEAGUE
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          {week && (
            <span
              className={`clip-badge px-2.5 py-1 border font-bold uppercase ${
                isLocked
                  ? "border-primary/40 bg-primary/10 text-primary"
                  : "border-accent/40 bg-accent-dim text-accent"
              }`}
            >
              {isLocked
                ? language === "pt"
                  ? "MERCADO TRAVADO"
                  : "MARKET LOCKED"
                : language === "pt"
                  ? "MERCADO ABERTO"
                  : "MARKET OPEN"}
            </span>
          )}
          {myRosterData?.hasRoster && (
            <div className="text-right tabular-nums">
              {language === "pt" ? "PONTOS:" : "POINTS:"}{" "}
              <strong className="text-warn text-sm">
                {myRosterData.totalPoints.toFixed(1)} pts
              </strong>
            </div>
          )}
        </div>
      </div>

      <RulesDisclosure
        title={s.howToPlayTitle}
        rules={
          language === "pt"
            ? [
                "Escale 5 jogadores sem orçamento (Duelista, Iniciador, Controlador, Sentinela e Flex), com no máximo 2 jogadores do mesmo time. Se o jogador não atuar na função do slot (exceto Flex), ele não pontua.",
                "Escolha 1 Capitão (1.5x nos pontos positivos). A janela fecha toda segunda-feira às 00:00 BRT, valendo jogos daí pra frente (média se jogar mais de uma série).",
              ]
            : [
                "Draft 5 players with no budget cap (Duelist, Initiator, Controller, Sentinel and Flex), max 2 per org. If a player does not play their slot role (except Flex), they score 0 pts.",
                "Pick 1 Captain (1.5x positive points). Window locks every Monday at 00:00 BRT; only matches from then on count (averaged if multiple series).",
              ]
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-2">
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["lineup", language === "pt" ? "Minha Escalação" : "My Lineup", Swords],
              ["leaderboard", language === "pt" ? "Ranking Global" : "Global Leaderboard", Trophy],
              ["league", language === "pt" ? "Liga Privada" : "Private League", Users],
              ["history", language === "pt" ? "Histórico" : "History", History],
            ] as const
          ).map(([key, label, Icon]) => (
            <Button
              key={key}
              variant={tab === key ? "primary" : "secondary"}
              size="sm"
              onClick={() => setTab(key)}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Button>
          ))}
        </div>

        {countdownMs !== null && (
          <div className="inline-flex items-center gap-2 border border-primary/40 bg-primary/10 px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-primary tabular-nums ml-auto">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {language === "pt" ? "Fecha em" : "Locks in"}{" "}
              {formatCountdownDdHhMmSs(countdownMs)}
            </span>
          </div>
        )}
      </div>

      {tab === "lineup" && (
        <>
          {!authLoading && !isAuthenticated ? (
            <Card padding="lg" className="text-center space-y-4 bg-card/80">
              <LogIn className="w-8 h-8 text-warn mx-auto" />
              <div className="space-y-1">
                <h2 className="font-display text-xl font-black text-white uppercase">
                  {language === "pt"
                    ? "Entre na sua conta SpikeData para jogar"
                    : "Sign in to your SpikeData account to play"}
                </h2>
                <p className="font-mono text-xs text-muted-fg max-w-md mx-auto">
                  {language === "pt"
                    ? "Sua escalação semanal e sua pontuação no ranking ficam vinculadas ao seu perfil."
                    : "Your weekly lineup and leaderboard score are tied to your profile."}
                </p>
              </div>
              <Button variant="primary" onClick={() => openAuthModal("login")}>
                <LogIn className="w-4 h-4" /> {language === "pt" ? "Entrar / Criar Conta" : "Sign In / Sign Up"}
              </Button>
            </Card>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {SLOTS.map((slot) => {
                  const picked = roster[slot];
                  const slotScore = slotScoreBySlot.get(slot);
                  const isSelected = activeSlot === slot;
                  const isCap = Boolean(picked && captainId === picked.id);

                  return (
                    <div
                      key={slot}
                      className={`relative clip-card border transition-colors ${
                        isSelected
                          ? "border-warn bg-warn/10"
                          : "border-border bg-card/80 hover:border-border-red"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setActiveSlot(slot)}
                        className="w-full h-full p-3.5 flex flex-col gap-1.5 min-h-[140px] text-left cursor-pointer"
                      >
                        <span className="font-mono text-xs text-muted-fg uppercase pr-10">
                          {getSlotLabel(slot)}
                        </span>

                        {picked ? (
                          <>
                            <div className="flex items-center gap-2.5 min-w-0">
                              <img
                                src={getPlayerPhotoUrl(picked.photoUrl)}
                                alt={picked.ign}
                                loading="lazy"
                                className="w-9 h-9 object-cover object-top bg-background/80 border border-border shrink-0"
                              />
                              <div className="min-w-0">
                                <div className="font-display text-lg font-black text-white uppercase truncate flex items-center gap-1.5">
                                  {picked.ign}
                                  {isCap && <Crown className="w-4 h-4 text-warn shrink-0" />}
                                </div>
                                <div className="font-mono text-xs text-fg-dim truncate">
                                  {picked.teamTag || picked.teamName || "FA"}
                                </div>
                                <div className="font-mono text-[11px] text-muted-fg truncate">
                                  {picked.role}
                                </div>
                              </div>
                            </div>
                            <div className="mt-auto font-mono text-xs font-bold text-accent tabular-nums">
                              {slotScore
                                ? `${slotScore.effectivePoints.toFixed(1)} pts${isCap ? " (1.5x)" : ""}`
                                : `Rating ${picked.avgRating.toFixed(2)}`}
                            </div>
                          </>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center gap-1 text-fg-dim">
                            <Plus className="w-4 h-4" />
                            <span className="font-display text-xs uppercase">{s.fantasySetSlot}</span>
                          </div>
                        )}
                      </button>

                      {picked && !isLocked && (
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setCaptainId(picked.id)}
                            title="Definir como Capitão (1.5x)"
                            className={`p-1 cursor-pointer ${
                              isCap ? "text-warn" : "text-muted-fg hover:text-warn"
                            }`}
                          >
                            <Crown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePlayer(slot)}
                            title={`${s.fantasyRemoveTitle} ${picked.ign}`}
                            className="p-1 text-muted-fg hover:text-primary cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs text-muted-fg">
                  {feedback ? (
                    <span
                      className={`inline-flex items-center gap-1.5 font-bold ${
                        feedback.type === "ok" ? "text-accent" : "text-primary"
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {feedback.msg}
                    </span>
                  ) : isLocked ? (
                    <span>Escalação travada para esta semana.</span>
                  ) : (
                    <span>
                      {language === "pt"
                        ? "Selecione os 5 jogadores. O Capitão do seu time pontua 1.5x."
                        : "Select 5 players. Your team's Captain scores 1.5x."}
                    </span>
                  )}
                </div>

                {!isLocked && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={!isComplete || !captainId || saveMutation.isPending}
                      onClick={handleSave}
                    >
                      <Save className="w-3.5 h-3.5" />
                      Salvar Rascunho
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={!isComplete || !captainId || lockMutation.isPending}
                      onClick={handleLock}
                    >
                      <Lock className="w-3.5 h-3.5" />
                      Travar Time
                    </Button>
                  </div>
                )}
              </div>

              {!isLocked && (
                <Card padding="md" className="bg-card/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="font-mono text-xs text-muted-fg uppercase tracking-wider">
                      MERCADO ({getSlotLabel(activeSlot)})
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        aria-label={s.fantasyFilterPlaceholder}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder={s.fantasyFilterPlaceholder}
                        className="border border-border bg-background px-3 py-1.5 font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                      />
                    </div>
                  </div>

                  {debouncedSearch.length > 0 && poolLoading && (
                    <div className="py-8 flex justify-center">
                      <SpikeLoader size="sm" />
                    </div>
                  )}

                  {debouncedSearch.length > 0 && !poolLoading && availablePlayers.length === 0 && (
                    <div className="py-6 text-center font-mono text-xs text-muted-fg uppercase">
                      {language === "pt"
                        ? "Nenhum jogador encontrado."
                        : "No players found."}
                    </div>
                  )}

                  {debouncedSearch.length > 0 && availablePlayers.length > 0 && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
                    {availablePlayers.map((p) => {
                      const orgLimitHit = Boolean(
                        p.teamId && (orgCounts.get(p.teamId) ?? 0) >= MAX_PER_ORG
                      );
                      return (
                        <button
                          key={p.id}
                          type="button"
                          disabled={orgLimitHit}
                          onClick={() => assignPlayer(p)}
                          className={`flex items-center justify-between border px-3 py-2.5 text-left transition-colors ${
                            orgLimitHit
                              ? "border-border bg-background/30 opacity-45 cursor-not-allowed"
                              : "border-border bg-background/60 hover:border-warn cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={getPlayerPhotoUrl(p.photoUrl)}
                              alt={p.ign}
                              loading="lazy"
                              className="w-9 h-9 object-cover object-top bg-background/80 border border-border shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-display text-sm font-bold text-white uppercase truncate">
                                {p.ign}
                              </div>
                              <div className="font-mono text-xs text-muted-fg truncate">
                                {p.teamTag || p.teamName || "FA"} · {p.role} · {p.avgRating.toFixed(2)} RTG
                              </div>
                            </div>
                          </div>
                          <span className="font-mono text-[11px] text-fg-dim shrink-0 ml-2">
                            {orgLimitHit ? "Máx 2/org" : `${p.avgAcs} ACS`}
                          </span>
                        </button>
                      );
                    })}
                    </div>
                  )}
                </Card>
              )}
            </>
          )}
        </>
      )}

      {tab === "leaderboard" && (
        <Card padding="md" className="bg-card/80 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-black text-white uppercase">
              {lbScope === "week"
                ? `${language === "pt" ? "Ranking Global" : "Global Leaderboard"} • ${week?.code ?? (language === "pt" ? "Semana" : "Week")}`
                : language === "pt"
                  ? "Ranking Global da Temporada"
                  : "Season Global Leaderboard"}
            </h2>
            <div className="flex gap-2">
              <Button
                variant={lbScope === "week" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setLbScope("week")}
              >
                {language === "pt" ? "Semana" : "Week"}
              </Button>
              <Button
                variant={lbScope === "season" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setLbScope("season")}
              >
                {language === "pt" ? "Temporada" : "Season"}
              </Button>
            </div>
          </div>

          {!leaderboardData?.entries?.length ? (
            <div className="py-8 text-center font-mono text-xs text-muted-fg">
              {language === "pt" ? "Nenhuma escalação registrada ainda." : "No lineups submitted yet."}
            </div>
          ) : (
            <div className="divide-y divide-border font-mono text-xs">
              {leaderboardData.entries.map((entry) => (
                <div key={entry.userId} className="py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-6 text-warn font-bold">#{entry.rank}</span>
                    <span className="text-white font-bold">{entry.nickname}</span>
                    {entry.captainIgn && (
                      <span className="text-muted-fg">👑 {entry.captainIgn}</span>
                    )}
                  </div>
                  <span className="text-accent font-bold tabular-nums">
                    {entry.totalPoints.toFixed(1)} pts
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === "league" && (
        <>
          {!authLoading && !isAuthenticated ? (
            <Card padding="lg" className="text-center space-y-4 bg-card/80">
              <Users className="w-8 h-8 text-warn mx-auto" />
              <div className="space-y-1">
                <h2 className="font-display text-xl font-black text-white uppercase">
                  {language === "pt"
                    ? "Entre na sua conta SpikeData para usar Ligas Privadas"
                    : "Sign in to your SpikeData account for Private Leagues"}
                </h2>
                <p className="font-mono text-xs text-muted-fg max-w-md mx-auto">
                  {language === "pt"
                    ? "Crie uma liga com código de convite ou entre na liga dos seus amigos."
                    : "Create a league with an invite code or join your friends' league."}
                </p>
              </div>
              <Button variant="primary" onClick={() => openAuthModal("login")}>
                <LogIn className="w-4 h-4" /> {language === "pt" ? "Entrar / Criar Conta" : "Sign In / Sign Up"}
              </Button>
            </Card>
          ) : !inLeague ? (
            <div className="grid md:grid-cols-2 gap-4">
              <Card padding="md" className="bg-card/80 space-y-3">
                <h2 className="font-display text-lg font-black text-white uppercase">
                  Criar Liga Privada
                </h2>
                <p className="font-mono text-xs text-muted-fg">
                  Gere um código alfanumérico único para convidar seus amigos. Cada jogador pode participar de apenas 1 liga.
                </p>
                <input
                  type="text"
                  value={leagueNameInput}
                  onChange={(e) => setLeagueNameInput(e.target.value)}
                  placeholder="Nome da liga (ex: Squad Radiante)"
                  maxLength={60}
                  className="w-full border border-border bg-background px-3 py-2 font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <Button
                  variant="primary"
                  size="sm"
                  disabled={leagueNameInput.trim().length < 3 || createLeagueMutation.isPending}
                  onClick={async () => {
                    setLeagueMsg(null);
                    try {
                      await createLeagueMutation.mutateAsync(leagueNameInput.trim());
                      setLeagueNameInput("");
                      setLeagueMsg({ type: "ok", msg: "Liga criada com sucesso!" });
                    } catch (err: unknown) {
                      const detail =
                        (err as { response?: { data?: { detail?: string } } })?.response?.data
                          ?.detail || "Erro ao criar liga.";
                      setLeagueMsg({ type: "err", msg: detail });
                    }
                  }}
                >
                  <Plus className="w-3.5 h-3.5" /> Criar Liga
                </Button>
              </Card>

              <Card padding="md" className="bg-card/80 space-y-3">
                <h2 className="font-display text-lg font-black text-white uppercase">
                  Entrar com Código
                </h2>
                <p className="font-mono text-xs text-muted-fg">
                  Insira o código alfanumérico compartilhado pelo criador da liga.
                </p>
                <input
                  type="text"
                  value={inviteCodeInput}
                  onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                  placeholder="Código (ex: VCT9X2KP)"
                  maxLength={12}
                  className="w-full border border-border bg-background px-3 py-2 font-mono text-xs text-white uppercase placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={inviteCodeInput.trim().length < 4 || joinLeagueMutation.isPending}
                  onClick={async () => {
                    setLeagueMsg(null);
                    try {
                      await joinLeagueMutation.mutateAsync(inviteCodeInput.trim());
                      setInviteCodeInput("");
                      setLeagueMsg({ type: "ok", msg: "Você entrou na liga!" });
                    } catch (err: unknown) {
                      const detail =
                        (err as { response?: { data?: { detail?: string } } })?.response?.data
                          ?.detail || "Código inválido ou erro ao entrar.";
                      setLeagueMsg({ type: "err", msg: detail });
                    }
                  }}
                >
                  <LogIn className="w-3.5 h-3.5" /> Entrar na Liga
                </Button>
              </Card>

              {leagueMsg && (
                <div
                  className={`md:col-span-2 font-mono text-xs font-bold ${
                    leagueMsg.type === "ok" ? "text-accent" : "text-primary"
                  }`}
                >
                  {leagueMsg.msg}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <Card padding="md" className="bg-card/80 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="font-mono text-xs text-warn uppercase tracking-wider">
                    LIGA PRIVADA • {myLeagueData!.league!.membersCount} MEMBRO(S)
                  </div>
                  <h2 className="font-display text-2xl font-black text-white uppercase">
                    {myLeagueData!.league!.name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(myLeagueData!.league!.inviteCode);
                      setCopiedCode(true);
                      window.setTimeout(() => setCopiedCode(false), 1800);
                    }}
                    className="inline-flex items-center gap-2 border border-warn/40 bg-warn/10 px-3 py-1.5 font-mono text-xs font-bold text-warn cursor-pointer"
                    title="Copiar código da liga"
                  >
                    CÓDIGO: {myLeagueData!.league!.inviteCode}
                    {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={leaveLeagueMutation.isPending}
                    onClick={() => void leaveLeagueMutation.mutateAsync()}
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sair
                  </Button>

                  {myLeagueData!.league!.myRole === "owner" && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={deleteLeagueMutation.isPending}
                      onClick={() => void deleteLeagueMutation.mutateAsync()}
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Excluir Liga
                    </Button>
                  )}
                </div>
              </Card>

              <Card padding="md" className="bg-card/80 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-black text-white uppercase">
                    {leagueScope === "week"
                      ? `Leaderboard da Liga • ${week?.code ?? "Semana"}`
                      : "Leaderboard da Liga • Temporada"}
                  </h3>
                  <div className="flex gap-2">
                    <Button
                      variant={leagueScope === "week" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setLeagueScope("week")}
                    >
                      Semana
                    </Button>
                    <Button
                      variant={leagueScope === "season" ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => setLeagueScope("season")}
                    >
                      Temporada
                    </Button>
                  </div>
                </div>

                {!leagueLeaderboardData?.entries?.length ? (
                  <div className="py-6 text-center font-mono text-xs text-muted-fg">
                    Carregando ranking da liga...
                  </div>
                ) : (
                  <div className="divide-y divide-border font-mono text-xs">
                    {leagueLeaderboardData.entries.map((entry) => (
                      <div key={entry.userId} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="w-6 text-warn font-bold">#{entry.rank}</span>
                          <span className="text-white font-bold">{entry.nickname}</span>
                          {entry.userId === myLeagueData!.league!.ownerUserId && (
                            <span className="text-[10px] px-1.5 py-0.5 border border-warn/40 text-warn uppercase">
                              Dono
                            </span>
                          )}
                          {entry.captainIgn && (
                            <span className="text-muted-fg">👑 {entry.captainIgn}</span>
                          )}
                        </div>
                        <span className="text-accent font-bold tabular-nums">
                          {entry.totalPoints.toFixed(1)} pts
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </>
      )}

      {tab === "history" && (
        <Card padding="md" className="bg-card/80 space-y-3">
          {!isAuthenticated ? (
            <div className="py-8 text-center font-mono text-xs text-muted-fg">
              {language === "pt" ? "Entre na sua conta para ver seu histórico." : "Sign in to view your history."}
            </div>
          ) : !historyData?.entries?.length ? (
            <div className="py-8 text-center font-mono text-xs text-muted-fg">
              {language === "pt" ? "Você ainda não participou de nenhuma semana." : "You haven't participated in any week yet."}
            </div>
          ) : (
            <div className="divide-y divide-border font-mono text-xs">
              {historyData.entries.map((item) => (
                <div key={item.weekId} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-white font-bold">
                      {item.weekTitle} ({item.weekCode})
                    </div>
                    <div className="text-muted-fg">
                      {item.players.join(" · ")} {item.captainIgn ? `| 👑 ${item.captainIgn}` : ""}
                    </div>
                  </div>
                  <div className="text-accent font-bold tabular-nums">
                    {item.totalPoints.toFixed(1)} pts
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
