import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, Crown, LayoutGrid, Trophy, Users } from "lucide-react";
import { useTournamentDetail } from "@/api/hooks/useTournaments";
import type { GroupStandingItem, MatchResponse, TournamentGroupItem } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import TournamentBracketTree from "@/components/tournaments/TournamentBracketTree";
import TournamentGroupStandings from "@/components/tournaments/TournamentGroupStandings";
import AssetImage from "@/components/ui/AssetImage";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";
import Skeleton from "@/components/ui/Skeleton";

function isGslSubroundText(text: string): boolean {
  const low = text.toLowerCase();
  return (
    /\([a-z]\)/.test(low) &&
    (low.includes("opening") ||
      low.includes("winner") ||
      low.includes("elimination") ||
      low.includes("decider"))
  );
}

function isPlayoffText(text: string): boolean {
  const combined = text.toLowerCase();
  if (isGslSubroundText(combined)) {
    return false;
  }
  return (
    combined.includes("upper") ||
    combined.includes("lower") ||
    combined.includes("loser") ||
    combined.includes("middle") ||
    combined.includes("quarterfinal") ||
    combined.includes("semifinal") ||
    combined.includes("round of 16") ||
    combined.includes("final") ||
    combined.includes("playoff") ||
    combined.includes("knockout") ||
    combined.includes("bracket") ||
    combined.includes("seeding") ||
    combined.includes("override")
  );
}

function isPlayoffMatch(m: MatchResponse): boolean {
  const combined = `${m.stage_name || ""} ${m.round_name || ""}`;
  // Sub-rodadas GSL (Opening/Winner's/Elimination/Decider (A..D)) pertencem sempre à Fase de Grupos,
  // mesmo quando o scraper marca bracket_type como "upper" ou "lower".
  if (isGslSubroundText(combined)) {
    return false;
  }
  if (m.bracket_type) return true;
  return isPlayoffText(combined);
}

function extractGroupKey(
  stageName?: string | null,
  roundName?: string | null,
  isSwissTournament = false
): { name: string; seq: number } {
  const combined = `${stageName || ""} ${roundName || ""}`.trim();
  const paren = combined.match(/\(([A-Za-z])\)/);
  if (paren) {
    const letter = paren[1].toUpperCase();
    return { name: `Group ${letter}`, seq: letter.charCodeAt(0) };
  }
  const grp = combined.match(/\b(?:group|grupo)\s+([A-Za-z0-9]+)\b/i);
  if (grp) {
    const tok = grp[1].charAt(0).toUpperCase() + grp[1].slice(1).toLowerCase();
    return { name: `Group ${tok}`, seq: tok.charCodeAt(0) };
  }
  const low = combined.toLowerCase();
  if (low.includes("alpha")) return { name: "Group Alpha", seq: 1 };
  if (low.includes("omega")) return { name: "Group Omega", seq: 2 };
  if (isSwissTournament || low.includes("swiss") || /\([0-9]-[0-9]\)/.test(combined)) {
    return { name: "Swiss Stage", seq: 1 };
  }
  return { name: "Group Stage", seq: 1 };
}

