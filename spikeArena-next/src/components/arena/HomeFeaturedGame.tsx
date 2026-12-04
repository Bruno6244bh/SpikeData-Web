import { Suspense, lazy, useMemo } from "react";
import {
  Building2,
  Crosshair,
  Grid3x3,
  Route,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import SpikeLoader from "@/components/ui/SpikeLoader";

const ValoGridPage = lazy(() => import("@/views/arena/ValoGridPage"));
const GuessPlayerPage = lazy(() => import("@/views/arena/GuessPlayerPage"));
const GuessOrgPage = lazy(() => import("@/views/arena/GuessOrgPage"));
const GuessCareerPage = lazy(() => import("@/views/arena/GuessCareerPage"));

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

  const titleByMode: Record<FeaturedModeId, string> = {
    valogrid: t.arena.games.valogrid.title,
    "guess-player": t.arena.games.guessPlayer.title,
    "guess-org": t.arena.games.guessOrg.title,
    "guess-career": t.arena.games.guessCareer.title,
  };

  return (
    <section
      className={`clip-card bg-card border border-border-red flex flex-col min-h-0 overflow-hidden ${className}`}
    >
      {/* Top Bar (only icon + game title) */}
      <div className="px-4 py-2.5 border-b border-border bg-card-alt/80 flex items-center gap-2.5 flex-shrink-0">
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
      </div>

      {/* Main Content */}
      <div className="flex-1 min-h-0 overflow-y-visible lg:overflow-y-auto relative p-3 sm:p-4 lg:p-5">
        <Suspense fallback={<SpikeLoader size="md" label={t.common.loading} className="py-16" />}>
          {active.id === "valogrid" && <ValoGridPage embedded />}
          {active.id === "guess-player" && <GuessPlayerPage embedded />}
          {active.id === "guess-org" && <GuessOrgPage embedded />}
          {active.id === "guess-career" && <GuessCareerPage embedded />}
        </Suspense>
      </div>
    </section>
  );
}
