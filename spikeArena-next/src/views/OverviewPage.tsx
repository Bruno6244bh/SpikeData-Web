import TwitchPlayer from "@/components/shared/TwitchPlayer";
import HomeFeaturedGame from "@/components/arena/HomeFeaturedGame";
import AdSlot from "@/components/ads/AdSlot";
import {
  CombinedHomeLeaderboard,
  FantasyHomeLeaderboard,
  MobileHomeLeaderboards,
  PickemHomeLeaderboard,
} from "@/components/arena/HomeLeaderboards";

export default function OverviewPage() {
  return (
    <div className="flex-1 flex flex-col">
      <AdSlot placement="mobile-top-banner" />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[270px_1fr_270px] xl:grid-cols-[300px_1fr_300px] gap-3 sm:gap-4 items-stretch lg:min-h-[560px]">
        {/* Left: Overall Ranking (top) + Mini 16:9 Stream with Hover PiP (bottom) */}
        <div className="order-2 lg:order-1 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            {/* Mobile unified tabbed leaderboard */}
            <MobileHomeLeaderboards className="lg:hidden" />
            {/* Desktop overall leaderboard */}
            <CombinedHomeLeaderboard className="hidden lg:flex lg:h-auto lg:flex-1 lg:min-h-0" />
            <TwitchPlayer compactPip />
          </div>
        </div>

        {/* Center: Daily Featured Game (rotates daily across the 6 modes) */}
        <div className="order-1 lg:order-2 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col">
            <HomeFeaturedGame className="lg:min-h-0 lg:flex-1" />
          </div>
        </div>

        {/* Right: Pick'em (top 50%) & Fantasy (bottom 50%) — desktop only (mobile uses tabbed card above) */}
        <div className="hidden lg:block order-3 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            <PickemHomeLeaderboard className="lg:h-auto lg:flex-1 lg:basis-0" />
            <FantasyHomeLeaderboard className="lg:h-auto lg:flex-1 lg:basis-0" />
          </div>
        </div>
      </div>
    </div>
  );
}
