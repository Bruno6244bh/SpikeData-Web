import HomeFeaturedGame from "@/components/arena/HomeFeaturedGame";
import HomeLeaderboardTabs from "@/components/arena/HomeLeaderboardTabs";
import HomeStreamCard from "@/components/arena/HomeStreamCard";

export default function OverviewPage() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-stretch">
      {/* Hero: Daily Featured Game (rotates daily across the modes) */}
      <HomeFeaturedGame className="min-h-[460px]" />

      {/* Rail: tabbed leaderboards + live stream poster */}
      <div className="flex flex-col gap-4">
        <HomeLeaderboardTabs />
        <HomeStreamCard />
      </div>
    </div>
  );
}
