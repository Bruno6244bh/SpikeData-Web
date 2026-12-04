import type {
  PickemGroup,
  PickemMatchDetail,
  PickemTeam,
  PickemUserPick,
} from "@/types/arena";
import vctRuleset from "@/config/vct_ruleset.json";

export interface ProjectedPickemMatch extends PickemMatchDetail {
  isProjected?: boolean;
}

export interface BracketColumn {
  key: string;
  label: string;
  order: number;
  matches: ProjectedPickemMatch[];
}

export function classifyBracketSection(
  m: PickemMatchDetail
): "upper" | "middle" | "lower" | "grand_final" {
  const bt = (m.bracketType || "").toLowerCase();
  const rn = `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase();
  if (bt === "grand_final" || rn.includes("grand final")) return "grand_final";
  if (bt === "middle" || rn.includes("middle") || rn.includes("mid bracket")) return "middle";
  if (bt === "lower" || rn.includes("lower") || rn.includes("loser")) return "lower";
  return "upper";
}

export function inferRoundOrder(label: string, explicitOrder?: number | null): number {
  if (explicitOrder != null && explicitOrder > 0) return explicitOrder;
  const low = label.toLowerCase();
  if (low.includes("grand final")) return 90;
  if (
    low.includes("upper final") ||
    low.includes("lower final") ||
    low.includes("upper bracket final") ||
    low.includes("lower bracket final") ||
    low.includes("ub final") ||
    low.includes("lb final") ||
    low.includes("consolidation final") ||
    low === "final"
  ) {
    return 70;
  }
  if (low.includes("semifinal") || low.includes("semi-final")) return 50;
  if (low.includes("quarterfinal") || low.includes("quarter-final")) return 30;
  if (low.includes("round of 16") || low.includes("ro16")) return 15;
  if (low.includes("round of 32") || low.includes("ro32")) return 5;
  const rMatch = low.match(/round\s*(\d+)/);
  if (rMatch) return Number(rMatch[1]) * 10;
  return 40;
}

function normalizeBracketLabel(m: PickemMatchDetail): string {
  const raw = m.roundName || m.stageName || "Round";
  return raw.replace(/^playoffs\s*[-–:]\s*/i, "").trim() || raw;
}

export function buildRawColumns(matches: ProjectedPickemMatch[]): BracketColumn[] {
  const byRound = new Map<
    string,
    { label: string; order: number; matches: ProjectedPickemMatch[] }
  >();
  for (const m of matches) {
    const label = normalizeBracketLabel(m);
    const order = inferRoundOrder(label, m.roundOrder);
    const key = label.toLowerCase();
    if (!byRound.has(key)) {
      byRound.set(key, { label, order, matches: [] });
    }
    byRound.get(key)!.matches.push(m);
  }
  const cols = Array.from(byRound.entries()).map(([key, val]) => ({
    key,
    label: val.label,
    order: val.order,
    matches: val.matches.sort(
      (a, b) => (a.bracketPosition ?? a.id) - (b.bracketPosition ?? b.id)
    ),
  }));
  cols.sort((a, b) => a.order - b.order);
  return cols;
}

function getEffectiveWinnerAndLoser(
  m: ProjectedPickemMatch,
  picksByMatchId: Map<number, PickemUserPick>
): { winner: PickemTeam | null; loser: PickemTeam | null } {
  const isCompleted =
    m.status === "completed" ||
    (m.winnerTeamId != null && m.status !== "ongoing");

  if (isCompleted) {
    if (m.winnerTeamId != null) {
      if (m.teamA?.id === m.winnerTeamId) return { winner: m.teamA, loser: m.teamB ?? null };
      if (m.teamB?.id === m.winnerTeamId) return { winner: m.teamB, loser: m.teamA ?? null };
    }
    if (m.scoreTeamA > m.scoreTeamB) return { winner: m.teamA ?? null, loser: m.teamB ?? null };
    if (m.scoreTeamB > m.scoreTeamA) return { winner: m.teamB ?? null, loser: m.teamA ?? null };
  }

  const pick = picksByMatchId.get(m.id);
  if (pick && m.teamA && m.teamB) {
    if (pick.predictedWinnerTeamId === m.teamA.id) {
      return { winner: m.teamA, loser: m.teamB };
    }
    if (pick.predictedWinnerTeamId === m.teamB.id) {
      return { winner: m.teamB, loser: m.teamA };
    }
  }
  return { winner: null, loser: null };
}

function assignSlot(
  target: ProjectedPickemMatch,
  team: PickemTeam | null,
  preferredSlot?: "A" | "B"
) {
  if (!team) return;
  if (target.teamA?.id === team.id || target.teamB?.id === team.id) return;

  if (preferredSlot === "A") {
    if (!target.teamA) target.teamA = team;
    else if (!target.teamB) target.teamB = team;
    return;
  }
  if (preferredSlot === "B") {
    if (!target.teamB) target.teamB = team;
    else if (!target.teamA) target.teamA = team;
    return;
  }
  if (!target.teamA) target.teamA = team;
  else if (!target.teamB) target.teamB = team;
}

/**
 * Propaga vencedores e perdedores reais ou palpitados por toda a bracket de Playoffs,
 * preenchendo os confrontos futuros (TBD) e liberando-os para palpite na hora.
 */
function resolveEffectiveBestOf(m: PickemMatchDetail): number {
  const combined = `${m.stageName || ""} ${m.roundName || ""} ${m.bracketType || ""}`.toLowerCase();
  const { lower_final, grand_final, default: defaultBo } = vctRuleset.playoffs.best_of_overrides;
  if ((m.bracketType || "").toLowerCase() === "grand_final" || combined.includes("grand final")) {
    return Math.max(grand_final, m.bestOf || grand_final);
  }
  if (
    combined.includes("lower final") ||
    combined.includes("lower bracket final") ||
    combined.includes("lb final") ||
    combined.includes("consolidation final")
  ) {
    return Math.max(lower_final, m.bestOf || lower_final);
  }
  return Math.max(1, m.bestOf || defaultBo);
}

export function projectPlayoffBracket(
  matches: PickemMatchDetail[],
  picksByMatchId: Map<number, PickemUserPick>
): {
  upperCols: BracketColumn[];
  middleCols: BracketColumn[];
  lowerCols: BracketColumn[];
  grandFinalMatches: ProjectedPickemMatch[];
  projectedById: Map<number, ProjectedPickemMatch>;
} {
  const cloned: ProjectedPickemMatch[] = matches.map((m) => ({
    ...m,
    bestOf: resolveEffectiveBestOf(m),
    isProjected: false,
  }));
  const byId = new Map<number, ProjectedPickemMatch>(cloned.map((m) => [m.id, m]));

  const upper: ProjectedPickemMatch[] = [];
  const middle: ProjectedPickemMatch[] = [];
  const lower: ProjectedPickemMatch[] = [];
  const gf: ProjectedPickemMatch[] = [];

  for (const m of cloned) {
    const sec = classifyBracketSection(m);
    if (sec === "grand_final") gf.push(m);
    else if (sec === "middle") middle.push(m);
    else if (sec === "lower") lower.push(m);
    else upper.push(m);
  }

  const upperCols = buildRawColumns(upper);
  const middleCols = buildRawColumns(middle);
  const lowerCols = buildRawColumns(lower);
  const dropSlot = vctRuleset.playoffs.slot_convention.drop_slot as "A" | "B";
  const advanceSlot = vctRuleset.playoffs.slot_convention.advance_slot as "A" | "B";

  const hasCompleteWinnerLinks = (colMatches: ProjectedPickemMatch[]) => {
    if (colMatches.length === 0) return false;
    const counts = new Map<number, number>();
    for (const m of colMatches) {
      if (!m.winnerNextMatchId || !byId.has(m.winnerNextMatchId)) return false;
      const nextCount = (counts.get(m.winnerNextMatchId) ?? 0) + 1;
      if (nextCount > 2) return false;
      counts.set(m.winnerNextMatchId, nextCount);
    }
    return true;
  };

  const hasCompleteLoserLinks = (colMatches: ProjectedPickemMatch[]) => {
    if (colMatches.length === 0) return false;
    const counts = new Map<number, number>();
    for (const m of colMatches) {
      if (!m.loserNextMatchId || !byId.has(m.loserNextMatchId)) return false;
      const nextCount = (counts.get(m.loserNextMatchId) ?? 0) + 1;
      if (nextCount > 2) return false;
      counts.set(m.loserNextMatchId, nextCount);
    }
    return true;
  };

  const propagateFromMatch = (
    m: ProjectedPickemMatch,
    useDbWinnerLink: boolean,
    useDbLoserLink: boolean,
    winnerTarget?: { match: ProjectedPickemMatch; slot?: "A" | "B" },
    loserTarget?: { match: ProjectedPickemMatch; slot?: "A" | "B" }
  ) => {
    const { winner, loser } = getEffectiveWinnerAndLoser(m, picksByMatchId);
    if (winner) {
      if (useDbWinnerLink && m.winnerNextMatchId && byId.has(m.winnerNextMatchId)) {
        assignSlot(byId.get(m.winnerNextMatchId)!, winner, winnerTarget?.slot);
      } else if (winnerTarget) {
        assignSlot(winnerTarget.match, winner, winnerTarget.slot);
      }
    }
    if (loser) {
      if (useDbLoserLink && m.loserNextMatchId && byId.has(m.loserNextMatchId)) {
        assignSlot(byId.get(m.loserNextMatchId)!, loser, loserTarget?.slot);
      } else if (loserTarget) {
        assignSlot(loserTarget.match, loser, loserTarget.slot);
      }
    }
  };

  // 1. Upper Bracket -> Next Upper Round / Grand Final + Drop-downs (Middle ou Lower)
  const dropTargetCols = middleCols.length > 0 ? middleCols : lowerCols;
  const usedDropCols = new Set<number>();
  for (let cIdx = 0; cIdx < upperCols.length; cIdx++) {
    const col = upperCols[cIdx];
    const nextUpperCol = upperCols[cIdx + 1];

    let dropCol: BracketColumn | undefined;
    if (dropTargetCols.length > 0) {
      if (cIdx === 0) {
        dropCol = dropTargetCols[0];
        usedDropCols.add(0);
      } else if (cIdx === upperCols.length - 1) {
        const lastIdx = dropTargetCols.length - 1;
        dropCol = dropTargetCols[lastIdx];
        usedDropCols.add(lastIdx);
      } else {
        let matchedIdx = -1;
        for (let j = 1; j < dropTargetCols.length - 1; j++) {
          if (!usedDropCols.has(j) && dropTargetCols[j].matches.length === col.matches.length) {
            matchedIdx = j;
            break;
          }
        }
        if (matchedIdx === -1) {
          matchedIdx = Math.min(cIdx, dropTargetCols.length - 1);
        }
        usedDropCols.add(matchedIdx);
        dropCol = dropTargetCols[matchedIdx];
      }
    }

    const useDbW = hasCompleteWinnerLinks(col.matches);
    const useDbL = hasCompleteLoserLinks(col.matches);

    col.matches.forEach((m, mIdx) => {
      let winnerTarget: { match: ProjectedPickemMatch; slot?: "A" | "B" } | undefined;
      if (nextUpperCol && nextUpperCol.matches.length > 0) {
        if (nextUpperCol.matches.length === col.matches.length) {
          winnerTarget = { match: nextUpperCol.matches[mIdx], slot: advanceSlot };
        } else {
          const targetIdx = Math.min(
            Math.floor(mIdx / 2),
            nextUpperCol.matches.length - 1
          );
          winnerTarget = {
            match: nextUpperCol.matches[targetIdx],
            slot: mIdx % 2 === 0 ? "A" : "B",
          };
        }
      } else if (gf.length > 0) {
        winnerTarget = { match: gf[0], slot: "A" };
      }

      let loserTarget: { match: ProjectedPickemMatch; slot?: "A" | "B" } | undefined;
      if (dropCol && dropCol.matches.length > 0) {
        if (dropCol.matches.length === col.matches.length) {
          // Para rounds intermediários (ex.: USF -> LR2), cruza os perdedores para evitar rematch imediato
          const targetIdx =
            vctRuleset.playoffs.bracket_flip_on_drop && cIdx > 0 && cIdx < upperCols.length - 1
              ? col.matches.length - 1 - mIdx
              : mIdx;
          loserTarget = { match: dropCol.matches[targetIdx], slot: dropSlot };
        } else {
          const targetIdx = Math.min(
            Math.floor(mIdx / 2),
            dropCol.matches.length - 1
          );
          loserTarget = {
            match: dropCol.matches[targetIdx],
            slot: mIdx % 2 === 0 ? "A" : "B",
          };
        }
      }

      propagateFromMatch(m, useDbW, useDbL, winnerTarget, loserTarget);
    });
  }

  // 2. Middle Bracket (Eliminação Tripla) -> Next Middle Round + Drop-downs para Lower Bracket
  for (let cIdx = 0; cIdx < middleCols.length; cIdx++) {
    const col = middleCols[cIdx];
    const nextMiddleCol = middleCols[cIdx + 1];
    const dropLowerCol = lowerCols[Math.min(cIdx, Math.max(0, lowerCols.length - 1))];
    const useDbW = hasCompleteWinnerLinks(col.matches);
    const useDbL = hasCompleteLoserLinks(col.matches);

    col.matches.forEach((m, mIdx) => {
      let winnerTarget: { match: ProjectedPickemMatch; slot?: "A" | "B" } | undefined;
      if (nextMiddleCol && nextMiddleCol.matches.length > 0) {
        if (nextMiddleCol.matches.length === col.matches.length) {
          winnerTarget = { match: nextMiddleCol.matches[mIdx], slot: advanceSlot };
        } else {
          const targetIdx = Math.min(Math.floor(mIdx / 2), nextMiddleCol.matches.length - 1);
          winnerTarget = {
            match: nextMiddleCol.matches[targetIdx],
            slot: mIdx % 2 === 0 ? "A" : "B",
          };
        }
      } else if (gf.length > 0) {
        winnerTarget = { match: gf[0], slot: "B" };
      }

      let loserTarget: { match: ProjectedPickemMatch; slot?: "A" | "B" } | undefined;
      if (dropLowerCol && dropLowerCol.matches.length > 0) {
        const targetIdx = Math.min(mIdx, dropLowerCol.matches.length - 1);
        loserTarget = { match: dropLowerCol.matches[targetIdx], slot: dropSlot };
      }

      propagateFromMatch(m, useDbW, useDbL, winnerTarget, loserTarget);
    });
  }

  // 3. Lower Bracket -> Next Lower Round -> Grand Final
  for (let cIdx = 0; cIdx < lowerCols.length; cIdx++) {
    const col = lowerCols[cIdx];
    const nextLowerCol = lowerCols[cIdx + 1];

    const useDbW = hasCompleteWinnerLinks(col.matches);

    col.matches.forEach((m, mIdx) => {
      let winnerTarget: { match: ProjectedPickemMatch; slot?: "A" | "B" } | undefined;
      if (nextLowerCol && nextLowerCol.matches.length > 0) {
        if (nextLowerCol.matches.length === col.matches.length) {
          winnerTarget = { match: nextLowerCol.matches[mIdx], slot: advanceSlot };
        } else {
          const targetIdx = Math.min(
            Math.floor(mIdx / 2),
            nextLowerCol.matches.length - 1
          );
          winnerTarget = {
            match: nextLowerCol.matches[targetIdx],
            slot: mIdx % 2 === 0 ? "A" : "B",
          };
        }
      } else if (gf.length > 0) {
        winnerTarget = { match: gf[0], slot: "B" };
      }

      propagateFromMatch(m, useDbW, false, winnerTarget, undefined);
    });
  }

  // 4. Libera confrontos projetados (que tinham lockReason === "tbd") quando ambos os times foram preenchidos
  for (const m of cloned) {
    if (
      !m.isPickable &&
      m.lockReason === "tbd" &&
      m.teamA &&
      m.teamB &&
      m.teamA.id !== m.teamB.id
    ) {
      m.isPickable = true;
      m.isProjected = true;
    }
  }

  // Anexa Grand Final ao final da Upper Bracket quando houver Upper Bracket (padrão visual)
  if (gf.length > 0 && upperCols.length > 0) {
    upperCols.push({
      key: "grand-final",
      label: "Grand Final",
      order: 999,
      matches: gf,
    });
  }

  return {
    upperCols,
    middleCols,
    lowerCols,
    grandFinalMatches: upperCols.length === 0 ? gf : [],
    projectedById: byId,
  };
}

function swissPairKey(aId: number, bId: number): string {
  return aId < bId ? `${aId}-${bId}` : `${bId}-${aId}`;
}

function pairWithoutRematches(
  pool: PickemTeam[],
  playedPairs: Set<string>
): Array<[PickemTeam, PickemTeam]> {
  if (pool.length < 2) return [];
  const solve = (remaining: PickemTeam[]): Array<[PickemTeam, PickemTeam]> | null => {
    if (remaining.length < 2) return [];
    const [first, ...rest] = remaining;
    for (let i = 0; i < rest.length; i++) {
      const candidate = rest[i];
      if (playedPairs.has(swissPairKey(first.id, candidate.id))) continue;
      const nextRemaining = rest.filter((_, idx) => idx !== i);
      const sub = solve(nextRemaining);
      if (sub !== null) {
        return [[first, candidate], ...sub];
      }
    }
    return null;
  };

  const valid = solve(pool);
  if (valid !== null) return valid;

  // Fallback apenas se for matematicamente impossível evitar revanche
  const fallback: Array<[PickemTeam, PickemTeam]> = [];
  for (let i = 0; i + 1 < pool.length; i += 2) {
    fallback.push([pool[i], pool[i + 1]]);
  }
  return fallback;
}

function parseSwissRecord(label: string): { w: number; l: number } | null {
  const m = label.match(/\((\d+)-(\d+)\)/);
  if (!m) return null;
  return { w: Number(m[1]), l: Number(m[2]) };
}

function parseRoundNumber(label: string): number {
  const m = label.match(/round\s*(\d+)/i);
  return m ? Number(m[1]) : 99;
}

/**
 * Projeta confrontos futuros na Fase de Grupos (GSL e Swiss Stage) a partir dos palpites do usuário.
 */
export function projectGroupMatches(
  group: PickemGroup,
  groupMatches: PickemMatchDetail[],
  picksByMatchId: Map<number, PickemUserPick>
): ProjectedPickemMatch[] {
  const cloned: ProjectedPickemMatch[] = groupMatches.map((m) => ({
    ...m,
    isProjected: false,
  }));
  const byId = new Map<number, ProjectedPickemMatch>(cloned.map((m) => [m.id, m]));

  // Coleta todos os times conhecidos do grupo
  const teamById = new Map<number, PickemTeam>();
  for (const row of group.standings ?? []) {
    teamById.set(row.teamId, {
      id: row.teamId,
      name: row.teamName,
      tag: row.teamTag,
      logoUrl: row.teamLogoUrl,
    });
  }
  for (const m of cloned) {
    if (m.teamA) teamById.set(m.teamA.id, m.teamA);
    if (m.teamB) teamById.set(m.teamB.id, m.teamB);
  }

  // 1. Propagação direta por winnerNextMatchId / loserNextMatchId (e GSL por nome)
  const sortedForGsl = [...cloned].sort(
    (a, b) => (a.roundOrder ?? 0) - (b.roundOrder ?? 0) || a.id - b.id
  );
  const openingMatches = sortedForGsl.filter((m) =>
    `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase().includes("opening")
  );
  const winnersMatch = sortedForGsl.find((m) =>
    `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase().includes("winner")
  );
  const elimMatch = sortedForGsl.find((m) =>
    `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase().includes("elimination")
  );
  const deciderMatch = sortedForGsl.find((m) =>
    `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase().includes("decider")
  );

  for (const m of sortedForGsl) {
    const { winner, loser } = getEffectiveWinnerAndLoser(m, picksByMatchId);
    if (winner && m.winnerNextMatchId && byId.has(m.winnerNextMatchId)) {
      assignSlot(byId.get(m.winnerNextMatchId)!, winner);
    }
    if (loser && m.loserNextMatchId && byId.has(m.loserNextMatchId)) {
      assignSlot(byId.get(m.loserNextMatchId)!, loser);
    }
  }

  if (openingMatches.length === 2 && (winnersMatch || elimMatch)) {
    openingMatches.forEach((op, idx) => {
      const { winner, loser } = getEffectiveWinnerAndLoser(op, picksByMatchId);
      if (winnersMatch && winner) assignSlot(winnersMatch, winner, idx === 0 ? "A" : "B");
      if (elimMatch && loser) assignSlot(elimMatch, loser, idx === 0 ? "A" : "B");
    });
    if (deciderMatch) {
      if (winnersMatch) {
        const { loser } = getEffectiveWinnerAndLoser(winnersMatch, picksByMatchId);
        if (loser) assignSlot(deciderMatch, loser, "A");
      }
      if (elimMatch) {
        const { winner } = getEffectiveWinnerAndLoser(elimMatch, picksByMatchId);
        if (winner) assignSlot(deciderMatch, winner, "B");
      }
    }
  }

  // 2. Propagação Swiss Stage (1-0 vs 1-0, 0-1 vs 0-1, 1-1 vs 1-1, etc.)
  const hasSwissRounds = cloned.some((m) =>
    Boolean(parseSwissRecord(`${m.roundName || ""} ${m.stageName || ""}`))
  );
  if (hasSwissRounds) {
    const byRound = [...cloned].sort((a, b) => {
      const ra = parseRoundNumber(`${a.roundName || ""} ${a.stageName || ""}`);
      const rb = parseRoundNumber(`${b.roundName || ""} ${b.stageName || ""}`);
      if (ra !== rb) return ra - rb;
      return (a.roundOrder ?? 0) - (b.roundOrder ?? 0) || a.id - b.id;
    });

    const recordByTeam = new Map<number, { w: number; l: number }>();
    for (const tid of teamById.keys()) {
      recordByTeam.set(tid, { w: 0, l: 0 });
    }

    // Agrupa partidas por número de round para processar round a round
    const roundsMap = new Map<number, ProjectedPickemMatch[]>();
    for (const m of byRound) {
      const rNum = parseRoundNumber(`${m.roundName || ""} ${m.stageName || ""}`);
      if (!roundsMap.has(rNum)) roundsMap.set(rNum, []);
      roundsMap.get(rNum)!.push(m);
    }

    const roundNums = Array.from(roundsMap.keys()).sort((a, b) => a - b);
    const playedPairs = new Set<string>();
    const enforceNoRematch = vctRuleset.swiss.eight_team.rematch_protection;

    for (const rNum of roundNums) {
      const rMatches = roundsMap.get(rNum)!;

      // Times já alocados neste round (reais ou já preenchidos)
      const usedInRound = new Set<number>();
      for (const m of rMatches) {
        if (m.teamA) usedInRound.add(m.teamA.id);
        if (m.teamB) usedInRound.add(m.teamB.id);
      }

      // Agrupa partidas TBD deste round por record (W-L) para parear com trava de revanche
      const tbdByRecord = new Map<string, ProjectedPickemMatch[]>();
      for (const m of rMatches) {
        if (m.teamA && m.teamB) continue;
        const rec = parseSwissRecord(`${m.roundName || ""} ${m.stageName || ""}`);
        if (!rec) continue;
        const key = `${rec.w}-${rec.l}`;
        if (!tbdByRecord.has(key)) tbdByRecord.set(key, []);
        tbdByRecord.get(key)!.push(m);
      }

      for (const [recKey, tbdMatches] of tbdByRecord.entries()) {
        const [wStr, lStr] = recKey.split("-");
        const w = Number(wStr);
        const l = Number(lStr);
        const eligible = Array.from(teamById.values()).filter((t) => {
          if (usedInRound.has(t.id)) return false;
          const tr = recordByTeam.get(t.id);
          return tr && tr.w === w && tr.l === l;
        });

        const pairs = enforceNoRematch
          ? pairWithoutRematches(eligible, playedPairs)
          : pairWithoutRematches(eligible, new Set());

        for (const m of tbdMatches) {
          if (!m.teamA && !m.teamB && pairs.length > 0) {
            const [tA, tB] = pairs.shift()!;
            m.teamA = tA;
            m.teamB = tB;
            usedInRound.add(tA.id);
            usedInRound.add(tB.id);
          }
        }
      }

      // Atualiza W-L e histórico de confrontos após processar todas as partidas deste round
      for (const m of rMatches) {
        if (m.teamA && m.teamB) {
          playedPairs.add(swissPairKey(m.teamA.id, m.teamB.id));
        }
        const { winner, loser } = getEffectiveWinnerAndLoser(m, picksByMatchId);
        if (winner && recordByTeam.has(winner.id)) {
          recordByTeam.get(winner.id)!.w += 1;
        }
        if (loser && recordByTeam.has(loser.id)) {
          recordByTeam.get(loser.id)!.l += 1;
        }
      }
    }
  }

  for (const m of cloned) {
    if (
      !m.isPickable &&
      m.lockReason === "tbd" &&
      m.teamA &&
      m.teamB &&
      m.teamA.id !== m.teamB.id
    ) {
      m.isPickable = true;
      m.isProjected = true;
    }
  }

  return cloned;
}
