import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { valoGridPoolQuery } from "@/api/hooks/useArena";
import { guessDailyQuery } from "@/api/hooks/useGuess";
import { guessCareerDailyQuery } from "@/api/hooks/useGuessCareer";
import ArenaBackdrop from "@/components/arena/ArenaBackdrop";
import ArenaStage from "@/components/arena/ArenaStage";

export default function ArenaPage() {
  const queryClient = useQueryClient();

  // Load the games' data while the player is still choosing one.
  useEffect(() => {
    queryClient.prefetchQuery(valoGridPoolQuery);
    queryClient.prefetchQuery(guessDailyQuery("player"));
    queryClient.prefetchQuery(guessDailyQuery("org"));
    queryClient.prefetchQuery(guessCareerDailyQuery());
  }, [queryClient]);

  return (
    <div className="relative -mx-6 -mt-7 overflow-hidden pb-3 animate-fade-in">
      <ArenaBackdrop />

      <div className="relative z-10 px-5 sm:px-7 pt-6 pb-8">
        <ArenaStage />
      </div>
    </div>
  );
}
