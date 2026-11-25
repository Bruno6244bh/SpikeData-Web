import { Trophy, Medal, Crown, Shield } from "lucide-react";
import type { PlayerTrophy } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";

interface PlayerTrophiesSectionProps {
  trophies: PlayerTrophy[];
}

export default function PlayerTrophiesSection({ trophies }: PlayerTrophiesSectionProps) {
  const { t } = useLanguage();

  const getPlacementBadge = (placement: 1 | 2 | 3) => {
    switch (placement) {
      case 1:
        return {
          label: t.players.firstPlace,
          icon: <Crown className="w-5 h-5 text-amber-400" />,
          cardBg: "from-amber-500/10 via-card to-card border-amber-500/40",
          tagBg: "bg-amber-400/20 text-amber-300 border-amber-400/40",
          glow: "shadow-[0_0_20px_rgba(245,166,35,0.15)]",
        };
      case 2:
        return {
          label: t.players.secondPlace,
          icon: <Medal className="w-5 h-5 text-slate-300" />,
          cardBg: "from-slate-400/10 via-card to-card border-slate-400/40",
          tagBg: "bg-slate-300/20 text-slate-200 border-slate-300/40",
          glow: "shadow-[0_0_15px_rgba(200,210,230,0.1)]",
        };
      case 3:
        return {
          label: t.players.thirdPlace,
          icon: <Medal className="w-5 h-5 text-amber-600" />,
          cardBg: "from-amber-700/10 via-card to-card border-amber-700/40",
          tagBg: "bg-amber-700/20 text-amber-400 border-amber-700/40",
          glow: "shadow-[0_0_15px_rgba(180,100,40,0.1)]",
        };
    }
  };

  const getTierLabel = (tier: PlayerTrophy["event_tier"]) => {
    switch (tier) {
      case "champions":
        return { name: t.players.championsTier, color: "text-amber-400" };
      case "masters":
        return { name: t.players.mastersTier, color: "text-sky-400" };
      case "regional":
        return { name: t.players.regionalTier, color: "text-primary" };
      case "kickoff":
        return { name: t.players.kickoffTier, color: "text-sky-400" };
      default:
        return { name: t.players.challengersTier, color: "text-emerald-400" };
    }
  };

  // Group or count
  const goldCount = trophies.filter((tr) => tr.placement === 1).length;
  const silverCount = trophies.filter((tr) => tr.placement === 2).length;
  const bronzeCount = trophies.filter((tr) => tr.placement === 3).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-red/40">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-5 h-5 text-amber-400" />
            <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide uppercase">
              {t.players.trophiesTitle}
            </h2>
            <span className="font-mono text-xs text-muted-fg px-2 py-0.5 rounded-xs bg-white/5 border border-white/10">
              {trophies.length}
            </span>
          </div>
          <p className="font-body text-[13.5px] text-muted-fg max-w-2xl">
            {t.players.trophiesSubtitle}
          </p>
        </div>

        {/* Podium Counters */}
        <div className="flex items-center gap-2 self-start sm:self-auto tabular-nums">
          <div className="clip-badge flex items-center gap-1.5 px-3 py-1 bg-amber-400/10 border border-amber-400/30 font-display text-[13px] font-bold text-amber-300">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>{goldCount}</span>
          </div>
          <div className="clip-badge flex items-center gap-1.5 px-3 py-1 bg-slate-400/10 border border-slate-400/30 font-display text-[13px] font-bold text-slate-300">
            <Medal className="w-3.5 h-3.5 text-slate-300" />
            <span>{silverCount}</span>
          </div>
          <div className="clip-badge flex items-center gap-1.5 px-3 py-1 bg-amber-700/10 border border-amber-700/30 font-display text-[13px] font-bold text-amber-500">
            <Medal className="w-3.5 h-3.5 text-amber-600" />
            <span>{bronzeCount}</span>
          </div>
        </div>
      </div>

      {/* Trophies Grid */}
      {trophies.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {trophies.map((tr) => {
            const place = getPlacementBadge(tr.placement);
            const tier = getTierLabel(tr.event_tier);

            return (
              <div
                key={tr.id}
                className={`clip-card relative bg-gradient-to-b ${place.cardBg} border p-5 flex flex-col justify-between gap-4 transition-all hover:translate-y-[-2px] ${place.glow}`}
              >
                {/* Top Badge: Placement & Year */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {place.icon}
                    <span
                      className={`clip-badge px-2 py-0.5 font-display text-xs font-black uppercase tracking-wider border ${place.tagBg}`}
                    >
                      {place.label}
                    </span>
                  </div>

                  <span className="font-mono text-[12px] font-bold text-white/70 px-2 py-0.5 rounded-xs bg-black/40 border border-white/10">
                    {tr.year}
                  </span>
                </div>

                {/* Tournament Name */}
                <div className="flex flex-col gap-1 my-1">
                  <span className={`font-mono text-xs font-bold uppercase tracking-wider ${tier.color}`}>
                    {tier.name}
                  </span>
                  <h3 className="font-display text-xl font-black text-white tracking-wide leading-tight">
                    {tr.tournament_name}
                  </h3>
                </div>

                {/* Bottom Bar: Team Represented */}
                <div className="flex items-center justify-between pt-3 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-muted-fg" />
                    <span className="font-mono text-xs text-muted-fg font-medium">
                      {t.players.defendingTeam}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-[14px] font-extrabold text-white tracking-wide uppercase">
                      {tr.team_name}
                    </span>
                    {tr.team_tag && (
                      <span className="font-mono text-xs text-primary font-bold">
                        [{tr.team_tag}]
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="clip-card bg-card border border-border p-10 text-center text-muted-fg font-mono text-sm">
          {t.players.noTrophies}
        </div>
      )}
    </div>
  );
}
