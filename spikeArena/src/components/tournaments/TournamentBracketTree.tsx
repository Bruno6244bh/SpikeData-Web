import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Shield, Trophy } from "lucide-react";
import type { MatchResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";

interface BracketColumn {
  key: string;
  label: string;
  order: number;
  matches: MatchResponse[];
}

function classifyBracketSection(m: MatchResponse): "upper" | "middle" | "lower" | "grand_final" {
  const bt = (m.bracket_type || "").toLowerCase();
  const rn = `${m.round_name || ""} ${m.stage_name || ""}`.toLowerCase();

  if (bt === "grand_final" || rn.includes("grand final")) return "grand_final";
  if (bt === "middle" || rn.includes("middle") || rn.includes("mid bracket")) return "middle";
  if (bt === "lower" || rn.includes("lower") || rn.includes("loser")) return "lower";
  return "upper";
}

function inferRoundOrder(label: string, explicitOrder?: number | null): number {
  if (explicitOrder != null && explicitOrder > 0) return explicitOrder;
  const low = label.toLowerCase();
  if (low.includes("grand final")) return 90;
  if (low.includes("upper final") || low.includes("lower final") || low === "final") return 70;
  if (low.includes("semifinal") || low.includes("semi-final")) return 50;
  if (low.includes("quarterfinal") || low.includes("quarter-final")) return 30;
  const rMatch = low.match(/round\s*(\d+)/);
  if (rMatch) return Number(rMatch[1]) * 10;
  return 40;
}

function buildColumns(matches: MatchResponse[]): BracketColumn[] {
  const byRound = new Map<string, { label: string; order: number; matches: MatchResponse[] }>();

  for (const m of matches) {
    const label = m.round_name || m.stage_name || "Round";
    const order = inferRoundOrder(label, m.round_order);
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
      (a, b) => (a.bracket_position ?? a.id) - (b.bracket_position ?? b.id)
    ),
  }));

  cols.sort((a, b) => a.order - b.order);
  return cols;
}

