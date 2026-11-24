import { Trophy, Crown, Flame, Plus, ChevronRight, Users } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

const TOP = [
  { name: "TenZ_fan", points: 4820, color: "#ff4655" },
  { name: "AceClutch", points: 4310, color: "#00d4aa" },
  { name: "OmenMain", points: 3990, color: "#b39ddb" },
];

const RANK_COLORS = ["#f5a623", "#a8b0c8", "#c07a4a"];

export default function ArenaBottomBand() {
  const { t } = useLanguage();
  const a = t.arena;

  const hall = [
    { icon: Trophy, label: a.hallScore, value: "5.240", accent: "#f5a623" },
    { icon: Flame, label: a.hallStreak, value: "21", accent: "#ff4655" },
    { icon: Crown, label: a.hallBracket, value: "100%", accent: "#00d4aa" },
  ];

  return (
    <section className="relative clip-card border border-border bg-card/60 backdrop-blur-sm overflow-hidden grid lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-border/70">
      <div className="absolute inset-0 arena-speedlines opacity-40 pointer-events-none" />

      {/* Ranking */}
      <div className="relative p-5">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="w-4 h-4 text-primary" />
          <span className="font-display text-sm font-black tracking-[0.14em] uppercase text-white">
            {a.topTitle}
          </span>
        </div>
        <div className="space-y-1.5">
          {TOP.map((row, i) => (
            <div key={row.name} className="row-hover flex items-center gap-3 px-2 py-1.5">
              <span
                className="w-5 text-center font-display text-sm font-black tabular-nums"
                style={{ color: RANK_COLORS[i] }}
              >
                {i + 1}
              </span>
              <span
                className="w-6 h-6 flex items-center justify-center flex-shrink-0 font-display text-[10px] font-black"
                style={{ background: `${row.color}26`, border: `1px solid ${row.color}66`, color: row.color }}
              >
                {row.name.charAt(0)}
              </span>
              <span className="flex-1 truncate text-[13px] text-fg-dim">{row.name}</span>
              <span className="font-mono text-[11px] text-white tabular-nums">
                {row.points.toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Hall of fame */}
      <div className="relative p-5">
        <div className="flex items-center gap-2 mb-3">
          <Crown className="w-4 h-4 text-warn" />
          <span className="font-display text-sm font-black tracking-[0.14em] uppercase text-white">
            {a.hallTitle}
          </span>
        </div>
        <div className="space-y-2">
          {hall.map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <div
                className="w-8 h-8 flex items-center justify-center border flex-shrink-0"
                style={{ background: `${item.accent}1f`, borderColor: `${item.accent}55` }}
              >
                <item.icon className="w-4 h-4" style={{ color: item.accent }} />
              </div>
              <span className="font-mono text-[9px] text-muted-fg tracking-[0.12em] uppercase">
                {item.label}
              </span>
              <span
                className="ml-auto font-display text-lg font-black tabular-nums"
                style={{ color: item.accent }}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Create league */}
      <div className="relative p-5">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-accent" />
          <span className="font-display text-sm font-black tracking-[0.14em] uppercase text-white">
            {a.leaguesTitle}
          </span>
        </div>
        <p className="text-[11px] text-muted-fg leading-relaxed">{a.leaguesDesc}</p>
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <button className="clip-btn inline-flex items-center gap-1.5 bg-primary text-white font-display text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 border-none cursor-pointer hover:opacity-90 transition-opacity">
            <Plus className="w-3.5 h-3.5" />
            {a.leaguesCta}
          </button>
          <button className="clip-btn inline-flex items-center gap-1.5 bg-white/6 text-fg-dim font-display text-[11px] font-bold tracking-[0.1em] uppercase px-3 py-1.5 border-none cursor-pointer hover:text-white transition-colors">
            {a.leaguesJoin}
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
