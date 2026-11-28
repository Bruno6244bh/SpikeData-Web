import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ListChecks,
  Swords,
  Crosshair,
  Building2,
  ChevronRight,
  Plus,
  Grid3x3,
  CheckCircle2,
  Compass,
  Route,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackPortrait } from "@/lib/assets";
import { readCareerStorage } from "@/api/hooks/useGuessCareer";

type ModeId = "valogrid" | "pickem" | "fantasy" | "guess-player" | "guess-org" | "guess-career";

const FANTASY_ROLES = ["Duelist", "Initiator", "Controller", "Sentinel", "Flex"] as const;
const FANTASY_CAP = 5000;

interface SavedFantasySlot {
  ign?: string;
  salary?: number;
}

function readPickemCount(): number {
  try {
    const raw = localStorage.getItem("spkedata_pickem_picks_v1");
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return Object.keys(parsed as Record<string, unknown>).length;
    }
  } catch {
    // ignore storage read error
  }
  return 0;
}

function readFantasyRoster(): Record<string, SavedFantasySlot> {
  try {
    const raw = localStorage.getItem("spkedata_fantasy_roster_v1");
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, SavedFantasySlot>;
    }
  } catch {
    // ignore storage read error
  }
  return {};
}

export default function ArenaStage() {
  const { t } = useLanguage();
  const a = t.arena;
  const [mode, setMode] = useState<ModeId>("valogrid");

  const savedPickemCount = useMemo(() => readPickemCount(), []);
  const savedFantasy = useMemo(() => readFantasyRoster(), []);
  const savedCareer = useMemo(() => readCareerStorage(), []);

  const fantasyFilledCount = FANTASY_ROLES.filter((role) => Boolean(savedFantasy[role]?.ign)).length;
  const fantasySpent = FANTASY_ROLES.reduce(
    (sum, role) => sum + (Number(savedFantasy[role]?.salary) || 0),
    0
  );
  const fantasyBudgetPct = Math.min(100, Math.round((fantasySpent / FANTASY_CAP) * 100));

  const modes: { id: ModeId; icon: LucideIcon; accent: string; tag: string; title: string; desc: string }[] = [
    { id: "valogrid", icon: Grid3x3, accent: "#ff4655", tag: a.arcadeTag, title: a.games.valogrid.title, desc: a.games.valogrid.desc },
    { id: "pickem", icon: ListChecks, accent: "#ff4655", tag: a.compTag, title: a.games.pickem.title, desc: a.games.pickem.desc },
    { id: "fantasy", icon: Swords, accent: "#f5a623", tag: a.compTag, title: a.games.fantasy.title, desc: a.games.fantasy.desc },
    { id: "guess-player", icon: Crosshair, accent: "#00d4aa", tag: a.arcadeTag, title: a.games.guessPlayer.title, desc: a.games.guessPlayer.desc },
    { id: "guess-org", icon: Building2, accent: "#94a3b8", tag: a.arcadeTag, title: a.games.guessOrg.title, desc: a.games.guessOrg.desc },
    { id: "guess-career", icon: Route, accent: "#b39ddb", tag: a.arcadeTag, title: a.games.guessCareer.title, desc: a.games.guessCareer.desc },
  ];

  const active = modes.find((m) => m.id === mode) ?? modes[0];

  const cta =
    mode === "pickem"
      ? { label: savedPickemCount > 0 ? a.continuePicks : a.startPlaying, to: "/arena/pickem" }
      : mode === "fantasy"
        ? { label: fantasyFilledCount > 0 ? a.manageRoster : a.startPlaying, to: "/arena/fantasy" }
        : { label: a.startPlaying, to: `/arena/${mode}` };

  const footerStatusText = (() => {
    if (mode === "pickem") {
      return savedPickemCount > 0
        ? a.savedPicksStatus.replace("{n}", String(savedPickemCount))
        : a.noSavedProgress;
    }
    if (mode === "fantasy") {
      return fantasyFilledCount > 0
        ? a.savedRosterStatus
            .replace("{n}", String(fantasyFilledCount))
            .replace("{spent}", fantasySpent.toLocaleString())
        : a.noSavedProgress;
    }
    if (mode === "valogrid") return a.valogridFormat;
    if (mode === "guess-career") {
      return savedCareer.totalPoints > 0
        ? a.careerSavedScore
            .replace("{pts}", String(savedCareer.totalPoints))
            .replace("{wins}", String(savedCareer.wins))
        : a.dailyCareerTag;
    }
    return a.dailyChallengeTag;
  })();

  return (
    <section className="relative clip-card border border-border bg-card/70 backdrop-blur-sm overflow-hidden">
      <div className="grid lg:grid-cols-[224px_1fr] min-h-[480px]">
        {/* Mode rail */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:flex lg:flex-col gap-1.5 p-2.5 border-b lg:border-b-0 lg:border-r border-border/70">
          <div className="hidden lg:flex items-center gap-2 px-3 py-2.5 font-mono text-xs text-muted-fg tracking-[0.2em] uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            {a.selectMode}
          </div>
          {modes.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`group relative flex items-center gap-3 px-3 py-3 text-left border-l-2 border-l-transparent cursor-pointer transition-colors whitespace-nowrap lg:whitespace-normal flex-shrink-0 lg:w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive ? "bg-white/[0.04]" : "hover:bg-white/[0.02]"
                }`}
                style={isActive ? { borderLeftColor: m.accent } : undefined}
              >
                <div
                  className="w-9 h-9 flex items-center justify-center border flex-shrink-0 transition-colors"
                  style={{
                    background: isActive ? `${m.accent}1f` : "transparent",
                    borderColor: isActive ? `${m.accent}66` : "rgba(255,255,255,0.08)",
                  }}
                >
                  <m.icon className="w-4 h-4" style={{ color: isActive ? m.accent : "#94a3b8" }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-display text-[13px] font-bold uppercase tracking-[0.06em] truncate transition-colors ${
                      isActive ? "text-white" : "text-muted-fg group-hover:text-fg-dim"
                    }`}
                  >
                    {m.title}
                  </div>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: m.accent }} />}
              </button>
            );
          })}
        </div>

        {/* Stage */}
        <div key={mode} className="arena-stage-in relative flex flex-col justify-between overflow-hidden">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: `radial-gradient(circle at 88% 0%, ${active.accent}18, transparent 55%)` }}
          />

          <div className="relative p-5 sm:p-7 flex-1 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span
                  className="clip-badge px-2 py-0.5 font-display text-xs font-extrabold tracking-[0.14em] uppercase text-background"
                  style={{ background: active.accent }}
                >
                  {active.tag}
                </span>
                <span className="font-mono text-xs tracking-[0.2em] uppercase text-muted-fg">{a.season}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight leading-none">
                {active.title}
              </h2>
              <p className="text-sm text-muted-fg mt-2 max-w-xl">{active.desc}</p>

              <div className="mt-5">
                {mode === "valogrid" && (
                  <div className="space-y-2.5 max-w-md">
                    <div className="font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
                      {a.previewSampleLabel}
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      <div className="border border-border-red bg-background/60 p-2 font-mono text-xs uppercase text-primary flex items-center justify-center">
                        3 × 3
                      </div>
                      {["LOUD", "SEN", "FNC"].map((col) => (
                        <div key={col} className="border border-border bg-background/60 p-2 text-center font-display text-xs font-bold text-white">
                          {col}
                        </div>
                      ))}
                      {[
                        { row: "BR", cells: ["aspas", "Sacy", null] },
                        { row: t.roles.Duelist.toUpperCase(), cells: [null, "TenZ", "Derke"] },
                        { row: "IGL", cells: ["Saadhak", null, "Boaster"] },
                      ].map((r) => (
                        <div key={r.row} className="contents">
                          <div className="border border-border bg-background/60 p-2 flex items-center font-display text-xs font-bold text-fg-dim truncate">
                            {r.row}
                          </div>
                          {r.cells.map((cell, idx) => (
                            <div
                              key={`${r.row}-${idx}`}
                              className={`border p-2 text-center font-display text-xs font-bold ${
                                cell
                                  ? "border-accent/60 bg-accent/10 text-white"
                                  : "border-border/70 bg-background/40 text-muted-fg"
                              }`}
                            >
                              {cell ?? "?"}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mode === "pickem" && (
                  <div className="clip-card border border-border bg-background/50 p-4 sm:p-5 space-y-3 max-w-xl">
                    <div className="flex items-center gap-2 font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
                      <Compass className="w-3.5 h-3.5 text-primary" />
                      {a.rulesTitle}
                    </div>
                    <p className="font-body text-sm text-fg-dim leading-relaxed">{a.pickemSpec}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="inline-flex items-center gap-1.5 border border-border bg-card px-2.5 py-1 font-mono text-xs text-muted-fg">
                        <CheckCircle2 className="w-3.5 h-3.5 text-accent" />
                        {savedPickemCount > 0
                          ? a.savedPicksStatus.replace("{n}", String(savedPickemCount))
                          : a.noSavedProgress}
                      </span>
                    </div>
                  </div>
                )}

                {mode === "fantasy" && (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
                        {a.rosterTitle}
                      </span>
                      <span className="font-mono text-xs text-muted-fg tracking-[0.12em] uppercase tabular-nums">
                        {a.budget}{" "}
                        <span className="text-white">
                          {fantasyBudgetPct}% · ${fantasySpent.toLocaleString()}/${FANTASY_CAP.toLocaleString()}
                        </span>
                      </span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {FANTASY_ROLES.map((role) => {
                        const slot = savedFantasy[role];
                        const empty = !slot?.ign;
                        return (
                          <div
                            key={role}
                            className={`clip-card border p-3 flex flex-col gap-2 min-h-[100px] ${
                              empty ? "border-dashed border-border/70 bg-transparent" : "border-border bg-background/50"
                            }`}
                          >
                            <span className="font-mono text-xs text-muted-fg tracking-[0.12em] uppercase">
                              {(t.roles as Record<string, string>)[role] ?? role}
                            </span>
                            {empty ? (
                              <div className="flex-1 flex flex-col items-center justify-center gap-1.5 text-muted-fg">
                                <Plus className="w-4 h-4" />
                                <span className="font-display text-xs font-bold tracking-[0.12em] uppercase">
                                  {a.emptySlot}
                                </span>
                              </div>
                            ) : (
                              <>
                                <span className="font-display text-base font-black text-white uppercase leading-none truncate">
                                  {slot.ign}
                                </span>
                                <span className="font-mono text-xs text-accent mt-auto tabular-nums">
                                  ${(slot.salary ?? 0).toLocaleString()}
                                </span>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                    <div className="stat-bar-track mt-4">
                      <div className="progress-red h-full rounded-sm transition-all duration-300" style={{ width: `${fantasyBudgetPct}%` }} />
                    </div>
                  </div>
                )}

                {mode === "guess-player" && (
                  <div className="grid sm:grid-cols-[180px_1fr] gap-4 items-center max-w-xl">
                    <div className="relative aspect-[4/3] sm:aspect-square border border-border-red bg-background/60 overflow-hidden">
                      <img
                        src={getAgentCdnFallbackPortrait("reyna")}
                        alt=""
                        aria-hidden
                        className="absolute inset-0 w-full h-full object-cover object-top opacity-45"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                      <div className="absolute inset-0 arcade-scanlines opacity-25" />
                      <div className="absolute inset-0 grid place-items-center">
                        <div className="relative w-16 h-16">
                          <span className="absolute left-1/2 top-0 h-full w-px bg-primary/70 -translate-x-1/2" />
                          <span className="absolute top-1/2 left-0 w-full h-px bg-primary/70 -translate-y-1/2" />
                          <span className="absolute inset-[36%] border border-primary/70 rounded-full" />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3">
                      <div className="font-display text-xl font-black text-white uppercase leading-none">
                        {a.mysteryTitle}
                      </div>
                      <p className="font-body text-sm text-fg-dim leading-relaxed">{a.guessPlayerSpec}</p>
                      <div className="flex flex-wrap gap-2">
                        {[a.hintRole, a.hintTeam, a.hintCountry].map((hintLabel) => (
                          <span
                            key={hintLabel}
                            className="clip-badge border border-border bg-white/[0.03] px-2.5 py-1 font-mono text-xs tracking-[0.1em] uppercase text-muted-fg"
                          >
                            {hintLabel}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {mode === "guess-org" && (
                  <div className="clip-card border border-border bg-background/50 p-4 sm:p-5 space-y-3 max-w-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
                        {a.rulesTitle}
                      </span>
                      <span className="font-mono text-xs text-muted-fg uppercase tracking-[0.12em]">
                        {a.orgCriteriaTag}
                      </span>
                    </div>
                    <p className="font-body text-sm text-fg-dim leading-relaxed">{a.guessOrgSpec}</p>
                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {[a.hintCountry, a.rosterTitle, "VCT"].map((item) => (
                        <div
                          key={item}
                          className="border border-border/80 bg-card/70 px-3 py-2 text-center font-mono text-xs uppercase tracking-[0.12em] text-fg-dim"
                        >
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {mode === "guess-career" && (
                  <div className="clip-card border border-border bg-background/50 p-4 sm:p-5 space-y-3 max-w-xl">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-muted-fg tracking-[0.18em] uppercase">
                        {a.rulesTitle}
                      </span>
                      <span className="font-mono text-xs text-warn uppercase tracking-[0.12em]">
                        100 → 75 → 50 → 25 PTS
                      </span>
                    </div>
                    <p className="font-body text-sm text-fg-dim leading-relaxed">{a.guessCareerSpec}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {["VKS", "→", "LOUD", "→", "SEN"].map((item, idx) => (
                        <span
                          key={`${item}-${idx}`}
                          className={
                            item === "→"
                              ? "font-mono text-xs text-muted-fg"
                              : "border border-border/80 bg-card/70 px-3 py-1.5 font-display text-xs font-bold uppercase text-white"
                          }
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-5 border-t border-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-col">
                <span className="font-mono text-xs text-muted-fg tracking-[0.16em] uppercase">
                  {a.localProgressLabel}
                </span>
                <span className="font-body text-sm font-semibold text-fg-dim mt-0.5">
                  {footerStatusText}
                </span>
              </div>

              <Link
                to={cta.to}
                className="clip-btn inline-flex items-center gap-2 px-5 py-2.5 font-display text-xs font-extrabold tracking-[0.1em] uppercase text-background no-underline transition-transform hover:translate-x-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                style={{ background: active.accent }}
              >
                {cta.label}
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