function consolidateGroupStandingsFromMatches(matches: MatchResponse[]): TournamentGroupItem[] {
  const buckets = new Map<string, { seq: number; stageId: number; matches: MatchResponse[] }>();
  const isSwissTournament = matches.some((m) => {
    const combined = `${m.stage_name || ""} ${m.round_name || ""}`;
    return combined.toLowerCase().includes("swiss") || /\([0-9]-[0-9]\)/.test(combined);
  });

  for (const m of matches) {
    if (isPlayoffMatch(m)) continue;
    const { name, seq } = extractGroupKey(m.stage_name, m.round_name, isSwissTournament);
    const existing = buckets.get(name);
    if (existing) {
      existing.matches.push(m);
    } else {
      buckets.set(name, { seq, stageId: m.stage_id ?? 0, matches: [m] });
    }
  }

  const ordered = Array.from(buckets.entries()).sort((a, b) =>
    a[1].seq !== b[1].seq ? a[1].seq - b[1].seq : a[0].localeCompare(b[0])
  );

  return ordered.map(([groupName, bucket], grpIdx) => {
    const acc = new Map<
      number,
      {
        team: NonNullable<MatchResponse["team_a"]>;
        mp: number;
        mw: number;
        ml: number;
        mapW: number;
        mapL: number;
        rw: number;
        rl: number;
      }
    >();

    for (const m of bucket.matches) {
      const isCompleted = ["completed", "complete", "finished"].includes((m.status || "").toLowerCase());
      const sides: Array<{ side: "a" | "b"; team: MatchResponse["team_a"] }> = [
        { side: "a", team: m.team_a },
        { side: "b", team: m.team_b },
      ];
      for (const { side, team } of sides) {
        if (!team) continue;
        let rec = acc.get(team.id);
        if (!rec) {
          rec = { team, mp: 0, mw: 0, ml: 0, mapW: 0, mapL: 0, rw: 0, rl: 0 };
          acc.set(team.id, rec);
        }
        if (isCompleted) {
          rec.mp += 1;
          const sf = (side === "a" ? m.score_team_a : m.score_team_b) ?? 0;
          const sa = (side === "a" ? m.score_team_b : m.score_team_a) ?? 0;
          rec.mapW += sf;
          rec.mapL += sa;
          const won = m.winner_team_id === team.id || sf > sa;
          if (won) rec.mw += 1;
          else rec.ml += 1;
          for (const mm of m.maps || []) {
            const rw = (side === "a" ? mm.score_team_a : mm.score_team_b) ?? 0;
            const rl = (side === "a" ? mm.score_team_b : mm.score_team_a) ?? 0;
            rec.rw += rw;
            rec.rl += rl;
          }
        }
      }
    }

    const sortedRows = Array.from(acc.values()).sort((a, b) => {
      if (b.mw !== a.mw) return b.mw - a.mw;
      if (a.ml !== b.ml) return a.ml - b.ml;
      const bMapDiff = b.mapW - b.mapL;
      const aMapDiff = a.mapW - a.mapL;
      if (bMapDiff !== aMapDiff) return bMapDiff - aMapDiff;
      const bRd = b.rw - b.rl;
      const aRd = a.rw - a.rl;
      if (bRd !== aRd) return bRd - aRd;
      return a.team.name.localeCompare(b.team.name);
    });

    const advCutoff = Math.max(1, Math.floor(sortedRows.length / 2));
    const standings: GroupStandingItem[] = sortedRows.map((rec, idx) => ({
      rank: idx + 1,
      team_id: rec.team.id,
      team_vlr_id: rec.team.vlr_id ?? null,
      team_name: rec.team.name,
      team_tag: rec.team.tag ?? null,
      team_logo_url: rec.team.logo_url ?? null,
      matches_played: rec.mp,
      matches_won: rec.mw,
      matches_lost: rec.ml,
      matches_tied: 0,
      maps_won: rec.mapW,
      maps_lost: rec.mapL,
      rounds_won: rec.rw,
      rounds_lost: rec.rl,
      round_differential: rec.rw - rec.rl,
      points: rec.mw,
      is_advanced: idx + 1 <= advCutoff,
      advancement_dest: null,
    }));

    return {
      id: 100000 + grpIdx + 1,
      stage_id: bucket.stageId,
      stage_name: "Group Stage",
      name: groupName,
      sequence: grpIdx + 1,
      standings,
    };
  });
}

