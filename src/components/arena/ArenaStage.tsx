import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ListChecks,
  Swords,
  Crosshair,
  Building2,
  ChevronRight,
  Lock,
  Flame,
  Target,
  Trophy,
  Zap,
  Plus,
  Grid3x3,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getAgentCdnFallbackPortrait } from "@/lib/assets";

type ModeId = "valogrid" | "pickem" | "fantasy" | "guess-player" | "guess-org";

interface Match {
  a: string;
  b: string;
  ac: string;
  bc: string;
  pick: "a" | "b";
  status: "pending" | "live" | "locked";
}

const MATCHES: Match[] = [
  { a: "SEN", b: "FNC", ac: "#ff4655", bc: "#00d4aa", pick: "a", status: "pending" },
  { a: "PRX", b: "EDG", ac: "#b39ddb", bc: "#f5a623", pick: "b", status: "live" },
  { a: "G2", b: "TH", ac: "#00d4aa", bc: "#7a839a", pick: "a", status: "locked" },
  { a: "T1", b: "DRX", ac: "#f5a623", bc: "#ff4655", pick: "a", status: "locked" },
];

const ROSTER: { role: string; name: string; salary: string }[] = [
  { role: "Duelist", name: "TenZ", salary: "1.200" },
  { role: "Initiator", name: "Boostio", salary: "1.050" },
  { role: "Controller", name: "OmenMain", salary: "900" },
  { role: "Sentinel", name: "", salary: "" },
  { role: "Flex", name: "", salary: "" },
];

const ORGS = [
  { code: "SEN", color: "#ff4655" },
  { code: "FNC", color: "#00d4aa" },
  { code: "PRX", color: "#b39ddb" },
  { code: "DRX", color: "#f5a623" },
];

const BUDGET_USED = 45;

function TeamBadge({ code, color, active }: { code: string; color: string; active: boolean }) {
  return (
    <span
      className="clip-badge inline-flex items-center justify-center min-w-[54px] px-2.5 py-1.5 font-display text-[12px] font-black tracking-[0.08em] transition-all duration-300"
      style={{
        background: active ? `${color}26` : "rgba(255,255,255,0.03)",
        border: `1px solid ${active ? `${color}99` : "rgba(255,255,255,0.07)"}`,
        color: active ? color : "#7a839a",
      }}
    >
      {code}
    </span>
  );
}

