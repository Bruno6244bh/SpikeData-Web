import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, UserCheck, Users, X } from "lucide-react";
import type {
  CellState,
  LegendCategory,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { useLanguage } from "@/context/LanguageContext";
import { normalizeText } from "./bingo";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import EntityThumb from "@/components/ui/EntityThumb";
import SearchCombobox from "@/components/ui/SearchCombobox";

interface PlayerSearchModalProps {
  isOpen: boolean;
  rowCat: LegendCategory;
  colCat: LegendCategory;
  cell: CellState;
  allPlayers: ValoGridPlayer[];
  orgMap: Record<string, ValoGridOrganization>;
  validPlayers: ValoGridPlayer[];
  usedPlayerIds: Set<string>;
  gameOver: boolean;
  onClose: () => void;
  onGuessPlayer: (player: ValoGridPlayer) => {
    ok: boolean;
    reason?: string;
  };
}

export const PlayerSearchModal: React.FC<PlayerSearchModalProps> = ({
  isOpen,
  rowCat,
  colCat,
  cell,
  allPlayers,
  orgMap,
  validPlayers,
  usedPlayerIds,
  gameOver,
  onClose,
  onGuessPlayer,
}) => {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const [query, setQuery] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setFeedback(null);
      const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, cell.row, cell.col]);

  const searchResults = useMemo(() => {
    const q = normalizeText(query);
    if (!q) {
      return allPlayers.slice(0, 14);
    }
    const ranked: { player: ValoGridPlayer; score: number }[] = [];
    for (const p of allPlayers) {
      const handle = normalizeText(p.handle);
      const realName = normalizeText(p.realName);
      const nationality = normalizeText(p.nationality);
      let score = 99;
      if (handle === q) score = 0;
      else if (handle.startsWith(q)) score = 1;
      else if (handle.includes(q)) score = 2;
      else if (realName.startsWith(q)) score = 3;
      else if (realName.includes(q) || nationality.includes(q)) score = 4;
      else continue;
      ranked.push({ player: p, score });
    }
    ranked.sort((a, b) => a.score - b.score || a.player.handle.localeCompare(b.player.handle));
    return ranked.slice(0, 20).map((r) => r.player);
  }, [query, allPlayers]);

  const isCellLocked =
    cell.status === "CORRECT" || cell.status === "REVEALED" || gameOver;

  const handleSelect = (player: ValoGridPlayer) => {
    if (isCellLocked) return;
    if (usedPlayerIds.has(player.id)) {
      setFeedback({
        type: "error",
        message: s.vgAlreadyUsedError.replace("{handle}", player.handle),
      });
      return;
    }

    const res = onGuessPlayer(player);
    if (res.ok) {
      onClose();
    } else {
      setFeedback({
        type: "error",
        message: res.reason ?? s.vgFallbackMismatch.replace("{handle}", player.handle),
      });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      ariaLabelledBy="valogrid-search-title"
    >
      <div className="flex items-center justify-between border-b border-border bg-card-alt px-3.5 sm:px-5 py-3 sm:py-3.5">
        <div>
          <div className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-primary">
            L{cell.row + 1} × C{cell.col + 1}
          </div>
          <h2
            id="valogrid-search-title"
            className="mt-0.5 font-display text-xl font-extrabold uppercase tracking-wide text-white"
          >
            {isCellLocked ? s.vgModalIntersectionTitle : s.vgModalDraftTitle}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="clip-badge border border-border bg-card p-2 text-muted-fg hover:border-primary hover:text-white cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 border-b border-border bg-background px-3.5 sm:px-5 py-3 sm:py-3.5">
        <div className="clip-badge border border-border bg-card-alt p-2.5">
          <span
            className="clip-badge inline-block px-1.5 py-0.5 font-mono text-xs font-bold uppercase text-background"
            style={{ backgroundColor: rowCat.accentColor }}
          >
            {rowCat.badgeText}
          </span>
          <div className="mt-1 font-display text-base font-bold uppercase text-white">
            {rowCat.title}
          </div>
          {rowCat.subtitle && (
            <div className="mt-0.5 font-mono text-xs text-muted-fg leading-snug">
              {rowCat.subtitle}
            </div>
          )}
        </div>

        <div className="clip-badge border border-border bg-card-alt p-2.5">
          <span
            className="clip-badge inline-block px-1.5 py-0.5 font-mono text-xs font-bold uppercase text-background"
            style={{ backgroundColor: colCat.accentColor }}
          >
            {colCat.badgeText}
          </span>
          <div className="mt-1 font-display text-base font-bold uppercase text-white">
            {colCat.title}
          </div>
          {colCat.subtitle && (
            <div className="mt-0.5 font-mono text-xs text-muted-fg leading-snug">
              {colCat.subtitle}
            </div>
          )}
        </div>
      </div>

      {isCellLocked ? (
        <div className="p-5">
          {cell.guessedPlayer && (
            <div className="mb-4 flex items-center justify-between border border-accent/40 bg-accent-dim p-3 clip-badge">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-accent" />
                <EntityThumb
                  kind="player"
                  src={cell.guessedPlayer.photoUrl}
                  name={cell.guessedPlayer.handle}
                  className="w-10 h-10"
                />
                <div>
                  <div className="font-display text-lg font-extrabold uppercase text-white">
                    {cell.guessedPlayer.handle}
                  </div>
                  <div className="font-mono text-xs text-fg-dim">
                    {cell.guessedPlayer.realName} • {cell.guessedPlayer.nationality}
                  </div>
                </div>
              </div>
              <div className="text-right font-mono text-xs font-bold text-accent tabular-nums">
                +{cell.rarityScore} PTS
              </div>
            </div>
          )}

          <div className="mb-2 flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-fg-dim">
            <Users className="h-3.5 w-3.5 text-primary" />
            <span>{s.vgAllValidCount.replace("{count}", String(validPlayers.length))}</span>
          </div>

          <div className="max-h-[260px] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
            {validPlayers.map((p) => {
              const picked = cell.guessedPlayer?.id === p.id;
              return (
                <div
                  key={p.id}
                  className={`clip-badge flex items-center gap-2 border px-2 py-1.5 ${
                    picked
                      ? "border-accent bg-accent-dim"
                      : "border-border bg-card-alt"
                  }`}
                >
                  <EntityThumb kind="player" src={p.photoUrl} name={p.handle} />
                  <div className="min-w-0">
                    <div className="truncate font-display text-sm font-bold uppercase text-white">
                      {p.handle}
                    </div>
                    <div className="truncate font-mono text-xs text-muted-fg">
                      {p.orgs.map((o) => orgMap[o]?.shortName ?? o).join(" · ")}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-3.5 sm:p-5">
          <SearchCombobox
            query={query}
            onQueryChange={(value) => {
              setQuery(value);
              if (feedback) setFeedback(null);
            }}
            options={searchResults}
            getKey={(p) => p.id}
            onSelect={handleSelect}
            isOptionDisabled={(p) => usedPlayerIds.has(p.id)}
            open
            inputRef={inputRef}
            autoFocusTarget
            placeholder={s.vgSearchPlaceholder}
            emptyText={s.vgNoPlayerMatch.replace("{query}", query)}
            listClassName="max-h-[290px]"
            renderOption={(p) => (
              <>
                <EntityThumb kind="player" src={p.photoUrl} name={p.handle} className="w-10 h-10" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-base font-bold uppercase tracking-wide text-white">
                      {p.handle}
                    </span>
                    <Badge variant="neutral" size="sm">
                      {p.countryCode}
                    </Badge>
                    {usedPlayerIds.has(p.id) && (
                      <span className="font-mono text-xs text-warn">{s.vgAlreadyUsedBadge}</span>
                    )}
                  </div>
                  <div className="truncate font-mono text-xs text-muted-fg">{p.realName}</div>
                </div>
                <UserCheck className="h-4 w-4 shrink-0 text-primary opacity-75" />
              </>
            )}
          >
            {feedback && (
              <div
                role="alert"
                className={`flex items-center gap-2 border px-3 py-2 font-mono text-xs clip-badge ${
                  feedback.type === "error"
                    ? "border-border-red bg-primary-dim text-fg"
                    : "border-accent/50 bg-accent-dim text-accent"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>{feedback.message}</span>
              </div>
            )}
          </SearchCombobox>
        </div>
      )}
    </Modal>
  );
};
