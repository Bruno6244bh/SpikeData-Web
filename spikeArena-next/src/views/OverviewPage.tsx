import TwitchPlayer from "@/components/shared/TwitchPlayer";
import HomeFeaturedGame from "@/components/arena/HomeFeaturedGame";
import AdSlot from "@/components/ads/AdSlot";
import {
  DesktopModeHomeLeaderboards,
  MobileHomeLeaderboards,
} from "@/components/arena/HomeLeaderboards";

function TacticalSmileyIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-11 h-11 text-primary/70"
      aria-hidden="true"
    >
      {/* Chamfered tactical face frame matching clip-card / border-border-red */}
      <path
        d="M11 4H37L44 11V37L37 44H11L4 37V11L11 4Z"
        fill="rgba(255, 70, 85, 0.06)"
        stroke="rgba(255, 70, 85, 0.42)"
        strokeWidth="1.5"
      />
      {/* Corner accent ticks */}
      <path
        d="M11 8H15M33 8H37M11 40H15M33 40H37"
        stroke="rgba(255, 70, 85, 0.25)"
        strokeWidth="1.25"
        strokeLinecap="square"
      />
      {/* Happy tactical eyes (^ ^) */}
      <path
        d="M14.5 21L17.5 18L20.5 21"
        stroke="rgba(255, 70, 85, 0.72)"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <path
        d="M27.5 21L30.5 18L33.5 21"
        stroke="rgba(255, 70, 85, 0.72)"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {/* Angular tactical smile */}
      <path
        d="M15.5 28.5L20 33H28L32.5 28.5"
        stroke="rgba(255, 70, 85, 0.72)"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function RightAdPlaceholderCard() {
  return (
    <aside
      aria-label="Anuncie aqui"
      className="clip-card bg-card border border-border-red lg:h-auto lg:flex-1 lg:basis-0 flex flex-col items-center justify-center gap-3 p-6 text-center select-none"
    >
      <span className="font-display text-sm sm:text-base font-extrabold uppercase tracking-[0.12em] text-muted-fg">
        Anuncie aqui
      </span>
      <TacticalSmileyIcon />
    </aside>
  );
}

export default function OverviewPage() {
  return (
    <div className="flex-1 flex flex-col">
      <AdSlot placement="mobile-top-banner" />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[240px_1fr_240px] xl:grid-cols-[290px_1fr_290px] 2xl:grid-cols-[320px_1fr_320px] gap-3 sm:gap-4 items-stretch lg:min-h-[560px]">
        {/* Left: Unified Leaderboard (Overall, Fantasy, Pick'em, Minigames) + Mini 16:9 Stream */}
        <div className="order-2 lg:order-1 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            {/* Mobile unified tabbed leaderboard */}
            <MobileHomeLeaderboards className="lg:hidden" />
            {/* Desktop unified tabbed leaderboard */}
            <DesktopModeHomeLeaderboards className="hidden lg:flex lg:h-auto lg:flex-1 lg:min-h-0" />
            <TwitchPlayer compactPip />
          </div>
        </div>

        {/* Center: Daily Featured Game (natural height so ValoGrid never clips) */}
        <div className="order-1 lg:order-2 flex flex-col min-w-0">
          <HomeFeaturedGame className="flex-1" />
        </div>

        {/* Right: Two stacked ad placeholder boxes — desktop only */}
        <div className="hidden lg:block order-3 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            <RightAdPlaceholderCard />
            <RightAdPlaceholderCard />
          </div>
        </div>
      </div>
    </div>
  );
}
