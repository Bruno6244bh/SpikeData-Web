import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ExternalLink,
  Shield,
  Calendar,
  Globe,
  ArrowLeft,
  Twitter,
  Tv,
  Youtube,
  Instagram,
} from "lucide-react";
import type { PlayerDetailedProfile, PlayerDetailedStatsResponse } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl, getPlayerPhotoUrl } from "@/lib/assets";
import { formatRating } from "@/lib/formatters";

interface PlayerHeroHeaderProps {
  player: PlayerDetailedProfile;
  stats?: PlayerDetailedStatsResponse | null;
}

export default function PlayerHeroHeader({ player, stats }: PlayerHeroHeaderProps) {
  const { t } = useLanguage();
  const [photoError, setPhotoError] = useState(false);
  const [teamLogoError, setTeamLogoError] = useState(false);

  const team = player.current_team;
  const teamLogo = team ? getTeamLogoUrl(team.logo_url) : null;

  // Calculate age if birthday is provided
  let age: number | null = null;
  if (player.birthday) {
    const birthDate = new Date(player.birthday);
    const today = new Date();
    age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
  }

  const rating = formatRating(stats?.avg_rating_3 ?? stats?.avg_rating);
  const acs = stats?.avg_acs ? Math.round(stats.avg_acs) : "—";
  const kd = stats?.avg_kd_ratio ? Number(stats.avg_kd_ratio).toFixed(2) : "—";
  const hs = stats?.avg_hs_percent ? `${Number(stats.avg_hs_percent).toFixed(1)}%` : "—";
  const adr = stats?.avg_adr ? Math.round(Number(stats.avg_adr)) : "—";

  return (
    <div className="flex flex-col gap-4">
      {/* Top Breadcrumb / Back Link */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-display text-[13px] font-bold text-muted-fg hover:text-primary tracking-wider uppercase transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.players.backToList}
        </Link>

        {/* VLR Link */}
        {player.vlr_url && (
          <a
            href={player.vlr_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 text-fg-dim hover:text-white font-mono text-[11px] transition-colors rounded-xs"
          >
            <span>vlr.gg profile</span>
            <ExternalLink className="w-3 h-3 text-muted-fg" />
          </a>
        )}
      </div>

      {/* Main Cinematic Hero Banner */}
      <div className="clip-card relative bg-[#12161f] border border-border-red/80 p-5 sm:p-7 overflow-hidden">
        {/* Background glow & subtle watermark */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl pointer-events-none -mr-40 -mt-40" />
        <div className="absolute -bottom-10 -right-6 font-display font-black text-[120px] sm:text-[160px] text-white/[0.02] select-none pointer-events-none tracking-tighter">
          {player.ign.toUpperCase()}
        </div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* Left Column: Photo & Personal info */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 sm:gap-6 min-w-0">
            {/* Player Photo Frame */}
            <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-sm bg-gradient-to-b from-card-alt to-[#0a0d13] border-2 border-primary/50 shadow-[0_0_20px_rgba(255,70,85,0.2)] flex-shrink-0 overflow-hidden group">
              {player.photo_url && !photoError ? (
                <img
                  src={getPlayerPhotoUrl(player.photo_url)}
                  alt={player.ign}
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                  onError={() => setPhotoError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-card-alt">
                  <span className="font-display text-5xl font-extrabold text-muted-fg">
                    {player.ign.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}

              {/* Status Badge */}
              <div className="absolute top-1.5 left-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-black/70 backdrop-blur-xs border border-white/10 font-mono text-[9px] font-bold">
                {player.is_active ? (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-emerald-400">{t.players.activeStatus}</span>
                  </>
                ) : (
                  <>
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span className="text-rose-400">{t.players.inactiveStatus}</span>
                  </>
                )}
              </div>
            </div>

            {/* Name, IGN, Meta details */}
            <div className="flex flex-col min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                {/* Role Badge */}
                <span className="clip-badge px-2 py-0.5 bg-primary/20 border border-primary/40 font-display text-[11px] font-bold text-primary tracking-wider uppercase">
                  {player.role}
                </span>

                {/* Region or Country Badge */}
                {player.country && (
                  <span className="flex items-center gap-1 font-mono text-[11px] text-fg-dim px-2 py-0.5 bg-white/5 border border-white/10 rounded-xs">
                    <Globe className="w-3 h-3 text-muted-fg" />
                    {player.country.toUpperCase()}
                  </span>
                )}

                {/* Age */}
                {age !== null && (
                  <span className="flex items-center gap-1 font-mono text-[11px] text-muted-fg px-2 py-0.5 bg-white/5 border border-white/10 rounded-xs">
                    <Calendar className="w-3 h-3 text-muted-fg" />
                    {age} {t.players.ageYears}
                  </span>
                )}
              </div>

              {/* IGN */}
              <h1 className="font-display text-4xl sm:text-5xl font-black text-white tracking-wide uppercase leading-none">
                {player.ign}
              </h1>

              {/* Real Name */}
              {player.real_name && (
                <div className="font-body text-[15px] text-fg-dim font-medium mt-1">
                  {player.real_name}
                </div>
              )}

              {/* Socials Bar */}
              {player.socials && (
                <div className="flex items-center gap-2.5 mt-3">
                  {player.socials.twitter && (
                    <a
                      href={player.socials.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-fg hover:text-sky-400 transition-colors"
                      title="Twitter / X"
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                  )}
                  {player.socials.twitch && (
                    <a
                      href={player.socials.twitch}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-fg hover:text-purple-400 transition-colors"
                      title="Twitch"
                    >
                      <Tv className="w-4 h-4" />
                    </a>
                  )}
                  {player.socials.youtube && (
                    <a
                      href={player.socials.youtube}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-fg hover:text-rose-500 transition-colors"
                      title="YouTube"
                    >
                      <Youtube className="w-4 h-4" />
                    </a>
                  )}
                  {player.socials.instagram && (
                    <a
                      href={player.socials.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-muted-fg hover:text-pink-400 transition-colors"
                      title="Instagram"
                    >
                      <Instagram className="w-4 h-4" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Current Team Card */}
          {team && (
            <div className="flex items-center gap-4 p-3.5 sm:p-4 rounded-sm bg-black/40 border border-white/10 backdrop-blur-md self-stretch lg:self-auto min-w-[240px]">
              <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center p-2 flex-shrink-0">
                {teamLogo && !teamLogoError ? (
                  <img
                    src={teamLogo}
                    alt={team.name}
                    className="w-full h-full object-contain filter drop-shadow"
                    onError={() => setTeamLogoError(true)}
                  />
                ) : (
                  <Shield className="w-6 h-6 text-primary" />
                )}
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-mono text-[9px] uppercase tracking-wider text-muted-fg font-bold">
                  {t.players.currentTeam}
                </span>
                <span className="font-display text-[18px] font-extrabold text-white tracking-wide truncate">
                  {team.name}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="font-mono text-[10px] text-primary font-bold">
                    {team.tag || "VCT"}
                  </span>
                  <span className="text-white/20">•</span>
                  <span className="font-mono text-[10px] text-muted-fg">
                    {team.region}
                  </span>
                </div>
                {team.joined_at && (
                  <span className="font-mono text-[9px] text-muted-fg/70 mt-0.5">
                    {t.players.joinedIn} {team.joined_at}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Quick Stats Strip */}
        <div className="grid grid-cols-5 gap-2 mt-6 pt-5 border-t border-white/10">
          <div className="flex flex-col items-center justify-center p-2 rounded-xs bg-white/[0.02]">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-wider font-bold">
              {t.players.statRating}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-black text-amber-400 mt-0.5">
              {rating}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 rounded-xs bg-white/[0.02]">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-wider font-bold">
              {t.players.statAcs}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-black text-white mt-0.5">
              {acs}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 rounded-xs bg-white/[0.02]">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-wider font-bold">
              {t.players.statKd}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-black text-emerald-400 mt-0.5">
              {kd}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 rounded-xs bg-white/[0.02]">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-wider font-bold">
              {t.players.statHs}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-black text-sky-400 mt-0.5">
              {hs}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center p-2 rounded-xs bg-white/[0.02]">
            <span className="font-mono text-[9px] text-muted-fg uppercase tracking-wider font-bold">
              {t.players.statAdr}
            </span>
            <span className="font-display text-2xl sm:text-3xl font-black text-purple-400 mt-0.5">
              {adr}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
