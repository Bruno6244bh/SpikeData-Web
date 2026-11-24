import ArenaBackdrop from "@/components/arena/ArenaBackdrop";
import ArenaStage from "@/components/arena/ArenaStage";

export default function ArenaPage() {
  return (
    <div className="relative -mx-6 -mt-7 overflow-hidden pb-3 animate-fade-in">
      <ArenaBackdrop />

      <div className="relative z-10 px-5 sm:px-7 pt-6 pb-8">
        <ArenaStage />
      </div>
    </div>
  );
}
