import React from "react";
import { CheckCircle2, Users, X } from "lucide-react";
import type {
  CellState,
  GeneratedBoard,
  ValoGridOrganization,
} from "@/types/arena";
import { useLanguage } from "@/context/LanguageContext";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

interface AllAnswersModalProps {
  isOpen: boolean;
  board: GeneratedBoard;
  grid: CellState[][];
  orgMap: Record<string, ValoGridOrganization>;
  onClose: () => void;
}

export const AllAnswersModal: React.FC<AllAnswersModalProps> = ({
  isOpen,
  board,
  grid,
  orgMap,
  onClose,
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="2xl"
      ariaLabelledBy="valogrid-answers-title"
      className="flex flex-col"
    >
      <div className="flex items-center justify-between border-b border-border-red bg-card-alt px-3.5 sm:px-5 py-3 sm:py-4">
        <div>
          <h2
            id="valogrid-answers-title"
            className="font-display text-lg sm:text-2xl font-extrabold uppercase tracking-wide text-white"
          >
            {s.vgModalAllTitle}
          </h2>
          <p className="font-mono text-xs text-muted-fg mt-0.5">
            {s.vgModalAllSub}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={s.vgCloseAnswers}
          className="clip-badge border border-border bg-card p-2 text-muted-fg hover:border-primary hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="overflow-y-auto p-3.5 sm:p-5 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-3.5">
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const rowCat = board.rows[r];
            const colCat = board.cols[c];
            const validPlayers = board.validPlayersByCell[r][c];
            const cell = grid[r][c];
            const userPlayer = cell.guessedPlayer;

            return (
              <div
                key={`${r}-${c}`}
                className="clip-badge flex flex-col border border-border bg-background p-3.5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-border pb-2.5">
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-primary">
                      L{r + 1} × C{c + 1}
                    </div>
                    <div className="truncate font-display text-base font-extrabold uppercase text-white">
                      {rowCat.title} <span className="text-primary">×</span>{" "}
                      {colCat.title}
                    </div>
                  </div>
                  <Badge variant="accent" size="sm" className="shrink-0">
                    {validPlayers.length} {validPlayers.length === 1 ? s.vgOptionSingular : s.vgOptionPlural}
                  </Badge>
                </div>

                {userPlayer && (
                  <div className="mt-2.5 clip-badge flex items-center gap-1.5 border border-accent/40 bg-accent-dim px-2.5 py-1.5 font-mono text-xs text-accent">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      {s.vgYourPickPrefix} <strong className="text-white">{userPlayer.handle}</strong>
                    </span>
                  </div>
                )}

                <div className="mt-2.5 max-h-[170px] overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                  {validPlayers.map((p) => {
                    const isUserPick = userPlayer?.id === p.id;
                    return (
                      <span
                        key={p.id}
                        title={`${p.realName} (${p.nationality}) • Orgs: ${p.orgs
                          .map((o) => orgMap[o]?.shortName ?? o)
                          .join(", ")}`}
                        className={`clip-badge inline-flex items-center gap-1 border px-2 py-1 font-mono text-xs ${
                          isUserPick
                            ? "border-accent bg-accent-dim font-bold text-white"
                            : "border-border bg-card-alt text-fg-dim"
                        }`}
                      >
                        <span>{p.handle}</span>
                        <span className="text-xs text-muted-fg">{p.countryCode}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between border-t border-border bg-card-alt px-5 py-3">
        <div className="flex items-center gap-2 font-mono text-xs text-fg-dim tabular-nums">
          <Users className="h-3.5 w-3.5 text-primary" />
          <span>
            {s.vgTotalValidPrefix}{" "}
            <strong className="text-white">{board.totalPossibleCombinations}</strong>
          </span>
        </div>
        <Button variant="primary" size="sm" onClick={onClose}>
          {s.vgCloseAnswers}
        </Button>
      </div>
    </Modal>
  );
};
