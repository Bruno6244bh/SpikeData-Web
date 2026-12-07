import { Suspense, lazy, useMemo } from "react";
import {
  Building2,
  Crosshair,
  Grid3x3,
  Route,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { useAuth } from "@/context/AuthContext";
import { useDailyProgress } from "@/api/hooks/useDailyResults";
import SpikeLoader from "@/components/ui/SpikeLoader";
import DailyArchive from "@/components/arena/DailyArchive";

const ValoGridPage = lazy(() => import("@/pages/arena/ValoGridPage"));
const GuessPlayerPage = lazy(() => import("@/pages/arena/GuessPlayerPage"));
const GuessOrgPage = lazy(() => import("@/pages/arena/GuessOrgPage"));
const GuessCareerPage = lazy(() => import("@/pages/arena/GuessCareerPage"));

export type FeaturedModeId =
  | "valogrid"
  | "guess-player"
  | "guess-org"
  | "guess-career";

const FEATURED_MODES: {
  id: FeaturedModeId;
  icon: LucideIcon;
  accent: string;
}[] = [
  { id: "valogrid", icon: Grid3x3, accent: "#ff4655" },
  { id: "guess-player", icon: Crosshair, accent: "#00d4aa" },
  { id: "guess-org", icon: Building2, accent: "#94a3b8" },
  { id: "guess-career", icon: Route, accent: "#b39ddb" },
];

export function getDailyFeaturedIndex(nowMs: number = Date.now()): number {
  const utcDay = Math.floor(nowMs / 86_400_000);
  return ((utcDay % FEATURED_MODES.length) + FEATURED_MODES.length) % FEATURED_MODES.length;
}

export default function HomeFeaturedGame({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const dailyIndex = useMemo(() => getDailyFeaturedIndex(), []);
  const active = FEATURED_MODES[dailyIndex] ?? FEATURED_MODES[0];

  const { done } = useDailyProgress();
  const { isAuthenticated } = useAuth();
  const d = t.arena.dailyGame;

  const gameCopy: Record<FeaturedModeId, { title: string; desc: string }> = {
    valogrid: t.arena.games.valogrid,
    "guess-player": t.arena.games.guessPlayer,
    "guess-org": t.arena.games.guessOrg,
    "guess-career": t.arena.games.guessCareer,
  };
  const titleByMode = Object.fromEntries(
    Object.entries(gameCopy).map(([k, v]) => [k, v.title])
  ) as Record<FeaturedModeId, string>;

  const featuredDone = done.has(active.id);
  const others = FEATURED_MODES.filter((m) => m.id !== active.id && !done.has(m.id));

  return (
    <section
      className={`clip-card bg-card border border-border-red flex flex-col min-h-0 overflow-hidden ${className}`}
    >
      {/* Top Bar (only icon + game title) */}
      <div
        className="flex px-4 py-2 border-b border-border bg-card-alt/80 items-center gap-2.5 flex-shrink-0"
      >
        <div
          className="w-6 h-6 flex items-center justify-center border flex-shrink-0"
          style={{
            borderColor: `${active.accent}55`,
            background: `${active.accent}1f`,
          }}
        >
          <active.icon className="w-3.5 h-3.5" style={{ color: active.accent }} />
        </div>
        <span className="font-display text-sm font-extrabold uppercase tracking-[0.06em] text-white truncate">
          {titleByMode[active.id]}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 bg-primary/15 px-2 py-0.5 font-mono text-xs font-bold uppercase tracking-wider text-primary whitespace-nowrap">
          {featuredDone ? <CheckCircle2 className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
          {d.badge}
        </span>
        <DailyArchive game={active.id} />
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-auto relative p-4">
        <Suspense fallback={<SpikeLoader size="md" label={t.common.loading} className="py-16" />}>
          {active.id === "valogrid" && <ValoGridPage embedded />}
          {active.id === "guess-player" && <GuessPlayerPage embedded />}
          {active.id === "guess-org" && <GuessOrgPage embedded />}
          {active.id === "guess-career" && <GuessCareerPage embedded />}
        </Suspense>
      </div>

      {featuredDone && (
        <div className="flex-shrink-0 border-t border-border bg-card-alt/60 p-3 fade-in">
          {others.length === 0 ? (
            <div>
              <div className="font-display text-sm font-extrabold uppercase tracking-wide text-white">
                {d.allDoneTitle}
              </div>
              <div className="font-body text-[13px] text-fg-dim">{d.allDoneBody}</div>
            </div>
          ) : (
            <>
              <div className="mb-2 font-display text-sm font-extrabold uppercase tracking-wide text-white">
                {d.doneTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-2">
                {others.map((m) => (
                  <Link
                    key={m.id}
                    to={`/${m.id}`}
                    className="group flex items-center gap-3 border border-border bg-background p-3 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <m.icon className="w-5 h-5 flex-shrink-0" style={{ color: m.accent }} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-sm font-extrabold uppercase text-white">
                        {gameCopy[m.id].title}
                      </span>
                      <span className="block line-clamp-1 font-body text-[13px] text-fg-dim">
                        {gameCopy[m.id].desc}
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-muted-fg group-hover:text-primary" />
                  </Link>
                ))}
              </div>
            </>
          )}
          {!isAuthenticated && (
            <div className="mt-2 font-body text-[13px] text-muted-fg">{d.saveHint}</div>
          )}
        </div>
      )}
    </section>
  );
}
