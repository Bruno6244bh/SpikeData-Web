import { useMemo } from "react";
import { Shield, Trophy } from "lucide-react";
import type { PickemMatchDetail, PickemUserPick } from "@/types/arena";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";
import PickemScoreButtons from "@/components/arena/pickem/PickemScoreButtons";

interface BracketColumn {
  key: string;
  label: string;
  order: number;
  matches: PickemMatchDetail[];
}

function classifyBracketSection(m: PickemMatchDetail): "upper" | "lower" | "grand_final" {
  const bt = (m.bracketType || "").toLowerCase();
  const rn = `${m.roundName || ""} ${m.stageName || ""}`.toLowerCase();
  if (bt === "grand_final" || rn.includes("grand final")) return "grand_final";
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

function buildColumns(matches: PickemMatchDetail[]): BracketColumn[] {
  const byRound = new Map<string, { label: string; order: number; matches: PickemMatchDetail[] }>();
  for (const m of matches) {
    const label = m.roundName || m.stageName || "Round";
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

interface PickemBracketMatchBoxProps {
  match: PickemMatchDetail;
  pick?: PickemUserPick;
  isAuthenticated: boolean;
  isSaving: boolean;
  onSelectScore: (matchId: number, scoreA: number, scoreB: number) => void;
  onRequireAuth: () => void;
}

function PickemBracketMatchBox({
  match,
  pick,
  isAuthenticated,
  isSaving,
  onSelectScore,
  onRequireAuth,
}: PickemBracketMatchBoxProps) {
  const isCompleted =
    match.status === "completed" ||
    (match.winnerTeamId != null && match.status !== "ongoing");
  const isLive = match.status === "ongoing";

  const aWon =
    isCompleted &&
    (match.winnerTeamId === match.teamA?.id || match.scoreTeamA > match.scoreTeamB);
  const bWon =
    isCompleted &&
    (match.winnerTeamId === match.teamB?.id || match.scoreTeamB > match.scoreTeamA);

  const renderSlot = (
    team: PickemMatchDetail["teamA"],
    realScore: number,
    predictedScore: number | undefined,
    isWinner: boolean,
    isLoser: boolean,
    isPickedTeam: boolean,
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
          : isPickedTeam
          ? "bg-primary/15"
          : "bg-[#1c1f29]"
      }`}
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="w-5 h-5 bg-background/80 border border-white/10 flex items-center justify-center p-0.5 shrink-0">
          {team?.logoUrl ? (
            <AssetImage
              src={getTeamLogoUrl(team.logoUrl)}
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
            isWinner || isPickedTeam ? "text-white" : isLoser ? "text-muted-fg" : "text-fg"
          }`}
        >
          {team?.tag || team?.name || "TBD"}
        </span>
      </div>

      <span
        className={`w-6 h-5 flex items-center justify-center font-mono text-xs font-bold tabular-nums shrink-0 ${
          isWinner
            ? "bg-primary/20 text-primary border border-primary/40"
            : isPickedTeam && !isCompleted
            ? "bg-primary text-white"
            : isLive
            ? "bg-white/10 text-white"
            : "bg-black/25 text-muted-fg"
        }`}
      >
        {isCompleted || isLive ? realScore : predictedScore ?? "–"}
      </span>
    </div>
  );

  return (
    <div
      className={`w-[244px] border bg-[#13161e] shadow-[0_6px_18px_rgba(0,0,0,0.45)] ${
        match.isPickable
          ? "border-primary/60"
          : isLive
          ? "border-primary"
          : "border-white/15"
      }`}
    >
      {renderSlot(
        match.teamA,
        match.scoreTeamA,
        pick?.predictedScoreA,
        aWon,
        bWon,
        pick?.predictedWinnerTeamId === match.teamA?.id,
        true
      )}
      {renderSlot(
        match.teamB,
        match.scoreTeamB,
        pick?.predictedScoreB,
        bWon,
        aWon,
        pick?.predictedWinnerTeamId === match.teamB?.id,
        false
      )}
      <div className="px-2 pb-2 bg-[#10131a]">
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
    </div>
  );
}

function PickemBracketSection({
  title,
  columns,
  accentClass,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
}: {
  title: string;
  columns: BracketColumn[];
  accentClass: string;
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (matchId: number, scoreA: number, scoreB: number) => void;
  onRequireAuth: () => void;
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
          {columns.reduce((sum, c) => sum + c.matches.length, 0)} partidas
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
                <div className="flex flex-col min-w-[244px]">
                  <div className="text-center mb-4">
                    <div className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-fg-dim">
                      {col.label}
                    </div>
                    <div className="w-px h-2 bg-white/40 mx-auto mt-1" />
                  </div>

                  <div className="flex-1 flex flex-col justify-around gap-5">
                    {col.matches.map((m, mIdx) => {
                      const isTopOfPair = mergesTwoToOne && mIdx % 2 === 0;
                      const isBottomOfPair = mergesTwoToOne && mIdx % 2 === 1;

                      return (
                        <div key={m.id} className="relative flex items-center">
                          {colIdx > 0 && (
                            <div className="w-4 h-0.5 bg-white/30 -ml-4 shrink-0" />
                          )}

                          <PickemBracketMatchBox
                            match={m}
                            pick={picksByMatchId.get(m.id)}
                            isAuthenticated={isAuthenticated}
                            isSaving={savingMatchId === m.id}
                            onSelectScore={onSelectScore}
                            onRequireAuth={onRequireAuth}
                          />

                          {hasNext && sameCountAsNext && (
                            <div className="w-8 h-0.5 bg-white/30 shrink-0" />
                          )}

                          {hasNext && mergesTwoToOne && (
                            <div className="relative w-8 self-stretch flex items-center shrink-0">
                              <div className="w-4 h-0.5 bg-white/30" />
                              {isTopOfPair && (
                                <div className="absolute left-4 top-1/2 bottom-[-22px] w-0.5 bg-white/30" />
                              )}
                              {isBottomOfPair && (
                                <div className="absolute left-4 top-[-22px] bottom-1/2 w-0.5 bg-white/30" />
                              )}
                            </div>
                          )}

                          {hasNext && !sameCountAsNext && !mergesTwoToOne && (
                            <div className="w-8 h-0.5 bg-white/30 shrink-0" />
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

interface PickemBracketViewProps {
  matches: PickemMatchDetail[];
  picksByMatchId: Map<number, PickemUserPick>;
  isAuthenticated: boolean;
  savingMatchId: number | null;
  onSelectScore: (matchId: number, scoreA: number, scoreB: number) => void;
  onRequireAuth: () => void;
}

export default function PickemBracketView({
  matches,
  picksByMatchId,
  isAuthenticated,
  savingMatchId,
  onSelectScore,
  onRequireAuth,
}: PickemBracketViewProps) {
  const { upperCols, lowerCols, grandFinalMatches } = useMemo(() => {
    const upper: PickemMatchDetail[] = [];
    const lower: PickemMatchDetail[] = [];
    const gf: PickemMatchDetail[] = [];

    for (const m of matches) {
      const sec = classifyBracketSection(m);
      if (sec === "grand_final") gf.push(m);
      else if (sec === "lower") lower.push(m);
      else upper.push(m);
    }

    const uCols = buildColumns(upper);
    if (gf.length > 0 && uCols.length > 0) {
      uCols.push({
        key: "grand-final",
        label: "Grand Final",
        order: 999,
        matches: gf,
      });
    }

    return {
      upperCols: uCols,
      lowerCols: buildColumns(lower),
      grandFinalMatches: uCols.length === 0 ? gf : [],
    };
  }, [matches]);

  if (matches.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      {upperCols.length > 0 && (
        <PickemBracketSection
          title="Upper Bracket"
          columns={upperCols}
          accentClass="text-white"
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      )}

      {lowerCols.length > 0 && (
        <PickemBracketSection
          title="Lower Bracket"
          columns={lowerCols}
          accentClass="text-primary"
          picksByMatchId={picksByMatchId}
          isAuthenticated={isAuthenticated}
          savingMatchId={savingMatchId}
          onSelectScore={onSelectScore}
          onRequireAuth={onRequireAuth}
        />
      )}

      {grandFinalMatches.length > 0 && (
        <Card padding="md" className="bg-[#0e1015] border border-amber-500/35">
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="font-display text-lg font-black uppercase tracking-wider text-amber-400">
              Grand Final
            </h3>
          </div>
          <div className="flex flex-wrap gap-4">
            {grandFinalMatches.map((m) => (
              <PickemBracketMatchBox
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
      )}
    </div>
  );
}
