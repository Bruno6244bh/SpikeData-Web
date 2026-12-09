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
  Save,
  Shield,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from "lucide-react";
import {
  usePickemLeaderboard,
  usePickemMyPicks,
  usePickemTournamentDetail,
  usePickemTournaments,
  useSavePickemPicksBulk,
} from "@/api/hooks/useArena";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SpikeLoader from "@/components/ui/SpikeLoader";
import RulesDisclosure from "@/components/arena/RulesDisclosure";
import PickemBracketView from "@/components/arena/pickem/PickemBracketView";
import PickemGroupStageView from "@/components/arena/pickem/PickemGroupStageView";
import PickemLeaguesPanel from "@/components/arena/pickem/PickemLeaguesPanel";
import PickemScoreButtons, { alignPickScoresToMatch } from "@/components/arena/pickem/PickemScoreButtons";
import type { PickemUserPick } from "@/types/arena";

type PickemTab = "play" | "leaderboard" | "leagues";

interface DraftPick extends PickemUserPick {
  predictedTeamAId?: number | null;
  predictedTeamBId?: number | null;
}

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
  const [tournamentFilter, setTournamentFilter] = useState<"ongoing" | "upcoming" | "completed">("ongoing");
  const [selectedStageId, setSelectedStageId] = useState<number | null>(null);
  const [tab, setTab] = useState<PickemTab>("play");
  const [lbScope, setLbScope] = useState<"global" | "tournament">("global");
  const [draftPicks, setDraftPicks] = useState<Map<number, DraftPick>>(new Map());
  const [isDirty, setIsDirty] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; msg: string } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const filteredTournaments = useMemo(
    () => tournaments.filter((trn) => trn.status === tournamentFilter),
    [tournaments, tournamentFilter]
  );

  const tournamentCounts = useMemo(() => {
    const counts = { ongoing: 0, upcoming: 0, completed: 0 };
    for (const trn of tournaments) {
      if (trn.status in counts) {
        counts[trn.status] += 1;
      }
    }
    return counts;
  }, [tournaments]);

  useEffect(() => {
    if (filteredTournaments.length === 0) {
      setSelectedTournamentId(null);
      return;
    }
    if (
      selectedTournamentId === null ||
      !filteredTournaments.some((item) => item.id === selectedTournamentId)
    ) {
      setSelectedTournamentId(filteredTournaments[0].id);
    }
  }, [filteredTournaments, selectedTournamentId]);

  const {
    data: detail,
    isLoading: detailLoading,
    isError: detailError,
    refetch: refetchDetail,
  } = usePickemTournamentDetail(selectedTournamentId);

  const { data: myPicksData } = usePickemMyPicks(selectedTournamentId, isAuthenticated);
  const saveBulkMutation = useSavePickemPicksBulk(selectedTournamentId);

  const { data: leaderboardData, isLoading: leaderboardLoading } = usePickemLeaderboard(
    lbScope === "tournament" ? selectedTournamentId : null
  );

  const savedPicksByMatchId = useMemo(() => {
    const map = new Map<number, PickemUserPick>();
    for (const p of myPicksData?.picks ?? []) {
      map.set(p.matchId, p);
    }
    return map;
  }, [myPicksData?.picks]);

  // Reseta rascunho ao trocar de campeonato
  useEffect(() => {
    setIsDirty(false);
    setDraftPicks(new Map());
  }, [selectedTournamentId]);

  // Sincroniza rascunho com palpites salvos quando não há edição pendente
  useEffect(() => {
    if (isDirty) return;
    const next = new Map<number, DraftPick>();
    for (const p of myPicksData?.picks ?? []) {
      next.set(p.matchId, { ...p });
    }
    setDraftPicks(next);
  }, [myPicksData?.picks, isDirty]);

  useEffect(() => {
    if (!detail?.stages?.length) {
      setSelectedStageId(null);
      return;
    }
    const active = detail.stages.find((st) => st.isActivePhase) ?? detail.stages[0];
    setSelectedStageId(active.id);
  }, [detail?.id, detail?.stages]);

  const picksByMatchId = draftPicks;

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

  const handleSelectScore = (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => {
    setDraftPicks((prev) => {
      const next = new Map(prev);
      const current = next.get(matchId);
      const matchObj = detail?.matches.find((m) => m.id === matchId);
      const teamAId = matchObj?.teamA?.id ?? predictedTeamAId ?? null;
      const teamBId = matchObj?.teamB?.id ?? predictedTeamBId ?? null;
      const currentAligned = alignPickScoresToMatch(current, {
        teamA: teamAId ? { id: teamAId } : null,
        teamB: teamBId ? { id: teamBId } : null,
      });
      // Clicar novamente no mesmo placar remove o palpite instantaneamente
      if (
        currentAligned &&
        currentAligned.scoreA === scoreA &&
        currentAligned.scoreB === scoreB
      ) {
        next.delete(matchId);
      } else {
        const winnerId = (scoreA > scoreB ? teamAId : teamBId) ?? 0;
        next.set(matchId, {
          matchId,
          tournamentId: selectedTournamentId ?? 0,
          predictedWinnerTeamId: winnerId,
          predictedScoreA: scoreA,
          predictedScoreB: scoreB,
          predictedTeamAId: teamAId,
          predictedTeamBId: teamBId,
          pointsAwarded: current?.pointsAwarded ?? 0,
          updatedAt: new Date().toISOString(),
        });
      }
      return next;
    });
    setIsDirty(true);
  };

  const isMatchEditableInDraft = (m: { isPickable: boolean; lockReason?: string | null }) =>
    m.isPickable || m.lockReason === "tbd";

  const handleClearDraft = () => {
    const editableIds = new Set(
      stageMatches.filter(isMatchEditableInDraft).map((m) => m.id)
    );
    setDraftPicks((prev) => {
      const next = new Map(prev);
      let changed = false;
      for (const mid of editableIds) {
        if (next.has(mid)) {
          next.delete(mid);
          changed = true;
        }
      }
      if (changed) setIsDirty(true);
      return next;
    });
  };

  const handleSaveAllPicks = async () => {
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    if (!detail) return;

    const editableMatchById = new Map(
      detail.matches.filter(isMatchEditableInDraft).map((m) => [m.id, m])
    );

    const picksPayload = [];
    for (const [mid, dp] of draftPicks.entries()) {
      const m = editableMatchById.get(mid);
      if (!m) continue;
      const teamAId = m.teamA?.id ?? dp.predictedTeamAId ?? null;
      const teamBId = m.teamB?.id ?? dp.predictedTeamBId ?? null;
      if (!teamAId || !teamBId || teamAId === teamBId) continue;
      const aligned = alignPickScoresToMatch(dp, {
        teamA: { id: teamAId },
        teamB: { id: teamBId },
      });
      picksPayload.push({
        matchId: mid,
        predictedScoreA: aligned?.scoreA ?? dp.predictedScoreA,
        predictedScoreB: aligned?.scoreB ?? dp.predictedScoreB,
        predictedTeamAId: teamAId,
        predictedTeamBId: teamBId,
      });
    }

    const deletedMatchIds: number[] = [];
    for (const mid of savedPicksByMatchId.keys()) {
      if (editableMatchById.has(mid) && !draftPicks.has(mid)) {
        deletedMatchIds.push(mid);
      }
    }

    try {
      await saveBulkMutation.mutateAsync({
        picks: picksPayload,
        deletedMatchIds,
      });
      setIsDirty(false);
      showFeedback("ok", "Todos os palpites foram salvos!");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        "Não foi possível salvar os palpites.";
      showFeedback("err", msg);
    }
  };

  return (
    <div className="w-full min-w-0 max-w-7xl mx-auto space-y-6 fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/"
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

        <div className="w-full sm:w-auto space-y-2 sm:space-y-0">
          {feedback && (
            <div className="sm:hidden">
              <span
                role="status"
                className={`clip-badge inline-flex items-center gap-1.5 border px-2.5 py-1 font-mono text-xs font-bold fade-in ${
                  feedback.type === "ok"
                    ? "bg-accent-dim border-accent/40 text-accent"
                    : "bg-red-950/60 border-red-500/50 text-red-300"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {feedback.msg}
              </span>
            </div>
          )}
          <div className="grid grid-cols-4 sm:flex sm:flex-wrap sm:items-center gap-1.5 sm:gap-4 font-mono text-[11px] sm:text-xs tabular-nums">
            {feedback && (
              <span
                role="status"
                className={`hidden sm:inline-flex clip-badge items-center gap-1.5 border px-2.5 py-1 font-bold fade-in ${
                  feedback.type === "ok"
                    ? "bg-accent-dim border-accent/40 text-accent"
                    : "bg-red-950/60 border-red-500/50 text-red-300"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {feedback.msg}
              </span>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1 bg-card/70 sm:bg-transparent border border-border sm:border-none py-1.5 px-1 sm:p-0 text-center sm:text-left">
              <span className="text-[10px] sm:text-xs text-muted-fg">{s.pickemPicks}<span className="hidden sm:inline">:</span></span>
              <strong className="text-white text-sm sm:text-xs">{myPicksData?.totalPicks ?? 0}</strong>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1 bg-card/70 sm:bg-transparent border border-border sm:border-none py-1.5 px-1 sm:p-0 text-center sm:text-left">
              <span className="text-[10px] sm:text-xs text-muted-fg">{s.pickemHits}<span className="hidden sm:inline">:</span></span>
              <strong className="text-accent text-sm sm:text-xs">{myPicksData?.winnerHits ?? 0}</strong>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1 bg-card/70 sm:bg-transparent border border-border sm:border-none py-1.5 px-1 sm:p-0 text-center sm:text-left">
              <span className="text-[10px] sm:text-xs text-muted-fg">{s.pickemExactHits}<span className="hidden sm:inline">:</span></span>
              <strong className="text-amber-300 text-sm sm:text-xs">{myPicksData?.exactScoreHits ?? 0}</strong>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-1 bg-card/70 sm:bg-transparent border border-border sm:border-none py-1.5 px-1 sm:p-0 text-center sm:text-left">
              <span className="text-[10px] sm:text-xs text-muted-fg">{s.pickemPoints}<span className="hidden sm:inline">:</span></span>
              <strong className="text-primary text-sm">{myPicksData?.totalPoints ?? 0}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Gate: bloqueia o conteúdo do Pick'em quando não logado */}
      {!authLoading && !isAuthenticated ? (
        <Card padding="lg" className="text-center space-y-4 bg-card/80 border-primary/40">
          <LogIn className="w-8 h-8 text-primary mx-auto" />
          <div className="space-y-1">
            <div className="font-display text-lg font-black uppercase text-white">
              {language === "pt"
                ? "Entre na sua conta para jogar o Pick'em"
                : "Sign in to play Pick'em"}
            </div>
            <p className="font-mono text-xs text-fg-dim max-w-md mx-auto">
              {language === "pt"
                ? "Seus palpites, pontos no ranking e ligas privadas são salvos na sua conta SpikeArena."
                : "Your predictions, leaderboard points and private leagues are saved to your SpikeArena account."}
            </p>
          </div>
          <Button variant="primary" onClick={() => openAuthModal("login")}>
            <LogIn className="w-4 h-4" />{" "}
            {language === "pt" ? "Entrar / Criar conta" : "Sign In / Sign Up"}
          </Button>
        </Card>
      ) : (
        <>
          <RulesDisclosure title={s.howToPlayTitle} rules={[s.pickemRule1, s.pickemRule2]} />

      {/* Tournament Selector */}
      {tournamentsLoading && (
        <SpikeLoader label={language === "pt" ? "Carregando campeonatos..." : "Loading tournaments..."} />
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
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-mono text-[11px] uppercase tracking-wider text-muted-fg">
              {language === "pt"
                ? `Campeonatos (${filteredTournaments.length})`
                : `Tournaments (${filteredTournaments.length})`}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  {
                    key: "ongoing",
                    label: language === "pt" ? "Em Andamento" : "Ongoing",
                    count: tournamentCounts.ongoing,
                  },
                  {
                    key: "upcoming",
                    label: language === "pt" ? "Próximos" : "Upcoming",
                    count: tournamentCounts.upcoming,
                  },
                  {
                    key: "completed",
                    label: language === "pt" ? "Encerrados" : "Completed",
                    count: tournamentCounts.completed,
                  },
                ] as const
              ).map((f) => {
                const active = tournamentFilter === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setTournamentFilter(f.key)}
                    className={`px-2.5 py-1 border font-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-border bg-card text-fg-dim hover:text-white hover:border-white/30"
                    }`}
                  >
                    {f.label} ({f.count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredTournaments.length === 0 ? (
            <div className="border border-border bg-card/50 py-6 text-center font-mono text-xs uppercase text-muted-fg">
              {language === "pt"
                ? "Nenhum campeonato nesta categoria."
                : "No tournaments in this category."}
            </div>
          ) : (
            <div className="flex gap-2.5 overflow-x-auto pb-2">
              {filteredTournaments.map((trn) => {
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
          )}
        </div>
      )}

      {/* Main Mode Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-border pb-3">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap w-full sm:w-auto pb-0.5">
          <Button
            variant={tab === "play" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("play")}
            className="shrink-0 whitespace-nowrap"
          >
            <GitBranch className="w-3.5 h-3.5" /> {language === "pt" ? "Chaves & Grupos" : "Brackets & Groups"}
          </Button>
          <Button
            variant={tab === "leaderboard" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("leaderboard")}
            className="shrink-0 whitespace-nowrap"
          >
            <Trophy className="w-3.5 h-3.5" /> {language === "pt" ? "Ranking Global" : "Global Leaderboard"}
          </Button>
          <Button
            variant={tab === "leagues" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab("leagues")}
            className="shrink-0 whitespace-nowrap"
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
          {detailLoading && <SpikeLoader label={s.loadingMatches} className="py-12" />}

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
              {/* Stage Selector + Save/Clear Actions */}
              {(detail.stages?.length ?? 0) > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 overflow-x-auto scrollbar-none flex-nowrap w-full sm:w-auto pb-0.5">
                    {(detail.stages ?? []).map((st) => {
                      const isActive = st.id === selectedStage?.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => setSelectedStageId(st.id)}
                          className={`shrink-0 whitespace-nowrap inline-flex items-center gap-2 px-3 py-1.5 border font-display text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer ${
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

                  {selectedStage?.isActivePhase && (
                    <div className="flex flex-wrap items-center gap-2">
                      {isDirty && (
                        <span className="font-mono text-[11px] uppercase text-amber-300 font-bold">
                          Alterações não salvas
                        </span>
                      )}
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={saveBulkMutation.isPending}
                        onClick={handleClearDraft}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Limpar Palpites
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        disabled={saveBulkMutation.isPending || !isDirty}
                        onClick={handleSaveAllPicks}
                      >
                        <Save className="w-3.5 h-3.5" />
                        {saveBulkMutation.isPending ? "Salvando..." : "Salvar Palpites"}
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* Group Stage View (Standings + Matches) */}
              {stageGroups.length > 0 && (
                <PickemGroupStageView
                  groups={stageGroups}
                  matches={stageMatches}
                  picksByMatchId={picksByMatchId}
                  isAuthenticated={isAuthenticated}
                  savingMatchId={null}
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
                  savingMatchId={null}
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
                          isSaving={false}
                          onSelectScore={handleSelectScore}
                          onRequireAuth={() => openAuthModal("login")}
                        />
                      </Card>
                    );
                  })}
                </div>
              )}

              {selectedStage?.isActivePhase && stageMatches.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border">
                  <div className="font-mono text-xs text-muted-fg">
                    {isDirty
                      ? "Clique em Salvar Palpites para confirmar suas escolhas."
                      : "Seus palpites estão sincronizados."}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={saveBulkMutation.isPending}
                      onClick={handleClearDraft}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Limpar Palpites
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={saveBulkMutation.isPending || !isDirty}
                      onClick={handleSaveAllPicks}
                    >
                      <Save className="w-3.5 h-3.5" />
                      {saveBulkMutation.isPending ? "Salvando..." : "Salvar Palpites"}
                    </Button>
                  </div>
                </div>
              )}

              {stageMatches.length === 0 && (
                <Card padding="lg" className="text-center font-mono text-xs text-muted-fg uppercase">
                  {selectedStage?.isPlayoffs
                    ? "Playoffs — Os confrontos serão preenchidos assim que a fase anterior for concluída."
                    : "Nenhuma partida cadastrada nesta fase ainda."}
                </Card>
              )}

              {/* Mobile sticky bottom save bar when there are unsaved changes */}
              {selectedStage?.isActivePhase && isDirty && (
                <div className="sticky bottom-0 z-30 lg:hidden -mx-3 sm:-mx-5 px-3 sm:px-5 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom,0px))] bg-card/95 backdrop-blur-md border-t border-primary/50 shadow-[0_-10px_30px_rgba(0,0,0,0.8)] grid grid-cols-2 gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={saveBulkMutation.isPending}
                    onClick={handleClearDraft}
                    className="w-full justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Limpar
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={saveBulkMutation.isPending || !isDirty}
                    onClick={handleSaveAllPicks}
                    className="w-full justify-center"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {saveBulkMutation.isPending ? "Salvando..." : "Salvar Palpites"}
                  </Button>
                </div>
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
            <SpikeLoader label={language === "pt" ? "Carregando ranking..." : "Loading leaderboard..."} />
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
        </>
      )}
    </div>
  );
}
