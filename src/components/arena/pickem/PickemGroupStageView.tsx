import { useMemo } from "react";
import { ArrowDown, ArrowUp, CheckCircle2, Shield, Sparkles } from "lucide-react";
import type {
  PickemGroup,
  PickemGroupStanding,
  PickemMatchDetail,
  PickemUserPick,
} from "@/types/arena";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import PickemScoreButtons from "@/components/arena/pickem/PickemScoreButtons";

interface PickemGroupStageViewProps {
  groups: PickemGroup[];
  matches: PickemMatchDetail[];
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (matchId: number, scoreA: number, scoreB: number) => void;
  onRequireAuth: () => void;
}

interface SimulatedStandingRow extends PickemGroupStanding {
  rankDelta: number;
  hasSimulatedMatches: boolean;
}

function simulateGroupStandings(
  group: PickemGroup,
  groupMatches: PickemMatchDetail[],
  picksByMatchId: Map<number, PickemUserPick>
): { rows: SimulatedStandingRow[]; isSimulated: boolean } {
  const baseRankByTeam = new Map<number, number>();
  const acc = new Map<number, SimulatedStandingRow>();

  for (const row of group.standings) {
    baseRankByTeam.set(row.teamId, row.rank);
    acc.set(row.teamId, {
      ...row,
      rankDelta: 0,
      hasSimulatedMatches: false,
    });
  }

  let isSimulated = false;
  for (const m of groupMatches) {
    if (m.status === "completed" || m.status === "cancelled") continue;
    const pick = picksByMatchId.get(m.id);
    if (!pick || !m.teamA || !m.teamB) continue;

    isSimulated = true;
    const ensureTeam = (team: NonNullable<PickemMatchDetail["teamA"]>) => {
      if (!acc.has(team.id)) {
        acc.set(team.id, {
          rank: acc.size + 1,
          teamId: team.id,
          teamName: team.name,
          teamTag: team.tag,
          teamLogoUrl: team.logoUrl,
          matchesPlayed: 0,
          matchesWon: 0,
          matchesLost: 0,
          mapsWon: 0,
          mapsLost: 0,
          roundDifferential: 0,
          points: 0,
          isAdvanced: false,
          advancementDest: null,
          rankDelta: 0,
          hasSimulatedMatches: false,
        });
      }
      return acc.get(team.id)!;
    };

    const rowA = ensureTeam(m.teamA);
    const rowB = ensureTeam(m.teamB);
    const sa = pick.predictedScoreA;
    const sb = pick.predictedScoreB;
    const aWon = sa > sb;

    rowA.matchesPlayed += 1;
    rowB.matchesPlayed += 1;
    rowA.mapsWon += sa;
    rowA.mapsLost += sb;
    rowB.mapsWon += sb;
    rowB.mapsLost += sa;
    rowA.hasSimulatedMatches = true;
    rowB.hasSimulatedMatches = true;

    if (aWon) {
      rowA.matchesWon += 1;
      rowA.points += 3;
      rowB.matchesLost += 1;
    } else {
      rowB.matchesWon += 1;
      rowB.points += 3;
      rowA.matchesLost += 1;
    }
  }

  const rows = Array.from(acc.values()).sort((a, b) => {
    if (b.matchesWon !== a.matchesWon) return b.matchesWon - a.matchesWon;
    if (a.matchesLost !== b.matchesLost) return a.matchesLost - b.matchesLost;
    const mapDiffA = a.mapsWon - a.mapsLost;
    const mapDiffB = b.mapsWon - b.mapsLost;
    if (mapDiffB !== mapDiffA) return mapDiffB - mapDiffA;
    if (b.roundDifferential !== a.roundDifferential) return b.roundDifferential - a.roundDifferential;
    return a.teamName.localeCompare(b.teamName);
  });

  rows.forEach((row, idx) => {
    const newRank = idx + 1;
    const oldRank = baseRankByTeam.get(row.teamId) ?? newRank;
    row.rank = newRank;
    row.rankDelta = oldRank - newRank;
  });

  return { rows, isSimulated };
}

