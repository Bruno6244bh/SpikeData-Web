import ArenaBackdrop from "@/components/arena/ArenaBackdrop";
import ArenaTopRail from "@/components/arena/ArenaTopRail";
import ArenaStage from "@/components/arena/ArenaStage";
import ArenaDock from "@/components/arena/ArenaDock";
import ArenaBottomBand from "@/components/arena/ArenaBottomBand";

export default function ArenaPage() {
  return (
    <div className="relative -mx-6 -mt-7 overflow-hidden pb-3 animate-fade-in">
      <ArenaBackdrop />
      <ArenaTopRail />

      <div className="relative z-10 px-5 sm:px-7 pt-5 grid gap-5 xl:grid-cols-[1fr_336px] xl:items-start">
        <ArenaStage />
        <ArenaDock />
      </div>

      <div className="relative z-10 px-5 sm:px-7 pt-5 pb-8">
        <ArenaBottomBand />
      </div>
    </div>
  );
}