export default function ArenaStage() {
  const { t } = useLanguage();
  const a = t.arena;
  const [mode, setMode] = useState<ModeId>("valogrid");

  const modes: { id: ModeId; icon: LucideIcon; accent: string; tag: string; title: string; desc: string }[] = [
    { id: "valogrid", icon: Grid3x3, accent: "#ff4655", tag: a.arcadeTag, title: a.games.valogrid.title, desc: a.games.valogrid.desc },
    { id: "pickem", icon: ListChecks, accent: "#ff4655", tag: a.compTag, title: a.games.pickem.title, desc: a.games.pickem.desc },
    { id: "fantasy", icon: Swords, accent: "#f5a623", tag: a.compTag, title: a.games.fantasy.title, desc: a.games.fantasy.desc },
    { id: "guess-player", icon: Crosshair, accent: "#00d4aa", tag: a.arcadeTag, title: a.games.guessPlayer.title, desc: a.games.guessPlayer.desc },
    { id: "guess-org", icon: Building2, accent: "#7a839a", tag: a.arcadeTag, title: a.games.guessOrg.title, desc: a.games.guessOrg.desc },
  ];

  const active = modes.find((m) => m.id === mode) ?? modes[0];
  const competitive = active.tag === a.compTag;

  const cta =
    mode === "pickem"
      ? { label: a.continuePicks, to: "/arena/pickem" }
      : mode === "fantasy"
        ? { label: a.manageRoster, to: "/arena/fantasy" }
        : { label: a.startPlaying, to: `/arena/${mode}` };

  const statusMeta = (m: Match) => {
    if (m.status === "live") return { label: a.liveNow, color: "#ff4655" };
    if (m.status === "locked") return { label: a.statusLocked, color: "#7a839a" };
    return { label: a.statusPending, color: "#00d4aa" };
  };

  const stats = competitive
    ? [
        { icon: Zap, label: a.points, value: "1.240" },
        { icon: Trophy, label: a.yourRank, value: "#128" },
        { icon: Target, label: a.accuracy, value: "61%" },
      ]
    : [
        { icon: Flame, label: a.bestStreak, value: "7" },
        { icon: Target, label: a.accuracy, value: "74%" },
        { icon: Zap, label: a.points, value: "980" },
      ];

  return (
    <section className="relative clip-card border border-border bg-card/60 backdrop-blur-sm overflow-hidden">
      <div className="grid lg:grid-cols-[224px_1fr] min-h-[520px]">
        {/* Mode rail */}
        <div className="flex lg:flex-col gap-1.5 p-2.5 border-b lg:border-b-0 lg:border-r border-border/70 overflow-x-auto lg:overflow-visible">
          <div className="hidden lg:flex items-center gap-2 px-3 py-2.5 font-mono text-[8px] text-muted-fg tracking-[0.2em] uppercase">
            <span className="w-1 h-1 rounded-full bg-primary live-dot" />
            {a.selectMode}
          </div>
          {modes.map((m) => {
            const isActive = m.id === mode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`group relative flex items-center gap-3 px-3 py-3 text-left border-l-2 border-l-transparent cursor-pointer transition-all duration-300 whitespace-nowrap lg:whitespace-normal flex-shrink-0 lg:w-full ${
                  isActive ? "bg-white/[0.03]" : "hover:bg-white/[0.02]"
                }`}
                style={isActive ? { borderLeftColor: m.accent } : undefined}
              >
                <div
                  className="w-9 h-9 flex items-center justify-center border flex-shrink-0 transition-colors duration-300"
                  style={{
                    background: isActive ? `${m.accent}1f` : "transparent",
                    borderColor: isActive ? `${m.accent}66` : "rgba(255,255,255,0.07)",
                  }}
                >
                  <m.icon className="w-4 h-4" style={{ color: isActive ? m.accent : "#7a839a" }} />
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={`font-display text-[13px] font-bold uppercase tracking-[0.06em] truncate transition-colors ${
                      isActive ? "text-white" : "text-muted-fg group-hover:text-fg-dim"
                    }`}
                  >
                    {m.title}
                  </div>
                  <div
                    className="font-mono text-[8px] uppercase tracking-[0.14em] mt-0.5"
                    style={{ color: m.tag === a.compTag ? m.accent : "#7a839a" }}
                  >
                    {m.tag}
                  </div>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 flex-shrink-0" style={{ color: m.accent }} />}
              </button>
            );
          })}
        </div>

        {/* Stage */}
        <div key={mode} className="arena-stage-in relative overflow-hidden">
          <div
            className="absolute inset-0 transition-colors duration-700"
            style={{ background: `radial-gradient(circle at 88% 0%, ${active.accent}20, transparent 55%)` }}
          />
          <span className="pointer-events-none absolute -right-2 top-1/2 -translate-y-1/2 hidden xl:block font-display text-[130px] font-black text-white/[0.02] select-none uppercase">
            {active.title}
          </span>

          <div className="relative p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className="clip-badge px-2 py-0.5 font-display text-[9px] font-bold tracking-[0.16em] uppercase text-white"
                style={{ background: active.accent }}
              >
                {active.tag}
              </span>
              <span className="font-mono text-[9px] tracking-[0.2em] uppercase text-muted-fg">{a.season}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-black text-white uppercase tracking-tight leading-none">
              {active.title}
            </h2>
            <p className="text-sm text-muted-fg mt-2 max-w-xl">{active.desc}</p>

            <div className="mt-5">
              {mode === "valogrid" && (
                <div className="grid grid-cols-4 gap-2 max-w-md">
                  <div className="border border-border-red bg-background/60 p-2 font-mono text-[8px] uppercase text-primary flex items-center justify-center">
                    3 × 3
                  </div>
                  {["LOUD", "SEN", "FNC"].map((col) => (
                    <div key={col} className="border border-border bg-background/60 p-2 text-center font-display text-xs font-bold text-white">
                      {col}
                    </div>
                  ))}
                  {[
                    { row: "BR", cells: ["aspas", "Sacy", null] },
                    { row: "DUELIST", cells: ["Less", "TenZ", "Derke"] },
                    { row: "IGL", cells: ["Saadhak", null, "Boaster"] },
                  ].map((r) => (
                    <div key={r.row} className="contents">
                      <div className="border border-border bg-background/60 p-2 flex items-center font-display text-[11px] font-bold text-fg-dim">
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
              )}

              {mode === "pickem" && (
                <div className="space-y-2">
                  <div className="font-mono text-[9px] text-muted-fg tracking-[0.18em] uppercase">
                    {a.bracketTitle}
                  </div>
                  {MATCHES.map((m, i) => {
                    const st = statusMeta(m);
                    return (
                      <div
                        key={i}
                        className="flex items-center gap-3 border border-border/70 bg-background/40 px-3 py-2.5 transition-colors hover:border-border-red"
                      >
                        <TeamBadge code={m.a} color={m.ac} active={m.pick === "a"} />
                        <span className="font-display text-[10px] text-muted-fg tracking-[0.1em]">VS</span>
                        <TeamBadge code={m.b} color={m.bc} active={m.pick === "b"} />
                        <div className="ml-auto flex items-center gap-2">
                          <span className="hidden sm:inline font-mono text-[8px] text-muted-fg/70 uppercase tracking-[0.1em]">
                            {a.yourPick}
                          </span>
                          <span
                            className="font-mono text-[9px] uppercase tracking-[0.1em]"
                            style={{ color: st.color }}
                          >
                            {st.label}
                          </span>
                          {m.status === "live" && <span className="w-1.5 h-1.5 rounded-full bg-primary live-dot" />}
                          {m.status === "locked" && <Lock className="w-3 h-3 text-muted-fg" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {mode === "fantasy" && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="font-mono text-[9px] text-muted-fg tracking-[0.18em] uppercase">
                      {a.rosterTitle}
                    </span>
                    <span className="font-mono text-[9px] text-muted-fg tracking-[0.12em] uppercase">
                      {a.budget}{" "}
                      <span className="text-white">
                        {BUDGET_USED}% · 2.250/5.000
                      </span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {ROSTER.map((slot) => {
                      const empty = !slot.name;
                      return (
                        <div
                          key={slot.role}
                          className={`clip-card border p-3 flex flex-col gap-2 min-h-[104px] ${
                            empty ? "border-dashed border-border/70 bg-transparent" : "border-border bg-background/40"
                          }`}
                        >
                          <span className="font-mono text-[8px] text-muted-fg tracking-[0.14em] uppercase">
                            {(t.roles as Record<string, string>)[slot.role] ?? slot.role}
                          </span>
                          {empty ? (
                            <div className="flex-1 flex flex-col items-center justify-center gap-1.5 text-muted-fg">
                              <Plus className="w-4 h-4" />
                              <span className="font-display text-[10px] font-bold tracking-[0.12em] uppercase">
                                {a.emptySlot}
                              </span>
                            </div>
                          ) : (
                            <>
                              <span className="font-display text-base font-black text-white uppercase leading-none truncate">
                                {slot.name}
                              </span>
                              <span className="font-mono text-[9px] text-accent mt-auto">
                                ${slot.salary}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <div className="stat-bar-track mt-4">
                    <div className="progress-red h-full rounded-sm" style={{ width: `${BUDGET_USED}%` }} />
                  </div>
                </div>
              )}

              {mode === "guess-player" && (
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="relative aspect-[4/3] border border-border-red bg-background/60 overflow-hidden">
                    <img
                      src={getAgentCdnFallbackPortrait("reyna")}
                      alt=""
                      aria-hidden
                      className="absolute inset-0 w-full h-full object-cover object-top arena-blur-pulse opacity-60"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <div className="absolute inset-0 arcade-scanlines opacity-30" />
                    <div className="absolute inset-0 grid place-items-center">
                      <div className="relative w-20 h-20">
                        <span className="absolute left-1/2 top-0 h-full w-px bg-primary/70 -translate-x-1/2" />
                        <span className="absolute top-1/2 left-0 w-full h-px bg-primary/70 -translate-y-1/2" />
                        <span className="absolute inset-[38%] border border-primary/70 rounded-full" />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    <div className="font-display text-2xl font-black text-white uppercase leading-none">
                      {a.mysteryTitle}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { l: a.hintRole, v: t.roles.Duelist },
                        { l: a.hintTeam, v: "SEN" },
                        { l: a.hintCountry, v: "BR" },
                      ].map((hint) => (
                        <span
                          key={hint.l}
                          className="clip-badge border border-border bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] tracking-[0.1em] uppercase text-muted-fg"
                        >
                          {hint.l} <span className="text-fg-dim ml-1">{hint.v}</span>
                        </span>
                      ))}
                    </div>
                    <div>
                      <div className="font-mono text-[9px] text-muted-fg tracking-[0.14em] uppercase mb-1.5">
                        {a.triesLeft} · 2
                      </div>
                      <div className="flex gap-1.5">
                        {Array.from({ length: 6 }, (_, i) => (
                          <span
                            key={i}
                            className="w-3 h-3 rotate-45"
                            style={{
                              background: i < 4 ? "#ff4655" : "transparent",
                              border: `1px solid ${i < 4 ? "#ff4655" : "rgba(255,255,255,0.15)"}`,
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {mode === "guess-org" && (
                <div>
                  <div className="font-mono text-[9px] text-muted-fg tracking-[0.18em] uppercase mb-2.5">
                    {a.pickOrg}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {ORGS.map((org) => (
                      <button
                        key={org.code}
                        type="button"
                        className="group clip-card border border-border bg-background/40 py-6 flex flex-col items-center gap-2 cursor-pointer transition-all duration-300 hover:-translate-y-0.5"
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = org.color;
                          e.currentTarget.style.boxShadow = `0 0 22px ${org.color}33`;
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = "";
                          e.currentTarget.style.boxShadow = "";
                        }}
                      >
                        <span
                          className="clip-badge w-12 h-12 flex items-center justify-center font-display text-base font-black"
                          style={{ background: `${org.color}1f`, border: `1px solid ${org.color}66`, color: org.color }}
                        >
                          {org.code}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-fg group-hover:text-fg-dim">
                          {org.code}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 pt-5 border-t border-border flex flex-wrap items-center gap-x-7 gap-y-4">
              {stats.map((s) => (
                <div key={s.label} className="flex items-center gap-2.5">
                  <s.icon className="w-4 h-4" style={{ color: active.accent }} />
                  <div>
                    <div className="font-display text-lg font-black text-white leading-none tabular-nums">
                      {s.value}
                    </div>
                    <div className="font-mono text-[8px] text-muted-fg tracking-[0.14em] uppercase mt-0.5">
                      {s.label}
                    </div>
                  </div>
                </div>
              ))}

              <Link
                to={cta.to}
                className="ml-auto clip-btn inline-flex items-center gap-2 px-4 py-2 font-display text-[12px] font-bold tracking-[0.1em] uppercase text-white no-underline transition-transform hover:translate-x-0.5"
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
