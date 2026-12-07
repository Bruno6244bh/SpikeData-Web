import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronLeft, ChevronRight, Flame } from "lucide-react";
import { useDailyProgress, type DailyGameId, type DailyResult } from "@/api/hooks/useDailyResults";
import { useLanguage } from "@/context/LanguageContext";
import Modal from "@/components/ui/Modal";
import { ARCHIVE_START, computeStreak, todayBrt } from "@/lib/daily";

const onTime = (results: DailyResult[]) => results.filter((r) => !r.late).map((r) => r.date);

function cellStyle(result: DailyResult | undefined): string {
  if (!result) return "border-border bg-background text-fg hover:border-primary";
  const tone = result.won === false ? "border-warn bg-warn/25" : "border-accent bg-accent/25";
  return `${tone} text-white ${result.late ? "border-dashed" : ""}`;
}

/** Streak button that opens the calendar of past challenges for one game. */
export default function DailyArchive({
  game,
  selected = null,
}: {
  game: DailyGameId;
  /** Past day currently being played. */
  selected?: string | null;
}) {
  const { t, language } = useLanguage();
  const a = t.arena.archive;
  const { results } = useDailyProgress();
  const [open, setOpen] = useState(false);
  const today = todayBrt();
  const [month, setMonth] = useState((selected ?? today).slice(0, 7));
  const close = useCallback(() => setOpen(false), []);

  const streak = computeStreak(onTime(results), today);
  const mine = results.filter((r) => r.game === game);
  const byDate = new Map(mine.map((r) => [r.date, r]));
  const gameStreak = computeStreak(onTime(mine), today);

  const [year, monthNumber] = month.split("-").map(Number);
  const firstWeekday = new Date(Date.UTC(year, monthNumber - 1, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const shiftMonth = (amount: number) =>
    setMonth(new Date(Date.UTC(year, monthNumber - 1 + amount, 1)).toISOString().slice(0, 7));
  const locale = language === "pt" ? "pt-BR" : "en-US";
  const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(date);
  // 2026-11-01 is a Sunday, so it anchors the weekday headers.
  const weekdays = Array.from({ length: 7 }, (_, i) =>
    format(new Date(Date.UTC(2026, 10, 1 + i)), { weekday: "narrow" })
  );

  const stats = [
    [a.streak, gameStreak.current],
    [a.best, gameStreak.best],
    [a.played, mine.length],
    [a.wins, mine.filter((r) => r.won).length],
  ] as const;

  const navButton =
    "flex h-8 w-8 items-center justify-center border border-border text-muted-fg cursor-pointer hover:text-white disabled:opacity-30 disabled:cursor-default";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${a.open}. ${a.dailyStreak}: ${streak.current}`}
        title={a.open}
        className="clip-badge inline-flex shrink-0 items-center gap-2 border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold text-white cursor-pointer hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span className="inline-flex items-center gap-1 tabular-nums">
          <Flame className={`h-3.5 w-3.5 ${streak.current ? "text-warn" : "text-muted-fg"}`} />
          {streak.current}
        </span>
        <CalendarDays className="h-3.5 w-3.5 text-muted-fg" />
      </button>

      <Modal isOpen={open} onClose={close} size="md" showCloseButton ariaLabel={a.title} className="max-w-sm!">
        <div className="space-y-4 p-5">
          <div className="pr-10">
            <h2 className="font-display text-xl font-black uppercase text-white">{a.title}</h2>
            <p className="font-mono text-xs text-muted-fg">
              {a.dailyStreak}: <strong className="text-warn">{streak.current}</strong> · {a.best}:{" "}
              {streak.best}
            </p>
          </div>

          <dl className="grid grid-cols-4 gap-2 text-center">
            {stats.map(([label, value]) => (
              <div key={label} className="border border-border bg-background px-1 py-2">
                <dd className="font-display text-xl font-black leading-none text-white">{value}</dd>
                <dt className="mt-1 font-mono text-[10px] uppercase text-muted-fg">{label}</dt>
              </div>
            ))}
          </dl>

          <div className="flex items-center justify-between">
            <button
              type="button"
              className={navButton}
              aria-label={a.previousMonth}
              disabled={month <= ARCHIVE_START.slice(0, 7)}
              onClick={() => shiftMonth(-1)}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-display text-sm font-bold uppercase text-white">
              {format(new Date(Date.UTC(year, monthNumber - 1, 1)), { month: "long", year: "numeric" })}
            </span>
            <button
              type="button"
              className={navButton}
              aria-label={a.nextMonth}
              disabled={month >= today.slice(0, 7)}
              onClick={() => shiftMonth(1)}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-mono text-xs">
            {weekdays.map((name, i) => (
              <span key={i} className="text-muted-fg" aria-hidden="true">
                {name}
              </span>
            ))}
            {Array.from({ length: firstWeekday }, (_, i) => (
              <span key={`pad-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const date = `${month}-${String(i + 1).padStart(2, "0")}`;
              if (date < ARCHIVE_START || date > today) {
                return (
                  <span key={date} className="py-2 text-muted-fg/40">
                    {i + 1}
                  </span>
                );
              }
              const result = byDate.get(date);
              const status = !result
                ? a.notPlayed
                : `${result.won === false ? a.lost : a.done}${result.late ? ` (${a.late})` : ""}`;
              return (
                <Link
                  key={date}
                  to={date === today ? `/${game}` : `/${game}?date=${date}`}
                  onClick={close}
                  aria-label={`${date}: ${status}`}
                  aria-current={date === (selected ?? today) ? "date" : undefined}
                  className={`border py-2 no-underline aria-[current=date]:outline-2 aria-[current=date]:outline-white ${cellStyle(result)}`}
                >
                  {i + 1}
                </Link>
              );
            })}
          </div>

          <p className="font-body text-[13px] text-muted-fg">{a.legend}</p>
        </div>
      </Modal>
    </>
  );
}

/** Reminder shown while playing a past day. */
export function ArchiveNotice({ game, date }: { game: DailyGameId; date: string }) {
  const { t } = useLanguage();
  const a = t.arena.archive;

  return (
    <div
      role="status"
      className="clip-badge flex flex-wrap items-center justify-between gap-2 border border-warn/40 bg-warn/10 px-3.5 py-2 font-mono text-xs text-fg"
    >
      <span>{a.notice.replace("{date}", date)}</span>
      <Link to={`/${game}`} className="font-bold uppercase text-white">
        {a.backToToday}
      </Link>
    </div>
  );
}