function BracketMatchBox({ match }: { match: MatchResponse }) {
  const isCompleted =
    match.status === "completed" ||
    (match.winner_team_id != null && match.status !== "ongoing");
  const isLive = match.status === "ongoing";

  const aWon =
    isCompleted &&
    (match.winner_team_id === match.team_a?.id || match.score_team_a > match.score_team_b);
  const bWon =
    isCompleted &&
    (match.winner_team_id === match.team_b?.id || match.score_team_b > match.score_team_a);

  const renderSlot = (
    team: MatchResponse["team_a"],
    score: number,
    isWinner: boolean,
    isLoser: boolean,
    isTop: boolean
  ) => (
    <div
      className={`h-[34px] flex items-center justify-between gap-2 px-2 transition-colors ${
        isTop ? "border-b border-white/10" : ""
      } ${
        isWinner
          ? "bg-[#242834]"
          : isLoser
          ? "bg-[#161820] opacity-75"
          : "bg-[#1c1f29]"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="w-5 h-5 bg-background/80 border border-white/10 flex items-center justify-center p-0.5 flex-shrink-0">
          {team?.logo_url ? (
            <AssetImage
              src={getTeamLogoUrl(team.logo_url)}
              alt={team.name}
              fallbackLabel={team.tag || "TBD"}
              className="w-full h-full object-contain"
            />
          ) : (
            <Shield className="w-3 h-3 text-muted-fg" />
          )}
        </div>
        <span
          className={`font-display text-[13px] font-extrabold uppercase tracking-wide truncate ${
            isWinner ? "text-white" : isLoser ? "text-muted-fg" : "text-fg"
          }`}
        >
          {team?.name || "TBD"}
        </span>
      </div>

      <span
        className={`w-6 h-5 flex items-center justify-center font-mono text-xs font-bold tabular-nums flex-shrink-0 ${
          isWinner
            ? "bg-primary/20 text-primary border border-primary/40"
            : isLive
            ? "bg-white/10 text-white"
            : "bg-black/25 text-muted-fg"
        }`}
      >
        {isCompleted || isLive ? score : "–"}
      </span>
    </div>
  );

  return (
    <Link
      to={`/matches/${match.vlr_id || match.id}`}
      className={`block w-[216px] border no-underline transition-[transform,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-y-0.5 active:scale-[0.985] shadow-[0_6px_18px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
        isLive ? "border-primary" : "border-white/15 hover:border-primary/80"
      }`}
    >
      {renderSlot(match.team_a, match.score_team_a, aWon, bWon, true)}
      {renderSlot(match.team_b, match.score_team_b, bWon, aWon, false)}
    </Link>
  );
}

function BracketSectionTree({
  title,
  columns,
  accentClass = "text-primary",
}: {
  title: string;
  columns: BracketColumn[];
  accentClass?: string;
}) {
  if (columns.length === 0) return null;

  return (
    <Card
      padding="md"
      className="bg-[#0e1015] border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] overflow-hidden"
    >
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
        <h3 className={`font-display text-lg font-black uppercase tracking-[0.14em] ${accentClass}`}>
          {title}
        </h3>
        <span className="font-mono text-[11px] text-muted-fg uppercase">
          {columns.reduce((sum, c) => sum + c.matches.length, 0)} matches
        </span>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="inline-flex items-stretch min-w-full">
          {columns.map((col, colIdx) => {
            const nextCol = columns[colIdx + 1];
            const hasNext = Boolean(nextCol);
            const sameCountAsNext = Boolean(nextCol && nextCol.matches.length === col.matches.length);
            const mergesTwoToOne = Boolean(
              nextCol && col.matches.length >= 2 && nextCol.matches.length < col.matches.length
            );

            return (
              <div key={col.key} className="flex items-stretch">
                {/* Round Column */}
                <div className="flex flex-col min-w-[216px]">
                  {/* Round Header + Vertical Tick like Reference */}
                  <div className="text-center mb-4">
                    <div className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-fg-dim">
                      {col.label}
                    </div>
                    <div className="w-px h-2 bg-white/40 mx-auto mt-1" />
                  </div>

                  {/* Matches vertically distributed */}
                  <div className="flex-1 flex flex-col justify-around gap-5">
                    {col.matches.map((m, mIdx) => {
                      const isTopOfPair = mergesTwoToOne && mIdx % 2 === 0;
                      const isBottomOfPair = mergesTwoToOne && mIdx % 2 === 1;

                      return (
                        <div key={m.id} className="relative flex items-center">
                          {/* Incoming line from previous column */}
                          {colIdx > 0 && (
                            <div className="w-4 h-0.5 bg-white/30 -ml-4 flex-shrink-0" />
                          )}

                          <BracketMatchBox match={m} />

                          {/* Outgoing connector lines to next column */}
                          {hasNext && sameCountAsNext && (
                            <div className="w-8 h-0.5 bg-white/30 flex-shrink-0" />
                          )}

                          {hasNext && mergesTwoToOne && (
                            <div className="relative w-8 self-stretch flex items-center flex-shrink-0">
                              <div className="w-4 h-0.5 bg-white/30" />
                              {/* Vertical bracket joiner */}
                              {isTopOfPair && (
                                <div className="absolute left-4 top-1/2 bottom-[-22px] w-0.5 bg-white/30" />
                              )}
                              {isBottomOfPair && (
                                <div className="absolute left-4 top-[-22px] bottom-1/2 w-0.5 bg-white/30" />
                              )}
                            </div>
                          )}

                          {hasNext && !sameCountAsNext && !mergesTwoToOne && (
                            <div className="w-8 h-0.5 bg-white/30 flex-shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

export default function TournamentBracketTree({ matches }: { matches: MatchResponse[] }) {
  const { t } = useLanguage();

  const { upperCols, middleCols, lowerCols, grandFinalMatches } = useMemo(() => {
    const upper: MatchResponse[] = [];
    const middle: MatchResponse[] = [];
    const lower: MatchResponse[] = [];
    const gf: MatchResponse[] = [];

    for (const m of matches) {
      const sec = classifyBracketSection(m);
      if (sec === "grand_final") gf.push(m);
      else if (sec === "middle") middle.push(m);
      else if (sec === "lower") lower.push(m);
      else upper.push(m);
    }

    const uCols = buildColumns(upper);
    // Anexa Grand Final ao final da Upper Bracket para fechar a chave como em torneios oficiais
    if (gf.length > 0 && uCols.length > 0) {
      uCols.push({
        key: "grand-final",
        label: t.vct.grandFinalLabel,
        order: 999,
        matches: gf,
      });
    }

    return {
      upperCols: uCols,
      middleCols: buildColumns(middle),
      lowerCols: buildColumns(lower),
      grandFinalMatches: uCols.length === 0 ? gf : [],
    };
  }, [matches, t.vct.grandFinalLabel]);

  if (matches.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      {upperCols.length > 0 && (
        <BracketSectionTree
          title={t.vct.upperBracketLabel}
          columns={upperCols}
          accentClass="text-white"
        />
      )}

      {middleCols.length > 0 && (
        <BracketSectionTree
          title="Middle Bracket"
          columns={middleCols}
          accentClass="text-amber-400"
        />
      )}

      {lowerCols.length > 0 && (
        <BracketSectionTree
          title={t.vct.lowerBracketLabel}
          columns={lowerCols}
          accentClass="text-primary"
        />
      )}

      {grandFinalMatches.length > 0 && (
        <Card padding="md" className="bg-[#0e1015] border border-amber-500/35">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="font-display text-lg font-black uppercase tracking-wider text-amber-400">
              {t.vct.grandFinalLabel}
            </h3>
          </div>
          <div className="flex flex-wrap gap-4">
            {grandFinalMatches.map((m) => (
              <BracketMatchBox key={m.id} match={m} />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
