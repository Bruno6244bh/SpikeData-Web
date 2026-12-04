import { describe, expect, it } from "vitest";
import { mergeArenaLeaderboards } from "./useCombinedLeaderboard";
import type { FantasyLeaderboardEntry, PickemLeaderboardEntry } from "@/types/arena";

describe("mergeArenaLeaderboards", () => {
  it("sums pickem and fantasy points for shared users and preserves single-mode users", () => {
    const pickem: PickemLeaderboardEntry[] = [
      { rank: 1, userId: 10, nickname: "aspasFan", totalPoints: 45, winnerHits: 9, exactScoreHits: 3, totalPicks: 12 },
      { rank: 2, userId: 20, nickname: "onlyPickem", totalPoints: 30, winnerHits: 6, exactScoreHits: 1, totalPicks: 10 },
    ];
    const fantasy: FantasyLeaderboardEntry[] = [
      { rank: 1, userId: 30, nickname: "onlyFantasy", totalPoints: 82.4, isLocked: true },
      { rank: 2, userId: 10, nickname: "aspasFan", totalPoints: 60.5, isLocked: true },
    ];

    const merged = mergeArenaLeaderboards(pickem, fantasy);

    expect(merged).toHaveLength(3);
    expect(merged[0]).toMatchObject({
      rank: 1,
      userId: 10,
      nickname: "aspasFan",
      pickemPoints: 45,
      fantasyPoints: 60.5,
      totalPoints: 105.5,
    });
    expect(merged[1]).toMatchObject({
      rank: 2,
      userId: 30,
      nickname: "onlyFantasy",
      pickemPoints: 0,
      fantasyPoints: 82.4,
      totalPoints: 82.4,
    });
    expect(merged[2]).toMatchObject({
      rank: 3,
      userId: 20,
      nickname: "onlyPickem",
      pickemPoints: 30,
      fantasyPoints: 0,
      totalPoints: 30,
    });
  });

  it("handles empty inputs", () => {
    expect(mergeArenaLeaderboards([], [])).toEqual([]);
  });
});