export default function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useLanguage();
  const [phaseView, setPhaseView] = useState<"playoffs" | "groups">("playoffs");

  const { data: tournament, isLoading } = useTournamentDetail(id);

  const groups = useMemo(() => {
    const rawGroups = tournament?.groups || [];
    const matches = tournament?.matches || [];

    // Remove qualquer tabela que represente etapa de Playoffs
    const nonPlayoffGroups = rawGroups.filter(
      (g) => !isPlayoffText(`${g.stage_name || ""} ${g.name || ""}`)
    );

    // Se vieram sub-etapas GSL soltas (Opening (A), Winner's (A), etc.) ou vazio com jogos de grupo,
    // consolida em Group A..D diretamente pelas partidas do torneio.
    const hasGslSubrounds = nonPlayoffGroups.some((g) =>
      isGslSubroundText(`${g.stage_name || ""} ${g.name || ""}`)
    );
    if (hasGslSubrounds || nonPlayoffGroups.length === 0) {
      const consolidated = consolidateGroupStandingsFromMatches(matches);
      if (consolidated.length > 0) return consolidated;
    }

    return [...nonPlayoffGroups].sort((a, b) => a.name.localeCompare(b.name));
  }, [tournament?.groups, tournament?.matches]);

  const bracketMatches = useMemo(() => {
    if (!tournament?.matches) return [];
    const playoffOnly = tournament.matches.filter(isPlayoffMatch);
    // Se nenhuma partida tiver marcador de playoff e não houver grupos, exibe todas na bracket
    if (playoffOnly.length === 0 && groups.length === 0) {
      return tournament.matches;
    }
    return playoffOnly;
  }, [tournament?.matches, groups.length]);

  const hasGroups = groups.length > 0;
  const hasBrackets = bracketMatches.length > 0;
  const activeTab: "playoffs" | "groups" =
    phaseView === "groups" && hasGroups ? "groups" : hasBrackets ? "playoffs" : "groups";

  const showBrackets = hasBrackets && activeTab === "playoffs";
  const showGroups = hasGroups && activeTab === "groups";

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6 py-6 pb-12 fade-in">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
        <AlertCircle className="w-12 h-12 text-primary" />
        <h2 className="font-display text-3xl font-black text-white uppercase">
          {t.common.notFoundTitle}
        </h2>
        <Link
          to="/tournaments"
          className="clip-btn bg-[var(--color-primary-btn)] text-white font-display text-xs font-bold px-5 py-2 uppercase tracking-wider no-underline"
        >
          {t.players.backToList}
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7 pb-16 fade-in">
      <div>
        <Link
          to="/tournaments"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-fg hover:text-white uppercase tracking-wider no-underline"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-primary" />
          <span>{t.nav.tournaments}</span>
        </Link>
      </div>

      {/* Tournament Hero Card */}
      <Card
        variant="accent"
        padding="lg"
        className="shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] flex flex-col md:flex-row md:items-center justify-between gap-6"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="primary">{tournament.region || "VCT"}</Badge>
            {tournament.year && <Badge variant="neutral">{tournament.year}</Badge>}
            <span className="font-mono text-xs text-muted-fg uppercase">
              {tournament.matches.length} {t.hero.matches.toLowerCase()}
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-white uppercase tracking-wide leading-none">
            {tournament.name}
          </h1>
        </div>

        {tournament.champion_team && (
          <Link
            to={`/teams/${tournament.champion_team.vlr_id || tournament.champion_team.id}`}
            className="clip-card bg-amber-500/10 border border-amber-500/40 px-4 py-3 flex items-center gap-3 no-underline group transition-colors hover:border-amber-400"
          >
            <div className="w-11 h-11 clip-badge bg-card-alt border border-amber-500/30 p-1.5 flex items-center justify-center flex-shrink-0">
              <AssetImage
                src={
                  tournament.champion_team.logo_url
                    ? getTeamLogoUrl(tournament.champion_team.logo_url)
                    : null
                }
                alt={tournament.champion_team.name}
                fallbackLabel={tournament.champion_team.tag || "W"}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase text-amber-300">
                <Crown className="w-3 h-3" />
                {t.vct.championLabel}
              </div>
              <div className="font-display text-xl font-black text-white uppercase group-hover:text-amber-300 transition-colors leading-none mt-0.5">
                {tournament.champion_team.name}
              </div>
            </div>
          </Link>
        )}
      </Card>

      {/* Clean Phase Tabs: Playoffs (Bracket) | Fase de Grupos & Classificação */}
      {hasGroups && hasBrackets && (
        <div className="flex items-center gap-2 flex-wrap pb-2 border-b border-border">
          {(
            [
              { id: "playoffs", label: "Playoffs (Bracket)" },
              { id: "groups", label: t.vct.groupsStandingsLabel },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPhaseView(tab.id)}
              className={`clip-btn px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                activeTab === tab.id
                  ? "bg-[var(--color-primary-btn)] text-white"
                  : "bg-card-alt border border-border text-fg-dim hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* 1. Playoffs: Bracket Tree Only */}
      {showBrackets && (
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
              {t.vct.bracketsLabel}
            </h2>
          </div>
          <TournamentBracketTree matches={bracketMatches} />
        </section>
      )}

      {/* 2. Group Stage: Consolidated Standings Tables Only (Rank + W/L) */}
      {showGroups && (
        <section className="flex flex-col gap-3.5">
          <div className="flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-accent" />
            <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
              {t.vct.groupsStandingsLabel}
            </h2>
          </div>
          <TournamentGroupStandings groups={groups} />
        </section>
      )}

      {/* Fallback caso o torneio ainda não tenha grupos nem bracket */}
      {!hasGroups && !hasBrackets && tournament.participating_teams.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            <h2 className="font-display text-2xl font-black text-white uppercase tracking-wide">
              {t.vct.participantsLabel}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {tournament.participating_teams.map((tm, idx) => (
              <Link
                key={tm.team_id}
                to={`/teams/${tm.vlr_id || tm.team_id}`}
                className="clip-card bg-card border border-border hover:border-border-red p-3.5 flex items-center justify-between gap-3 no-underline group transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold text-muted-fg w-5 tabular-nums">
                    #{idx + 1}
                  </span>
                  <div className="w-8 h-8 clip-badge bg-card-alt border border-border p-1 flex items-center justify-center flex-shrink-0">
                    <AssetImage
                      src={tm.logo_url ? getTeamLogoUrl(tm.logo_url) : null}
                      alt={tm.name}
                      fallbackLabel={tm.tag || tm.name.slice(0, 3)}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="font-display text-base font-extrabold text-white uppercase truncate group-hover:text-primary transition-colors">
                    {tm.name}
                  </span>
                </div>

                <div className="font-mono text-xs tabular-nums text-right flex-shrink-0">
                  <span className="text-accent font-bold">{tm.wins}W</span>
                  <span className="text-muted-fg mx-1">-</span>
                  <span className="text-red-400 font-bold">{tm.losses}L</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
