import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Search, Sparkles, Users, X } from "lucide-react";
import type {
  CellState,
  LegendCategory,
  ValoGridOrganization,
  ValoGridPlayer,
} from "@/types/arena";
import { normalizeText } from "./bingo";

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
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen, cell.row, cell.col]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const searchResults = useMemo(() => {
    const q = normalizeText(query);
    if (!q) {
      return allPlayers.slice(0, 14);
    }
    return allPlayers
      .filter(
        (p) =>
          normalizeText(p.handle).includes(q) ||
          normalizeText(p.realName).includes(q) ||
          normalizeText(p.nationality).includes(q)
      )
      .slice(0, 18);
  }, [query, allPlayers]);

  if (!isOpen) return null;

  const isCellLocked =
    cell.status === "CORRECT" || cell.status === "REVEALED" || gameOver;

  const handleSelect = (player: ValoGridPlayer) => {
    if (isCellLocked) return;
    if (usedPlayerIds.has(player.id)) {
      setFeedback({
        type: "error",
        message: `${player.handle} já está escalado em outra célula desta cartela.`,
      });
      return;
    }

    const res = onGuessPlayer(player);
    if (res.ok) {
      onClose();
    } else {
      setFeedback({
        type: "error",
        message: res.reason ?? `${player.handle} não satisfaz os dois critérios.`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-[#2d3340] bg-[#0e1117] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1f242d] bg-[#131720] px-5 py-3.5">
          <div>
            <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#ff4655]">
              CRUZAMENTO TÁTICO • L{cell.row + 1} × C{cell.col + 1}
            </div>
            <h2 className="mt-0.5 font-display text-xl font-extrabold uppercase tracking-wide text-white">
              {isCellLocked ? "DOSSIÊ DA INTERSEÇÃO" : "ESCALAR JOGADOR VCT"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="border border-[#252b36] bg-[#171b24] p-1.5 text-[#8b949e] hover:border-[#ff4655] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 border-b border-[#1f242d] bg-[#0b0d12] px-5 py-3.5">
          <div className="border border-[#232834] bg-[#12151e] p-2.5">
            <span
              className="inline-block px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase text-black"
              style={{ backgroundColor: rowCat.accentColor }}
            >
              {rowCat.badgeText}
            </span>
            <div className="mt-1 font-display text-base font-bold uppercase text-white">
              {rowCat.title}
            </div>
          </div>

          <div className="border border-[#232834] bg-[#12151e] p-2.5">
            <span
              className="inline-block px-1.5 py-0.5 font-mono-tech text-[9px] font-bold uppercase text-black"
              style={{ backgroundColor: colCat.accentColor }}
            >
              {colCat.badgeText}
            </span>
            <div className="mt-1 font-display text-base font-bold uppercase text-white">
              {colCat.title}
            </div>
          </div>
        </div>

        {isCellLocked ? (
          <div className="p-5">
            {cell.guessedPlayer && (
              <div className="mb-4 flex items-center justify-between border border-[#10b981]/40 bg-[#0d1f1a] p-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#10b981]" />
                  <div>
                    <div className="font-display text-lg font-extrabold uppercase text-white">
                      {cell.guessedPlayer.handle}
                    </div>
                    <div className="font-mono-tech text-[10px] text-[#9ca3af]">
                      {cell.guessedPlayer.realName} • {cell.guessedPlayer.nationality}
                    </div>
                  </div>
                </div>
                <div className="text-right font-mono-tech text-xs font-bold text-[#10b981]">
                  +{cell.rarityScore} PTS
                </div>
              </div>
            )}

            <div className="mb-2 flex items-center gap-2 font-mono-tech text-[10px] font-bold uppercase tracking-wider text-[#8b949e]">
              <Users className="h-3.5 w-3.5 text-[#ff4655]" />
              <span>TODAS AS {validPlayers.length} RESPOSTAS VÁLIDAS</span>
            </div>

            <div className="max-h-[260px] overflow-y-auto grid grid-cols-2 sm:grid-cols-3 gap-2 pr-1">
              {validPlayers.map((p) => {
                const picked = cell.guessedPlayer?.id === p.id;
                return (
                  <div
                    key={p.id}
                    className={`border px-2.5 py-2 ${
                      picked
                        ? "border-[#10b981] bg-[#10b981]/10"
                        : "border-[#222733] bg-[#131720]"
                    }`}
                  >
                    <div className="font-display text-sm font-bold uppercase text-white">
                      {p.handle}
                    </div>
                    <div className="truncate font-mono-tech text-[9px] text-[#8b949e]">
                      {p.orgs.map((o) => orgMap[o]?.shortName ?? o).join(" · ")}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="p-5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6b7280]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (feedback) setFeedback(null);
                }}
                placeholder="Digite o nick do pro player (ex: aspas, TenZ, Derke, Boaster)..."
                className="w-full border border-[#2a303d] bg-[#0a0c10] py-2.5 pl-10 pr-4 font-mono-tech text-xs text-white placeholder-[#525866] outline-none focus:border-[#ff4655]"
              />
            </div>

            {feedback && (
              <div
                className={`mt-3 flex items-center gap-2 border px-3 py-2 font-mono-tech text-[11px] ${
                  feedback.type === "error"
                    ? "border-[#ff4655]/50 bg-[#1f0d12] text-[#ff8a93]"
                    : "border-[#10b981]/50 bg-[#0d1f1a] text-[#10b981]"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{feedback.message}</span>
              </div>
            )}

            <div className="mt-3 max-h-[290px] overflow-y-auto border border-[#1f242d] bg-[#0a0c10] divide-y divide-[#171b23]">
              {searchResults.length === 0 ? (
                <div className="p-6 text-center font-mono-tech text-xs text-[#6b7280]">
                  Nenhum jogador encontrado com "{query}".
                </div>
              ) : (
                searchResults.map((p) => {
                  const alreadyUsed = usedPlayerIds.has(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={alreadyUsed}
                      onClick={() => handleSelect(p)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 text-left transition-colors ${
                        alreadyUsed
                          ? "opacity-40 cursor-not-allowed bg-[#0e1117]"
                          : "hover:bg-[#191d28] cursor-pointer"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-display text-base font-bold uppercase tracking-wide text-white">
                            {p.handle}
                          </span>
                          <span className="border border-[#272d3a] bg-[#141821] px-1.5 py-0.5 font-mono-tech text-[9px] text-[#9ca3af]">
                            {p.countryCode}
                          </span>
                          {alreadyUsed && (
                            <span className="font-mono-tech text-[9px] text-[#f59e0b]">
                              JÁ ESCALADO
                            </span>
                          )}
                        </div>
                        <div className="truncate font-mono-tech text-[10px] text-[#6b7280]">
                          {p.realName}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 ml-2">
                        <Sparkles className="h-3.5 w-3.5 text-[#ff4655] opacity-70" />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
