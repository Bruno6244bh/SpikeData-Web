import TwitchPlayer from "@/components/shared/TwitchPlayer";
import HomeFeaturedGame from "@/components/arena/HomeFeaturedGame";
import {
  CombinedHomeLeaderboard,
  FantasyHomeLeaderboard,
  PickemHomeLeaderboard,
} from "@/components/arena/HomeLeaderboards";

export default function OverviewPage() {
  return (
    <div className="flex-1 flex flex-col">
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[270px_1fr_270px] xl:grid-cols-[300px_1fr_300px] gap-4 items-stretch lg:min-h-[560px]">
        {/* Left: Overall Ranking (top) + Mini 16:9 Stream with Hover PiP (bottom) */}
        <div className="order-2 lg:order-1 lg:relative">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            <CombinedHomeLeaderboard className="h-[280px] lg:h-auto lg:flex-1 lg:min-h-0" />
            <TwitchPlayer compactPip />
          </div>
        </div>

        {/* Center: Daily Featured Game (rotates daily across the 6 modes) */}
        <div className="order-1 lg:order-2 lg:relative min-w-0">
          <div className="lg:absolute lg:inset-0 flex flex-col">
            <HomeFeaturedGame className="min-h-[460px] lg:min-h-0 lg:flex-1" />
          </div>
        </div>

        {/* Right: Pick'em (top 50%) & Fantasy (bottom 50%) */}
        <div className="order-3 lg:relative">
          <div className="lg:absolute lg:inset-0 flex flex-col gap-3">
            <PickemHomeLeaderboard className="h-[230px] lg:h-auto lg:flex-1 lg:basis-0" />
            <FantasyHomeLeaderboard className="h-[230px] lg:h-auto lg:flex-1 lg:basis-0" />
          </div>
        </div>
      </div>
    </div>
  );
}
