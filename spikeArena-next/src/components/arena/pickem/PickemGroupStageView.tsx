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
import PickemScoreButtons, { alignPickScoresToMatch } from "@/components/arena/pickem/PickemScoreButtons";
import {
  projectGroupMatches,
  type ProjectedPickemMatch,
} from "@/components/arena/pickem/pickemProjection";

interface PickemGroupStageViewProps {
  groups: PickemGroup[];
  matches: PickemMatchDetail[];
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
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

  for (const row of group.standings ?? []) {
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
    const aligned = alignPickScoresToMatch(pick, m);
    if (!aligned) continue;
    const sa = aligned.scoreA;
    const sb = aligned.scoreB;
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

  const completedOrPicked: Array<{
    teamAId: number;
    teamBId: number;
    winnerId: number;
    scoreA: number;
    scoreB: number;
  }> = [];

  for (const m of groupMatches) {
    if (!m.teamA || !m.teamB) continue;
    const isComp = m.status === "completed" || (m.winnerTeamId != null && m.status !== "ongoing");
    if (isComp) {
      const sa = m.scoreTeamA ?? 0;
      const sb = m.scoreTeamB ?? 0;
      const wid = m.winnerTeamId ?? (sa > sb ? m.teamA.id : sb > sa ? m.teamB.id : 0);
      if (wid) {
        completedOrPicked.push({
          teamAId: m.teamA.id,
          teamBId: m.teamB.id,
          winnerId: wid,
          scoreA: sa,
          scoreB: sb,
        });
      }
      continue;
    }
    const pick = picksByMatchId.get(m.id);
    const aligned = alignPickScoresToMatch(pick, m);
    if (pick && aligned) {
      const wid =
        aligned.scoreA > aligned.scoreB ? m.teamA.id : m.teamB.id;
      completedOrPicked.push({
        teamAId: m.teamA.id,
        teamBId: m.teamB.id,
        winnerId: wid,
        scoreA: aligned.scoreA,
        scoreB: aligned.scoreB,
      });
    }
  }

  const resolveTiedSubgroup = (tied: SimulatedStandingRow[]): SimulatedStandingRow[] => {
    if (tied.length <= 1) return tied;
    const tiedIds = new Set(tied.map((r) => r.teamId));
    const h2h = new Map<number, { mw: number; ml: number; mapDiff: number }>();
    for (const id of tiedIds) h2h.set(id, { mw: 0, ml: 0, mapDiff: 0 });

    for (const m of completedOrPicked) {
      if (tiedIds.has(m.teamAId) && tiedIds.has(m.teamBId)) {
        const a = h2h.get(m.teamAId)!;
        const b = h2h.get(m.teamBId)!;
        a.mapDiff += m.scoreA - m.scoreB;
        b.mapDiff += m.scoreB - m.scoreA;
        if (m.winnerId === m.teamAId) {
          a.mw += 1;
          b.ml += 1;
        } else {
          b.mw += 1;
          a.ml += 1;
        }
      }
    }

    const compareRows = (a: SimulatedStandingRow, b: SimulatedStandingRow) => {
      const ha = h2h.get(a.teamId)!;
      const hb = h2h.get(b.teamId)!;
      const h2hMatchDiff = hb.mw - hb.ml - (ha.mw - ha.ml);
      if (h2hMatchDiff !== 0) return h2hMatchDiff;
      if (hb.mapDiff !== ha.mapDiff) return hb.mapDiff - ha.mapDiff;
      const mapDiffA = a.mapsWon - a.mapsLost;
      const mapDiffB = b.mapsWon - b.mapsLost;
      if (mapDiffB !== mapDiffA) return mapDiffB - mapDiffA;
      if (b.roundDifferential !== a.roundDifferential) return b.roundDifferential - a.roundDifferential;
      return 0;
    };

    const sortedSub = [...tied].sort(compareRows);
    const out: SimulatedStandingRow[] = [];
    let i = 0;
    while (i < sortedSub.length) {
      let j = i + 1;
      while (j < sortedSub.length && compareRows(sortedSub[i], sortedSub[j]) === 0) {
        j += 1;
      }
      const chunk = sortedSub.slice(i, j);
      if (chunk.length > 1 && chunk.length < tied.length) {
        out.push(...resolveTiedSubgroup(chunk));
      } else {
        out.push(...chunk.sort((a, b) => a.teamName.localeCompare(b.teamName)));
      }
      i = j;
    }
    return out;
  };

  const recordBuckets = new Map<string, SimulatedStandingRow[]>();
  const baseSorted = Array.from(acc.values()).sort((a, b) => {
    if (b.matchesWon !== a.matchesWon) return b.matchesWon - a.matchesWon;
    return a.matchesLost - b.matchesLost;
  });
  for (const r of baseSorted) {
    const key = `${r.matchesWon}-${r.matchesLost}`;
    if (!recordBuckets.has(key)) recordBuckets.set(key, []);
    recordBuckets.get(key)!.push(r);
  }
  const rows: SimulatedStandingRow[] = [];
  for (const bucket of recordBuckets.values()) {
    rows.push(...resolveTiedSubgroup(bucket));
  }

  rows.forEach((row, idx) => {
    const newRank = idx + 1;
    const oldRank = baseRankByTeam.get(row.teamId) ?? newRank;
    row.rank = newRank;
    row.rankDelta = oldRank - newRank;
  });

  return { rows, isSimulated };
}

function GroupStandingsCard({
  group,
  rows,
  isSimulated,
  className = "",
}: {
  group: PickemGroup;
  rows: SimulatedStandingRow[];
  isSimulated: boolean;
  className?: string;
}) {
  return (
    <Card
      padding="none"
      className={`overflow-hidden border border-border bg-card/70 flex flex-col ${className}`}
    >
      <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-black text-white uppercase tracking-wide leading-none">
            {group.name}
          </h3>
          {group.stageName && group.stageName !== group.name && (
            <span className="font-mono text-[10px] text-muted-fg uppercase">
              {group.stageName}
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
              <th className="py-2 px-1.5 sm:px-2.5 w-9 sm:w-11 text-center">#</th>
              <th className="py-2 px-1.5 sm:px-2.5">Time</th>
              <th className="py-2 px-1.5 sm:px-2 text-center whitespace-nowrap">W-L</th>
              <th className="py-2 px-1.5 sm:px-2 text-center whitespace-nowrap">Mapas</th>
              <th className="py-2 px-1.5 sm:px-2.5 text-right whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border font-mono text-[11px] sm:text-xs tabular-nums">
            {rows.map((row) => (
              <tr
                key={`${group.id}-${row.teamId}`}
                className={`even:bg-white/[0.015] ${
                  row.isAdvanced ? "border-l-2 border-l-accent" : ""
                }`}
              >
                <td className="py-2 px-1.5 sm:px-2.5 text-center font-bold">
                  <div className="inline-flex items-center gap-0.5 sm:gap-1">
                    <span
                      className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 text-[10px] sm:text-[11px] ${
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

                <td className="py-2 px-1.5 sm:px-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-card-alt border border-border p-0.5 flex items-center justify-center shrink-0">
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
                    <span className="font-display text-xs sm:text-sm font-extrabold text-white uppercase truncate max-w-[100px] sm:max-w-[190px]">
                      {row.teamTag || row.teamName}
                    </span>
                  </div>
                </td>

                <td className="py-2 px-1.5 sm:px-2 text-center font-bold whitespace-nowrap">
                  <span className="text-accent">{row.matchesWon}</span>
                  <span className="text-muted-fg mx-0.5 sm:mx-1">-</span>
                  <span className="text-red-400">{row.matchesLost}</span>
                </td>

                <td className="py-2 px-1.5 sm:px-2 text-center text-fg-dim whitespace-nowrap">
                  {row.mapsWon}-{row.mapsLost}
                </td>

                <td className="py-2 px-1.5 sm:px-2.5 text-right whitespace-nowrap">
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
    </Card>
  );
}

function GroupMatchCard({
  match,
  pick,
  isAuthenticated,
  isSaving,
  onSelectScore,
  onRequireAuth,
}: {
  match: ProjectedPickemMatch;
  pick?: PickemUserPick;
  isAuthenticated: boolean;
  isSaving: boolean;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
}) {
  const isCompleted = match.status === "completed";
  return (
    <div
      className={`border p-2.5 bg-card/80 space-y-2 ${
        match.isProjected
          ? "border-dashed border-primary/60"
          : match.isPickable
          ? "border-primary/40"
          : "border-border/70 opacity-90"
      }`}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-fg uppercase">
        <span className="truncate">
          {match.roundName || match.stageName || `MD${match.bestOf}`}
          {match.isProjected && (
            <span className="ml-1.5 text-primary font-bold">· PROJ.</span>
          )}
        </span>
        <span>
          {isCompleted
            ? `${match.scoreTeamA} : ${match.scoreTeamB}`
            : match.status === "ongoing"
            ? "AO VIVO"
            : `MD${match.bestOf}`}
        </span>
      </div>
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-5 h-5 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
            {match.teamA?.logoUrl ? (
              <AssetImage
                src={getTeamLogoUrl(match.teamA.logoUrl)}
                alt={match.teamA.name}
                fallbackLabel={match.teamA.tag || "TBD"}
                className="w-full h-full object-contain"
              />
            ) : (
              <Shield className="w-3 h-3 text-muted-fg" />
            )}
          </div>
          <span className="font-display text-sm font-extrabold text-white uppercase truncate">
            {match.teamA?.tag || match.teamA?.name || "TBD"}
          </span>
        </div>
        <span className="font-mono text-[11px] text-muted-fg">VS</span>
        <div className="flex items-center justify-end gap-2 min-w-0">
          <span className="font-display text-sm font-extrabold text-white uppercase truncate text-right">
            {match.teamB?.tag || match.teamB?.name || "TBD"}
          </span>
          <div className="w-5 h-5 bg-background border border-white/10 p-0.5 flex items-center justify-center shrink-0">
            {match.teamB?.logoUrl ? (
              <AssetImage
                src={getTeamLogoUrl(match.teamB.logoUrl)}
                alt={match.teamB.name}
                fallbackLabel={match.teamB.tag || "TBD"}
                className="w-full h-full object-contain"
              />
            ) : (
              <Shield className="w-3 h-3 text-muted-fg" />
            )}
          </div>
        </div>
      </div>

      <PickemScoreButtons
        match={match}
        pick={pick}
        isAuthenticated={isAuthenticated}
        isSaving={isSaving}
        compact
        onSelectScore={onSelectScore}
        onRequireAuth={onRequireAuth}
      />
    </div>
  );
}

function GroupMatchesSection({
  groupName,
  matches,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
  columnsClass = "grid-cols-1 md:grid-cols-2",
}: {
  groupName: string;
  matches: ProjectedPickemMatch[];
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (
    matchId: number,
    scoreA: number,
    scoreB: number,
    predictedTeamAId?: number,
    predictedTeamBId?: number
  ) => void;
  onRequireAuth: () => void;
  columnsClass?: string;
}) {
  if (matches.length === 0) return null;

  // Ordena deixando partidas abertas/futuras primeiro ou na ordem das rodadas
  const openCount = matches.filter((m) => m.isPickable).length;

  return (
    <Card padding="none" className="overflow-hidden border border-border bg-card/60">
      <div className="px-4 py-2.5 bg-card-alt/80 border-b border-border flex items-center justify-between gap-2">
        <h4 className="font-display text-base font-black text-white uppercase tracking-wide">
          Partidas — {groupName}
        </h4>
        <div className="flex items-center gap-2 font-mono text-[10px] uppercase">
          {openCount > 0 && (
            <span className="px-1.5 py-0.5 bg-primary/15 border border-primary/40 text-primary font-bold">
              {openCount} aberta(s)
            </span>
          )}
          <span className="text-muted-fg">{matches.length} partidas</span>
        </div>
      </div>

      <div className={`p-3 grid gap-2.5 ${columnsClass}`}>
        {matches.map((m) => (
          <GroupMatchCard
            key={m.id}
            match={m}
            pick={picksByMatchId.get(m.id)}
            isAuthenticated={isAuthenticated}
            isSaving={savingMatchId === m.id}
            onSelectScore={onSelectScore}
            onRequireAuth={onRequireAuth}
          />
        ))}
      </div>
    </Card>
  );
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

  const computedGroups = useMemo(() => {
    return groups.map((grp) => {
      const rawMatches = matchesByGroup.get(grp.id) ?? [];
      const projectedMatches = projectGroupMatches(grp, rawMatches, picksByMatchId);
      const { rows, isSimulated } = simulateGroupStandings(
        grp,
        projectedMatches,
        picksByMatchId
      );
      return { grp, projectedMatches, rows, isSimulated };
    });
  }, [groups, matchesByGroup, picksByMatchId]);

  if (computedGroups.length === 0) return null;

  // 1 grupo (ex.: Swiss Stage único): classificação de um lado, partidas do outro
  if (computedGroups.length === 1) {
    const { grp, projectedMatches, rows, isSimulated } = computedGroups[0];
    return (
      <div className="grid grid-cols-1 xl:grid-cols-[520px_1fr] gap-5 items-start">
        <div className="xl:sticky xl:top-4">
          <GroupStandingsCard group={grp} rows={rows} isSimulated={isSimulated} />
        </div>
        <GroupMatchesSection
          groupName={grp.name}
          matches={projectedMatches}
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
          columnsClass="grid-cols-1 md:grid-cols-2"
        />
      </div>
    );
  }

  // 2 ou mais grupos: grade de 2 colunas (1, 2 ou 3 linhas) para classificação e abaixo a lista de partidas separadas por grupo
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {computedGroups.map(({ grp, rows, isSimulated }) => (
          <GroupStandingsCard
            key={grp.id}
            group={grp}
            rows={rows}
            isSimulated={isSimulated}
          />
        ))}
      </div>

      <div className="space-y-4">
        {computedGroups.map(({ grp, projectedMatches }) => (
          <GroupMatchesSection
            key={`matches-${grp.id}`}
            groupName={grp.name}
            matches={projectedMatches}
            picksByMatchId={picksByMatchId}
            isAuthenticated={isAuthenticated}
            savingMatchId={savingMatchId}
            onSelectScore={onSelectScore}
            onRequireAuth={onRequireAuth}
            columnsClass="grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
          />
        ))}
      </div>
    </div>
  );
}
