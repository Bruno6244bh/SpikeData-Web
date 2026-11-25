import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, Plus, RefreshCw, Swords, Trash2, WifiOff } from "lucide-react";
import { useFantasyPlayers } from "@/api/hooks/useArena";
import { useLanguage } from "@/context/LanguageContext";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import RulesDisclosure from "@/components/arena/RulesDisclosure";
import type { FantasyPlayer } from "@/types/arena";

const SLOTS = ["Duelist", "Initiator", "Controller", "Sentinel", "Flex"] as const;
const LEGACY_SLOT_MAP: Record<string, (typeof SLOTS)[number]> = {
  Duelista: "Duelist",
  Iniciador: "Initiator",
  Controlador: "Controller",
  Sentinela: "Sentinel",
  Flex: "Flex",
};
const STORAGE_KEY = "spikedata_fantasy_roster_v1";

function loadRoster(): Record<string, FantasyPlayer | null> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, FantasyPlayer | null>;
    const normalized: Record<string, FantasyPlayer | null> = {};
    for (const [key, val] of Object.entries(parsed)) {
      const canonical = LEGACY_SLOT_MAP[key] ?? key;
      normalized[canonical] = val;
    }
    return normalized;
  } catch {
    return {};
  }
}

export default function FantasyPage() {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const { data, isLoading, isError, refetch } = useFantasyPlayers();
  const [roster, setRoster] = useState<Record<string, FantasyPlayer | null>>(() =>
    loadRoster()
  );
  const [activeSlot, setActiveSlot] = useState<string>("Duelist");
  const getSlotLabel = (slot: string) => (t.roles as Record<string, string>)[slot] ?? slot;
  const [search, setSearch] = useState("");
  const [savedToast, setSavedToast] = useState(false);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  const budget = data?.budget ?? 5000;
  const players = useMemo(() => data?.players ?? [], [data?.players]);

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
      setSavedToast(true);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(() => setSavedToast(false), 2200);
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
    <div className="max-w-5xl mx-auto space-y-6 fade-in">
      {data?.isFallback && (
        <div className="clip-badge flex flex-wrap items-center justify-between gap-2 border border-amber-500/50 bg-amber-950/30 px-3.5 py-2 font-mono text-xs text-amber-200">
          <span className="inline-flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 text-amber-400" />
            {t.common.offlineFallbackBanner}
          </span>
          <Button variant="secondary" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3 h-3" /> {t.common.reconnect}
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-center gap-3">
          <Link
            to="/arena"
            aria-label={s.backToArena}
            className="w-9 h-9 flex items-center justify-center border border-border bg-card text-muted-fg hover:text-white no-underline"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="font-mono text-xs text-warn tracking-[0.14em] uppercase">
              {s.fantasyEyebrowPrefix} ${budget.toLocaleString()}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-white uppercase flex items-center gap-2">
              <Swords className="w-6 h-6 text-warn" />
              FANTASY LEAGUE
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3 text-right font-mono text-xs tabular-nums">
          {savedToast && (
            <span
              role="status"
              className="clip-badge inline-flex items-center gap-1 bg-accent-dim border border-accent/40 px-2.5 py-1 text-accent font-bold fade-in"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {t.common.savedLocally}
            </span>
          )}
          <div>
            {s.fantasyBudgetUsed}:{" "}
            <strong className={spent > budget ? "text-primary" : "text-accent"}>
              ${spent.toLocaleString()} / ${budget.toLocaleString()}
            </strong>
          </div>
        </div>
      </div>

      <RulesDisclosure
        title={s.howToPlayTitle}
        rules={[s.fantasyRule1, s.fantasyRule2]}
      />

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {SLOTS.map((slot) => {
          const slotLabel = getSlotLabel(slot);
          const picked = roster[slot];
          const isSelected = activeSlot === slot;
          return (
            <div
              key={slot}
              className={`relative clip-card border transition-colors ${
                isSelected
                  ? "border-warn bg-warn/10"
                  : "border-border bg-card/80 hover:border-border-red"
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveSlot(slot)}
                aria-pressed={isSelected}
                className="w-full h-full p-3.5 flex flex-col gap-2 min-h-[120px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="font-mono text-xs text-muted-fg uppercase pr-6">
                  {slotLabel}
                </span>

                {picked ? (
                  <>
                    <div className="font-display text-lg font-black text-white uppercase truncate">
                      {picked.ign}
                    </div>
                    <div className="font-mono text-xs text-fg-dim">
                      {picked.teamTag ?? "PRO"} · ACS {picked.avgAcs}
                    </div>
                    <div className="mt-auto font-mono text-xs font-bold text-accent tabular-nums">
                      ${picked.salary}
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center gap-1 text-fg-dim">
                    <Plus className="w-4 h-4" />
                    <span className="font-display text-xs uppercase">{s.fantasySetSlot}</span>
                  </div>
                )}
              </button>

              {picked && (
                <button
                  type="button"
                  onClick={() => updateRoster({ ...roster, [slot]: null })}
                  className="absolute top-3 right-3 p-1 text-muted-fg hover:text-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  title={`${s.fantasyRemoveTitle} ${picked.ign}`}
                  aria-label={s.fantasyRemoveAria
                    .replace("{ign}", picked.ign)
                    .replace("{slot}", slotLabel)}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>

      <Card padding="md" className="bg-card/80 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="font-mono text-xs text-muted-fg uppercase tracking-wider">
            {s.fantasyMarketTitle.replace("{slot}", getSlotLabel(activeSlot))}
          </div>
          <input
            type="text"
            aria-label={s.fantasyFilterPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={s.fantasyFilterPlaceholder}
            className="border border-border bg-background px-3 py-1.5 font-mono text-xs text-white placeholder:text-muted-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus:border-primary"
          />
        </div>

        {isLoading && (
          <div className="py-10 text-center font-mono text-xs text-muted-fg">
            {s.loadingMarket}
          </div>
        )}

        {isError && (
          <div className="py-10 text-center space-y-3" role="alert">
            <p className="font-mono text-xs text-primary">{s.noMarketError}</p>
            <Button variant="primary" size="sm" onClick={() => refetch()}>
              <RefreshCw className="w-3.5 h-3.5" /> {t.common.retry}
            </Button>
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
                className={`flex items-center justify-between border px-3 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  affordable
                    ? "border-border bg-background/60 hover:border-warn cursor-pointer"
                    : "border-border bg-background/30 opacity-50 cursor-not-allowed"
                }`}
              >
                <div className="min-w-0">
                  <div className="font-display text-sm font-bold text-white uppercase truncate">
                    {p.ign}
                  </div>
                  <div className="font-mono text-xs text-muted-fg">
                    {p.teamTag ?? "PRO"} · {p.role} · {p.avgAcs} ACS
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-accent shrink-0 ml-2 tabular-nums">
                  ${p.salary}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
