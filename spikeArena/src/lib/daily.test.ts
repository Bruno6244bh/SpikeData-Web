import { describe, expect, it } from "vitest";
import { ARCHIVE_START, addDays, computeStreak, parseArchiveDate, todayBrt } from "./daily";

const TODAY = "2026-12-06";

describe("daily rules", () => {
  it("turns the day at 00:00 BRT", () => {
    expect(todayBrt(Date.parse("2026-12-06T02:59:00Z"))).toBe("2026-12-05");
    expect(todayBrt(Date.parse("2026-12-06T03:00:00Z"))).toBe("2026-12-06");
  });

  it("keeps the streak alive while today is still open, and breaks it after a gap", () => {
    expect(computeStreak(["2026-12-04", "2026-12-05"], TODAY).current).toBe(2);
    expect(computeStreak(["2026-12-04", "2026-12-05", TODAY], TODAY).current).toBe(3);
    expect(computeStreak(["2026-12-03", "2026-12-04"], TODAY)).toEqual({ current: 0, best: 2 });
  });

  it("counts a day once and crosses months", () => {
    const days = ["2026-11-30", "2026-12-01", "2026-12-01", "2026-12-02"];
    expect(computeStreak(days, "2026-12-02")).toEqual({ current: 3, best: 3 });
  });

  it("only accepts past days inside the archive", () => {
    expect(parseArchiveDate("2026-12-05", TODAY)).toBe("2026-12-05");
    expect(parseArchiveDate(ARCHIVE_START, TODAY)).toBe(ARCHIVE_START);
    for (const value of [null, "x", TODAY, "2026-12-07", "2026-11-31", addDays(ARCHIVE_START, -1)]) {
      expect(parseArchiveDate(value, TODAY)).toBeNull();
    }
  });
});
