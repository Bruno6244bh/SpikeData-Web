import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Swords, Trash2 } from "lucide-react";
import { useFantasyPlayers } from "@/api/hooks/useArena";
import type { FantasyPlayer } from "@/types/arena";

const SLOTS = ["Duelista", "Iniciador", "Controlador", "Sentinela", "Flex"] as const;
const STORAGE_KEY = "spikedata_fantasy_roster_v1";

function loadRoster(): Record<string, FantasyPlayer | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function FantasyPage() {
  const { data, isLoading, isError } = useFantasyPlayers();
  const [roster, setRoster] = useState<Record<string, FantasyPlayer | null>>(() =>
    loadRoster()
  );
  const [activeSlot, setActiveSlot] = useState<string>("Duelista");
  const [search, setSearch] = useState("");

  const budget = data?.budget ?? 5000;
  const players = data?.players ?? [];

  const spent = useMemo(
    () =>
      Object.values(roster).reduce((acc, p) => acc + (p ? p.salary : 0), 0),
    [roster]
  );

  const selectedIds = useMemo(
    () =>
      new Set(
        Object.values(roster)
          .filter((p): p is FantasyPlayer => Boolean(p))
          .map((p) => p.id)
      ),
    [roster]
  );

  const availablePlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players
      .filter((p) => !selectedIds.has(p.id))
      .filter(
        (p) =>
          !q ||
          p.ign.toLowerCase().includes(q) ||
          (p.teamTag && p.teamTag.toLowerCase().includes(q))
      )
      .slice(0, 30);
  }, [players, selectedIds, search]);

  const updateRoster = (next: Record<string, FantasyPlayer | null>) => {
    setRoster(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const assignPlayer = (player: FantasyPlayer) => {
    const currentSlotCost = roster[activeSlot]?.salary ?? 0;
    if (spent - currentSlotCost + player.salary > budget) return;
    updateRoster({ ...roster, [activeSlot]: player });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="font-mono text-[10px] text-warn tracking-[0.2em] uppercase">
              TEMPORADA VCT • ORÇAMENTO ${budget.toLocaleString()}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase flex items-center gap-2">
              <Swords className="w-6 h-6 text-warn" />
              FANTASY LEAGUE
            </h1>
          </div>
        </div>

        <div className="text-right font-mono text-xs">
          ORÇAMENTO USADO:{" "}
          <strong className={spent > budget ? "text-primary" : "text-accent"}>
            ${spent.toLocaleString()} / ${budget.toLocaleString()}
          </strong>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {SLOTS.map((slot) => {
          const picked = roster[slot];
          const isSelected = activeSlot === slot;
          return (
            <div
              key={slot}
              onClick={() => setActiveSlot(slot)}
              className={`clip-card border p-3.5 flex flex-col gap-2 min-h-[120px] cursor-pointer transition-colors ${
                isSelected
                  ? "border-warn bg-warn/10"
                  : "border-border bg-card/70 hover:border-border-red"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[9px] text-muted-fg uppercase">
                  {slot}
                </span>
                {picked && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateRoster({ ...roster, [slot]: null });
                    }}
                    className="text-muted-fg hover:text-primary cursor-pointer"
                    title="Remover"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {picked ? (
                <>
                  <div className="font-display text-lg font-black text-white uppercase truncate">
                    {picked.ign}
                  </div>
                  <div className="font-mono text-[10px] text-muted-fg">
                    {picked.teamTag ?? "PRO"} · ACS {picked.avgAcs}
                  </div>
                  <div className="mt-auto font-mono text-xs font-bold text-accent">
                    ${picked.salary}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-1 text-muted-fg">
                  <Plus className="w-4 h-4" />
                  <span className="font-display text-[10px] uppercase">ESCALAR</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="clip-card border border-border bg-card/70 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-[10px] text-muted-fg uppercase tracking-wider">
            MERCADO DE JOGADORES (SLOT ATIVO:{" "}
            <strong className="text-warn">{activeSlot}</strong>)
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar por nick ou time..."
            className="border border-border bg-background px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-warn"
          />
        </div>

        {isLoading && (
          <div className="py-10 text-center font-mono text-xs text-muted-fg">
            Carregando jogadores da API...
          </div>
        )}

        {isError && (
          <div className="py-10 text-center font-mono text-xs text-primary">
            Não foi possível carregar o mercado de jogadores.
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[360px] overflow-y-auto pr-1">
          {availablePlayers.map((p) => {
            const currentSlotCost = roster[activeSlot]?.salary ?? 0;
            const affordable = spent - currentSlotCost + p.salary <= budget;
            return (
              <button
                key={p.id}
                type="button"
                disabled={!affordable}
                onClick={() => assignPlayer(p)}
                className={`flex items-center justify-between border px-3 py-2.5 text-left transition-colors ${
                  affordable
                    ? "border-border bg-background/50 hover:border-warn cursor-pointer"
                    : "border-border/40 bg-background/20 opacity-45 cursor-not-allowed"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-white uppercase truncate">
                    {p.ign}
                  </div>
                  <div className="font-mono text-[10px] text-muted-fg">
                    {p.teamTag ?? "PRO"} · {p.role} · {p.avgAcs} ACS
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-accent shrink-0 ml-2">
                  ${p.salary}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