export default function PickemGroupStageView({
  groups,
  matches,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
}: PickemGroupStageViewProps) {
  const matchesByGroup = useMemo(() => {
    const map = new Map<number, PickemMatchDetail[]>();
    for (const m of matches) {
      if (m.groupId == null) continue;
      if (!map.has(m.groupId)) map.set(m.groupId, []);
      map.get(m.groupId)!.push(m);
    }
    return map;
  }, [matches]);

  if (groups.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {groups.map((grp) => {
          const grpMatches = matchesByGroup.get(grp.id) ?? [];
          const { rows, isSimulated } = simulateGroupStandings(grp, grpMatches, picksByMatchId);

          return (
            <Card
              key={grp.id}
              padding="none"
              className="overflow-hidden border border-border bg-card/70 flex flex-col"
            >
              <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-black text-white uppercase tracking-wide leading-none">
                    {grp.name}
                  </h3>
                  {grp.stageName && grp.stageName !== grp.name && (
                    <span className="font-mono text-[10px] text-muted-fg uppercase">
                      {grp.stageName}
                    </span>
                  )}
                </div>
                {isSimulated ? (
                  <span className="clip-badge inline-flex items-center gap-1 bg-primary/15 border border-primary/40 px-2 py-0.5 font-mono text-[10px] font-bold text-primary uppercase">
                    <Sparkles className="w-3 h-3" />
                    Tabela Simulada
                  </span>
                ) : (
                  <span className="font-mono text-[11px] text-muted-fg uppercase">
                    {rows.length} times
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-card-alt/40 font-mono text-[10px] text-muted-fg uppercase tracking-wider">
                      <th className="py-2 px-3 w-12 text-center">#</th>
                      <th className="py-2 px-3">Time</th>
                      <th className="py-2 px-3 text-center">W - L</th>
                      <th className="py-2 px-3 text-center">Mapas</th>
                      <th className="py-2 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                    {rows.map((row) => (
                      <tr
                        key={`${grp.id}-${row.teamId}`}
                        className={`even:bg-white/[0.015] ${
                          row.isAdvanced ? "border-l-2 border-l-accent" : ""
                        }`}
                      >
                        <td className="py-2 px-3 text-center font-bold">
                          <div className="inline-flex items-center gap-1">
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 text-[11px] ${
                                row.isAdvanced
                                  ? "bg-accent/15 text-accent border border-accent/40"
                                  : "text-muted-fg"
                              }`}
                            >
                              {row.rank}
                            </span>
                            {row.rankDelta > 0 && (
                              <span className="inline-flex items-center text-[10px] text-emerald-400">
                                <ArrowUp className="w-2.5 h-2.5" />
                                {row.rankDelta}
                              </span>
                            )}
                            {row.rankDelta < 0 && (
                              <span className="inline-flex items-center text-[10px] text-red-400">
                                <ArrowDown className="w-2.5 h-2.5" />
                                {Math.abs(row.rankDelta)}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 bg-card-alt border border-border p-0.5 flex items-center justify-center shrink-0">
                              {row.teamLogoUrl ? (
                                <AssetImage
                                  src={getTeamLogoUrl(row.teamLogoUrl)}
                                  alt={row.teamName}
                                  fallbackLabel={row.teamTag || "VCT"}
                                  className="w-full h-full object-contain"
                                />
                              ) : (
                                <Shield className="w-3 h-3 text-muted-fg" />
                              )}
                            </div>
                            <span className="font-display text-sm font-extrabold text-white uppercase truncate">
                              {row.teamTag || row.teamName}
                            </span>
                          </div>
                        </td>

                        <td className="py-2 px-3 text-center font-bold">
                          <span className="text-accent">{row.matchesWon}</span>
                          <span className="text-muted-fg mx-1">-</span>
                          <span className="text-red-400">{row.matchesLost}</span>
                        </td>

                        <td className="py-2 px-3 text-center text-fg-dim">
                          {row.mapsWon}-{row.mapsLost}
                        </td>

                        <td className="py-2 px-3 text-right">
                          {row.isAdvanced ? (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-accent/15 border border-accent/35 text-accent text-[10px] font-bold uppercase">
                              <CheckCircle2 className="w-3 h-3" />
                              {row.advancementDest || "Classif."}
                            </span>
                          ) : row.hasSimulatedMatches ? (
                            <span className="text-[10px] text-primary uppercase">Proj.</span>
                          ) : (
                            <span className="text-[10px] text-muted-fg uppercase">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {grpMatches.length > 0 && (
                <div className="p-3 bg-background/40 border-t border-border space-y-2.5">
                  <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-muted-fg">
                    Partidas do {grp.name} ({grpMatches.length})
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {grpMatches.map((m) => {
                      const pick = picksByMatchId.get(m.id);
                      const isCompleted = m.status === "completed";
                      return (
                        <div
                          key={m.id}
                          className={`border p-2.5 bg-card/80 space-y-2 ${
                            m.isPickable ? "border-white/15" : "border-border/70 opacity-90"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-fg uppercase">
                            <span>{m.roundName || `MD${m.bestOf}`}</span>
                            <span>
                              {isCompleted
                                ? `${m.scoreTeamA} : ${m.scoreTeamB}`
                                : m.status === "ongoing"
                                ? "AO VIVO"
                                : `MD${m.bestOf}`}
                            </span>
                          </div>
                          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-5 h-5 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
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
                              <span
                                className={`font-display text-sm font-extrabold uppercase truncate ${
                                  pick?.predictedWinnerTeamId === m.teamA?.id
                                    ? "text-primary"
                                    : "text-white"
                                }`}
                              >
                                {m.teamA?.tag || m.teamA?.name || "TBD"}
                              </span>
                            </div>

                            <span className="font-mono text-[11px] font-bold text-muted-fg">
                              {isCompleted ? `${m.scoreTeamA}-${m.scoreTeamB}` : "VS"}
                            </span>

                            <div className="flex items-center justify-end gap-2 min-w-0">
                              <span
                                className={`font-display text-sm font-extrabold uppercase truncate text-right ${
                                  pick?.predictedWinnerTeamId === m.teamB?.id
                                    ? "text-primary"
                                    : "text-white"
                                }`}
                              >
                                {m.teamB?.tag || m.teamB?.name || "TBD"}
                              </span>
                              <div className="w-5 h-5 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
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
                            compact
                            onSelectScore={onSelectScore}
                            onRequireAuth={onRequireAuth}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
