import TwitchPlayer from "@/components/shared/TwitchPlayer";
import PlayerOfTheWeek from "@/components/shared/PlayerOfTheWeek";
import TopAgentWeek from "@/components/shared/TopAgentWeek";
import TopMapWeek from "@/components/shared/TopMapWeek";

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5 items-start">
        {/* Twitch Live */}
        <TwitchPlayer />

        {/* Right sidebar */}
        <div className="flex flex-col gap-4">
          <PlayerOfTheWeek />
          <TopAgentWeek />
          <TopMapWeek />
        </div>
      </div>
    </div>
  );
}
