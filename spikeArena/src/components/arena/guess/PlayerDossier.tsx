import { useLanguage } from "@/context/LanguageContext";
import AssetImage from "@/components/ui/AssetImage";
import type { GuessRevealed, GuessTeamStint, GuessTitle } from "@/types/arena";

/** "Champions Tour 2024: EMEA Stage 1" -> "EMEA Stage 1"; the year is already on the row. */
function shortName(name: string) {
  return name.replace(/^(Champions Tour|VCT|Valorant)\s+(\d{4}:\s*)?/i, "");
}

interface CareerYear {
  year: number;
  teams: string[];
  titles: GuessTitle[];
}

/** One entry per year with a recorded team or title, oldest first. */
function careerByYear(teams: GuessTeamStint[], titles: GuessTitle[]): CareerYear[] {
  const years = new Map<number, CareerYear>();
  const entry = (year: number) => {
    const found = years.get(year) ?? { year, teams: [], titles: [] };
    years.set(year, found);
    return found;
  };
  const addTeam = (row: CareerYear, name: string) => {
    if (!row.teams.some((team) => team.toLowerCase() === name.toLowerCase())) row.teams.push(name);
  };

  for (const team of teams) {
    if (!team.firstYear) continue;
    for (let year = team.firstYear; year <= (team.lastYear ?? team.firstYear); year++) {
      addTeam(entry(year), team.name);
    }
  }
  for (const title of titles) {
    if (!title.year) continue;
    const row = entry(title.year);
    row.titles.push(title);
    if (title.team) addTeam(row, title.team);
  }
  return [...years.values()].sort((a, b) => a.year - b.year);
}

export interface PlayerDossierProps {
  answer: GuessRevealed;
  won: boolean;
  tries: number;
  lostText: string;
  imageSrc: string | null;
}

/** Result card of the player game: who it was, one summary line and the career year by year. */
export default function PlayerDossier({ answer, won, tries, lostText, imageSrc }: PlayerDossierProps) {
  const { t } = useLanguage();
  const s = t.arena.subpages;
  const copy = s.guessBio;
  const titles = answer.titles ?? [];
  const teams = answer.teams ?? [];

  const role = answer.role
    ? ((s.guessRoles as Record<string, string>)[answer.role] ?? answer.role)
    : null;
  const facts = [answer.detail, answer.country, role].filter(Boolean).join(" · ");

  // The team with the most recent match; "since" only if that match is from this year or last.
  const latest = [...teams].sort(
    (a, b) => (b.lastYear ?? 0) - (a.lastYear ?? 0) || (b.firstYear ?? 0) - (a.firstYear ?? 0),
  )[0];
  const isRecent = (latest?.lastYear ?? 0) >= new Date().getFullYear() - 1;
  const teamLine =
    latest?.firstYear &&
    (isRecent ? copy.since : copy.lastTeam)
      .replace("{team}", latest.name)
      .replace("{year}", String(isRecent ? latest.firstYear : latest.lastYear));

  const counts = (["champions", "masters", "regionals"] as const)
    .map((category) => {
      const n = titles.filter((title) => title.category === category).length;
      return n > 0 ? copy.counts[category][n === 1 ? 0 : 1].replace("{n}", String(n)) : null;
    })
    .filter((text): text is string => text !== null);
  const titleLine = counts.length
    ? copy.titles.replace(
        "{titles}",
        counts.length === 1
          ? counts[0]
          : `${counts.slice(0, -1).join(", ")} ${copy.and} ${counts[counts.length - 1]}`,
      )
    : copy.noTitles;

  const timeline = careerByYear(teams, titles);
  const hasInternational = titles.some((title) => title.category !== "regionals");

  const heading = won
    ? (tries === 1 ? copy.wonFirst : copy.won).replace("{n}", String(tries))
    : s.guessAnswerWas;

  return (
    <section
      className={`space-y-5 border-t-[3px] bg-card p-5 sm:p-6 ${
        won ? "border-accent" : "border-primary"
      }`}
    >
      <div role="status" className="flex items-center gap-4 sm:gap-5">
        <AssetImage
          src={imageSrc}
          alt={answer.name}
          className="h-[88px] w-[88px] shrink-0 bg-card-alt object-cover object-top"
        />
        <div className="space-y-1">
          {!won && <p className="text-sm text-white">{lostText}</p>}
          <p className={`text-sm font-semibold ${won ? "text-accent" : "text-primary"}`}>{heading}</p>
          <h2 className="font-display text-4xl font-black uppercase leading-none text-white">
            {answer.name}
          </h2>
          <p className="text-sm text-fg-dim">{facts}</p>
        </div>
      </div>

      <p className="font-body text-base text-fg">
        {[teamLine, titleLine].filter(Boolean).join(" ")}
      </p>

      {timeline.length > 0 && (
        <ol className="divide-y divide-border">
          {timeline.map((row) => (
            <li
              key={row.year}
              className="grid grid-cols-[3rem_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-3 sm:grid-cols-[3.5rem_9rem_minmax(0,1fr)]"
            >
              <span className="font-mono text-xs text-muted-fg">{row.year}</span>
              <span className="font-display text-lg font-bold leading-tight text-white">
                {row.teams.join(" · ") || "—"}
              </span>
              <div className="col-start-2 flex flex-wrap gap-1.5 sm:col-start-3">
                {row.titles.length === 0 && (
                  <span className="text-sm text-muted-fg">{copy.noTitlesYear}</span>
                )}
                {row.titles.map((title, i) => {
                  const international = title.category !== "regionals";
                  return (
                    <span
                      key={i}
                      className={`px-2.5 py-1 text-sm ${
                        international ? "bg-warn font-semibold text-background" : "bg-card-alt text-fg"
                      }`}
                    >
                      {international && <span aria-hidden="true">★ </span>}
                      {shortName(title.name)}
                    </span>
                  );
                })}
              </div>
            </li>
          ))}
        </ol>
      )}

      {hasInternational && <p className="font-mono text-xs text-muted-fg">{copy.legend}</p>}
    </section>
  );
}
