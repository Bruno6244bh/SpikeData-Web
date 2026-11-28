import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  GitBranch,
  Layers,
  ListChecks,
  LogIn,
  RefreshCw,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import {
  usePickemLeaderboard,
  usePickemMyPicks,
  usePickemTournamentDetail,
  usePickemTournaments,
  useSavePickemPick,
} from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import RulesDisclosure from "@/components/arena/RulesDisclosure";
import PickemBracketView from "@/components/arena/pickem/PickemBracketView";
import PickemGroupStageView from "@/components/arena/pickem/PickemGroupStageView";
import PickemLeaguesPanel from "@/components/arena/pickem/PickemLeaguesPanel";
import PickemScoreButtons from "@/components/arena/pickem/PickemScoreButtons";
import type { PickemUserPick } from "@/types/arena";

type PickemTab = "play" | "leaderboard" | "leagues";

export default function PickemPage() {
  const { t, language } = useLanguage();
  const s = t.arena.subpages;
  const { isAuthenticated, isLoading: authLoading, openAuthModal } = useAuth();

  const {
    data: tournamentsData,
    isLoading: tournamentsLoading,
    isError: tournamentsError,
    refetch: refetchTournaments,
  } = usePickemTournaments();

  const tournaments = useMemo(
    () => tournamentsData?.tournaments ?? [],
    [tournamentsData?.tournaments]
  );

  const [selectedTournamentId, setSelectedTournamentId] = useState<number | null>(null);
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);
  const [tab, setTab] = useState<PickemTab>("play");
  const [lbScope, setLbScope] = useState<"global" | "tournament">("global");
  const [savingMatchId, setSavingMatchId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (tournaments.length === 0) return;
    if (selectedTournamentId === null || !tournaments.some((item) => item.id === selectedTournamentId)) {
      setSelectedTournamentId(tournaments[0].id);
    }
  }, [tournaments, selectedTournamentId]);

  const {
    data: detail,
    isLoading: detailLoading,
    isError: detailError,
    refetch: refetchDetail,
  } = usePickemTournamentDetail(selectedTournamentId);

  const { data: myPicksData } = usePickemMyPicks(selectedTournamentId, isAuthenticated);
  const savePickMutation = useSavePickemPick(selectedTournamentId);

  const { data: leaderboardData, isLoading: leaderboardLoading } = usePickemLeaderboard(
    lbScope === "tournament" ? selectedTournamentId : null
  );

  useEffect(() => {
    if (!detail?.stages?.length) {
      setSelectedStageId(null);
      return;
    }
    const active = detail.stages.find((st) => st.isActivePhase) ?? detail.stages[0];
    setSelectedStageId(active.id);
  }, [detail?.id, detail?.stages]);

  const picksByMatchId = useMemo(() => {
    const map = new Map<number, PickemUserPick>();
    for (const p of myPicksData?.picks ?? []) {
      map.set(p.matchId, p);
    }
    return map;
  }, [myPicksData?.picks]);

  const selectedStage = useMemo(() => {
    if (!detail?.stages?.length) return null;
    return detail.stages.find((st) => st.id === selectedStageId) ?? detail.stages[0];
  }, [detail?.stages, selectedStageId]);

  const stageMatches = useMemo(() => {
    if (!detail?.matches || !selectedStage) return [];
    return detail.matches.filter((m) => m.stageId === selectedStage.id);
  }, [detail?.matches, selectedStage]);

  const stageGroups = useMemo(() => {
    if (!detail?.groups || !selectedStage) return [];
    const direct = detail.groups.filter((g) => g.stageId === selectedStage.id);
    if (direct.length > 0) return direct;
    // Consolidated groups may attach via groupId on stageMatches
    const groupIdsInStage = new Set(
      stageMatches.map((m) => m.groupId).filter((id): id is number => id != null)
    );
    return detail.groups.filter((g) => groupIdsInStage.has(g.id));
  }, [detail?.groups, selectedStage, stageMatches]);

  const ungroupedStageMatches = useMemo(() => {
    if (!selectedStage || selectedStage.isPlayoffs) return [];
    return stageMatches.filter((m) => m.groupId == null);
  }, [selectedStage, stageMatches]);

  const showFeedback = (type: "ok" | "err", msg: string) => {
    setFeedback({ type, msg });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setFeedback(null), 2600);
  };

  const handleSelectScore = async (matchId: number, scoreA: number, scoreB: number) => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setSavingMatchId(matchId);
    try {
      await savePickMutation.mutateAsync({
        matchId,
        payload: { predictedScoreA: scoreA, predictedScoreB: scoreB },
      });
      showFeedback("ok", `Palpite ${scoreA}-${scoreB} salvo na sua conta!`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Não foi possível salvar este palpite.";
      showFeedback("err", msg);
    } finally {
      setSavingMatchId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 fade-in">
      {/* Header */}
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

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs">
          {feedback && (
            <span
              role="status"
              className={`clip-badge inline-flex items-center gap-1.5 border px-2.5 py-1 font-bold fade-in ${
                feedback.type === "ok"
                  ? "bg-accent-dim border-accent/40 text-accent"
                  : "bg-red-950/60 border-red-500/50 text-red-300"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {feedback.msg}
            </span>
          )}
          <div>
            {s.pickemPicks}: <strong className="text-white">{myPicksData?.totalPicks ?? 0}</strong>
          </div>
          <div>
            {s.pickemHits}: <strong className="text-accent">{myPicksData?.winnerHits ?? 0}</strong>
          </div>
          <div>
            {s.pickemExactHits}:{" "}
            <strong className="text-amber-300">{myPicksData?.exactScoreHits ?? 0}</strong>
          </div>
          <div>
            {s.pickemPoints}:{" "}
            <strong className="text-primary text-sm">{myPicksData?.totalPoints ?? 0}</strong>
          </div>
        </div>
      </div>

      {/* Auth Gate Banner */}
      {!authLoading && !isAuthenticated && (
        <Card
          padding="md"
          className="border-primary/40 bg-primary/10 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="space-y-0.5">
            <div className="font-display text-sm font-black uppercase text-white">
              {language === "pt"
                ? "Entre na sua conta para jogar o Pick'em"
                : "Sign in to play Pick'em"}
            </div>
            <p className="font-mono text-xs text-fg-dim">
              {language === "pt"
                ? "Você precisa estar logado para registrar placares da próxima fase e pontuar no ranking."
                : "You must be signed in to submit match predictions and earn leaderboard points."}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => openAuthModal("login")}>
            <LogIn className="w-3.5 h-3.5" /> {language === "pt" ? "Entrar / Criar conta" : "Sign In / Sign Up"}
          </Button>
        </Card>
      )}

      <RulesDisclosure title={s.howToPlayTitle} rules={[s.pickemRule1, s.pickemRule2]} />

      {/* Tournament Selector */}
      {tournamentsLoading && (
        <div className="py-12 text-center font-mono text-xs uppercase text-muted-fg">
          {language === "pt" ? "Carregando campeonatos..." : "Loading tournaments..."}
        </div>
      )}

      {tournamentsError && (
        <div className="py-10 text-center space-y-3" role="alert">
          <p className="font-mono text-xs uppercase text-primary">{s.noMatchesError}</p>
          <Button variant="primary" size="sm" onClick={() => refetchTournaments()}>
            <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
          </Button>
        </div>
      )}

      {tournaments.length > 0 && (
        <div className="space-y-2">
          <div className="font-mono text-[11px] uppercase tracking-wider text-muted-fg">
            {language === "pt" ? `Campeonatos (${tournaments.length})` : `Tournaments (${tournaments.length})`}
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-2">
            {tournaments.map((trn) => {
              const isSelected = trn.id === selectedTournamentId;
              const statusBadge =
                trn.status === "ongoing"
                  ? "bg-primary/20 text-primary border-primary/40"
                  : trn.status === "upcoming"
                  ? "bg-accent/15 text-accent border-accent/40"
                  : "bg-white/5 text-muted-fg border-white/10";
              const statusLabel =
                trn.status === "ongoing"
                  ? language === "pt"
                    ? "EM ANDAMENTO"
                    : "ONGOING"
                  : trn.status === "upcoming"
                  ? language === "pt"
                    ? "PRÓXIMO"
                    : "UPCOMING"
                  : language === "pt"
                    ? "ENCERRADO"
                    : "COMPLETED";

              return (
                <button
                  key={trn.id}
                  type="button"
                  onClick={() => setSelectedTournamentId(trn.id)}
                  className={`min-w-[230px] max-w-[260px] shrink-0 text-left border p-3 transition-colors cursor-pointer ${
                    isSelected
                      ? "border-primary bg-primary/15"
                      : "border-border bg-card/70 hover:border-white/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className={`px-1.5 py-0.5 border font-mono text-[9px] font-bold uppercase ${statusBadge}`}>
                      {statusLabel}
                    </span>
                    <span className="font-mono text-[10px] text-muted-fg uppercase">
                      {trn.region} · {trn.year}
                    </span>
                  </div>
                  <div className="font-display text-sm font-black text-white uppercase truncate">
                    {trn.name}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-muted-fg truncate">
                    {trn.openMatchesCount > 0
                      ? language === "pt"
                        ? `${trn.openMatchesCount} partida(s) aberta(s)`
                        : `${trn.openMatchesCount} open match(es)`
                      : trn.activeStageName ||
                        (language === "pt"
                          ? `${trn.completedMatchesCount}/${trn.matchesCount} concluídas`
                          : `${trn.completedMatchesCount}/${trn.matchesCount} completed`)}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Mode Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-border pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={tab === "play" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("play")}
          >
            <GitBranch className="w-3.5 h-3.5" /> {language === "pt" ? "Chaves & Grupos" : "Brackets & Groups"}
          </Button>
          <Button
            variant={tab === "leaderboard" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("leaderboard")}
          >
            <Trophy className="w-3.5 h-3.5" /> {language === "pt" ? "Ranking Global" : "Global Leaderboard"}
          </Button>
          <Button
            variant={tab === "leagues" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("leagues")}
          >
            <Users className="w-3.5 h-3.5" /> {language === "pt" ? "Ligas Privadas" : "Private Leagues"}
          </Button>
        </div>

        {detail?.activeStageName && tab === "play" && (
          <div className="inline-flex items-center gap-1.5 font-mono text-xs text-fg-dim">
            <Sparkles className="w-3.5 h-3.5 text-primary" />
            Próxima fase ativa:{" "}
            <strong className="text-white uppercase">{detail.activeStageName}</strong>
          </div>
        )}
      </div>

      {/* Play Tab */}
      {tab === "play" && selectedTournamentId !== null && (
        <>
          {detailLoading && (
            <div className="py-12 text-center font-mono text-xs uppercase text-muted-fg">
              {s.loadingMatches}
            </div>
          )}

          {detailError && (
            <div className="py-10 text-center space-y-3" role="alert">
              <p className="font-mono text-xs uppercase text-primary">{s.noMatchesError}</p>
              <Button variant="primary" size="sm" onClick={() => refetchDetail()}>
                <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
              </Button>
            </div>
          )}

          {detail && (
            <div className="space-y-5">
              {/* Stage Selector */}
              {detail.stages.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  {detail.stages.map((st) => {
                    const isActive = st.id === selectedStage?.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => setSelectedStageId(st.id)}
                        className={`inline-flex items-center gap-2 px-3 py-1.5 border font-display text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
                          isActive
                            ? "border-primary bg-primary text-white"
                            : "border-border bg-card text-fg-dim hover:text-white hover:border-white/30"
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        {st.name}
                        {st.isActivePhase && (
                          <span
                            className={`px-1 py-0.2 font-mono text-[9px] font-bold ${
                              isActive
                                ? "bg-black/30 text-white"
                                : "bg-primary/20 text-primary border border-primary/40"
                            }`}
                          >
                            ABERTA
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Group Stage View (Standings + Matches) */}
              {stageGroups.length > 0 && (
                <PickemGroupStageView
                  groups={stageGroups}
                  matches={stageMatches}
                  picksByMatchId={picksByMatchId}
                  isAuthenticated={isAuthenticated}
                  savingMatchId={savingMatchId}
                  onSelectScore={handleSelectScore}
                  onRequireAuth={() => openAuthModal("login")}
                />
              )}

              {/* Playoffs / Bracket View */}
              {selectedStage?.isPlayoffs && (
                <PickemBracketView
                  matches={stageMatches}
                  picksByMatchId={picksByMatchId}
                  isAuthenticated={isAuthenticated}
                  savingMatchId={savingMatchId}
                  onSelectScore={handleSelectScore}
                  onRequireAuth={() => openAuthModal("login")}
                />
              )}

              {/* Fallback / Ungrouped matches in non-playoff stages */}
              {!selectedStage?.isPlayoffs && ungroupedStageMatches.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {ungroupedStageMatches.map((m) => {
                    const pick = picksByMatchId.get(m.id);
                    const isCompleted = m.status === "completed";
                    return (
                      <Card key={m.id} padding="md" className="bg-card/70 space-y-2.5">
                        <div className="flex items-center justify-between font-mono text-[10px] text-muted-fg uppercase">
                          <span>{m.roundName || m.stageName || `MD${m.bestOf}`}</span>
                          <span>{isCompleted ? `${m.scoreTeamA} : ${m.scoreTeamB}` : `MD${m.bestOf}`}</span>
                        </div>
                        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
                              {m.teamA?.logoUrl ? (
                                <AssetImage
                                  src={getTeamLogoUrl(m.teamA.logoUrl)}
                                  alt={m.teamA.name}
                                  fallbackLabel={m.teamA.tag || "TBD"}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Shield className="w-3 h-3 text-muted-fg" />
                              )}
                            </div>
                            <span className="font-display text-sm font-extrabold text-white uppercase truncate">
                              {m.teamA?.tag || m.teamA?.name || "TBD"}
                            </span>
                          </div>
                          <span className="font-mono text-xs text-muted-fg">VS</span>
                          <div className="flex items-center justify-end gap-2 min-w-0">
                            <span className="font-display text-sm font-extrabold text-white uppercase truncate text-right">
                              {m.teamB?.tag || m.teamB?.name || "TBD"}
                            </span>
                            <div className="w-6 h-6 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
                              {m.teamB?.logoUrl ? (
                                <AssetImage
                                  src={getTeamLogoUrl(m.teamB.logoUrl)}
                                  alt={m.teamB.name}
                                  fallbackLabel={m.teamB.tag || "TBD"}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Shield className="w-3 h-3 text-muted-fg" />
                              )}
                            </div>
                          </div>
                        </div>
                        <PickemScoreButtons
                          match={m}
                          pick={pick}
                          isAuthenticated={isAuthenticated}
                          isSaving={savingMatchId === m.id}
                          onSelectScore={handleSelectScore}
                          onRequireAuth={() => openAuthModal("login")}
                        />
                      </Card>
                    );
                  })}
                </div>
              )}

              {stageMatches.length === 0 && (
                <Card padding="lg" className="text-center font-mono text-xs text-muted-fg uppercase">
                  Nenhuma partida cadastrada nesta fase ainda.
                </Card>
              )}
            </div>
          )}
        </>
      )}

      {/* Leaderboard Tab */}
      {tab === "leaderboard" && (
        <Card padding="none" className="overflow-hidden border border-border bg-card/70">
          <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-400" />
              <h2 className="font-display text-base font-black text-white uppercase">
                {language === "pt" ? "Ranking Pick'em" : "Pick'em Leaderboard"}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <Button
                variant={lbScope === "global" ? "primary" : "secondary"}
                size="sm"
                onClick={() => setLbScope("global")}
              >
                Global
              </Button>
              {selectedTournamentId !== null && (
                <Button
                  variant={lbScope === "tournament" ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setLbScope("tournament")}
                >
                  {language === "pt" ? "Este Torneio" : "This Tournament"}
                </Button>
              )}
            </div>
          </div>

          {leaderboardLoading ? (
            <div className="py-12 text-center font-mono text-xs uppercase text-muted-fg">
              {language === "pt" ? "Carregando ranking..." : "Loading leaderboard..."}
            </div>
          ) : !leaderboardData?.entries?.length ? (
            <div className="py-12 text-center font-mono text-xs uppercase text-muted-fg">
              {language === "pt" ? "Nenhum palpite registrado ainda." : "No predictions submitted yet."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-card-alt/40 font-mono text-[10px] text-muted-fg uppercase tracking-wider">
                    <th className="py-2.5 px-4 w-14 text-center">#</th>
                    <th className="py-2.5 px-4">{language === "pt" ? "Jogador" : "Player"}</th>
                    <th className="py-2.5 px-4 text-center">{language === "pt" ? "Palpites" : "Picks"}</th>
                    <th className="py-2.5 px-4 text-center">{language === "pt" ? "Vencedores" : "Winners"}</th>
                    <th className="py-2.5 px-4 text-center">{language === "pt" ? "Placares Exatos" : "Exact Scores"}</th>
                    <th className="py-2.5 px-4 text-right">{language === "pt" ? "Pontos" : "Points"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                  {leaderboardData.entries.map((entry) => (
                    <tr key={entry.userId} className="even:bg-white/[0.015] hover:bg-white/[0.03]">
                      <td className="py-2.5 px-4 text-center font-bold text-white">
                        {entry.rank}
                      </td>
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
          )}
        </Card>
      )}

      {/* Private Leagues Tab */}
      {tab === "leagues" && (
        <PickemLeaguesPanel
          isAuthenticated={isAuthenticated}
          selectedTournamentId={selectedTournamentId}
          onRequireAuth={() => openAuthModal("login")}
        />
      )}
    </div>
  );
}
