/** Date and streak rules for the daily games. Days are ISO strings (YYYY-MM-DD) in BRT. */

/** First day in the archive. Must match ARCHIVE_START in the API. */
export const ARCHIVE_START = "2026-11-01";

const DAY_MS = 86_400_000;

/** The daily games reset at 00:00 BRT (UTC-3). */
export function todayBrt(now: number = Date.now()): string {
  return new Date(now - 3 * 3600 * 1000).toISOString().slice(0, 10);
}

export function addDays(day: string, amount: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + amount * DAY_MS).toISOString().slice(0, 10);
}

/** A past day that can be played from the archive; today and invalid values return null. */
export function parseArchiveDate(value: string | null, today: string = todayBrt()): string | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  if (Number.isNaN(Date.parse(`${value}T00:00:00Z`)) || addDays(value, 0) !== value) return null;
  return value >= ARCHIVE_START && value < today ? value : null;
}

/**
 * `current` counts consecutive days ending today, or yesterday while today is still open.
 * Pass only the days played on time: archive plays never extend a streak.
 */
export function computeStreak(days: Iterable<string>, today: string = todayBrt()) {
  const played = new Set(days);
  let current = 0;
  for (let day = played.has(today) ? today : addDays(today, -1); played.has(day); day = addDays(day, -1)) {
    current++;
  }
  let best = 0;
  let run = 0;
  let previous = "";
  for (const day of [...played].sort()) {
    run = previous && addDays(previous, 1) === day ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return { current, best };
}
