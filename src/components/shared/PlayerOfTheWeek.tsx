import { useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, RefreshCw } from "lucide-react";
import { usePlayerOfTheWeek } from "@/api/hooks/useStats";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import { useLanguage } from "@/context/LanguageContext";
import {
  DEFAULT_PLAYER_SILHOUETTE,
  getCountryCode,
  getCountryFlagUrl,
  getPlayerPhotoUrl,
  getTeamLogoUrl,
} from "@/lib/assets";
import { formatDayMonth, formatPercent, formatRating } from "@/lib/formatters";

export default function PlayerOfTheWeek() {
  const { t } = useLanguage();
  const { data, isLoading, isError, refetch } = usePlayerOfTheWeek();
  const [logoError, setLogoError] = useState(false);
  const [photoError, setPhotoError] = useState(false);
  const [flagError, setFlagError] = useState(false);

  if (isLoading) {
    return (
      <div className="clip-card bg-card border border-border-red overflow-hidden">
        <Skeleton className="h-40" />
        <div className="grid grid-cols-3 border-t border-border-red">
          {[1, 2, 3].map((i) => (
            <div key={i} className="py-3 text-center">
              <Skeleton className="h-3 w-8 mx-auto mb-1" />
              <Skeleton className="h-5 w-12 mx-auto" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="clip-card bg-card border border-border-red p-4 space-y-2.5" role="alert">
        <div className="flex items-center gap-2 font-display text-xs tracking-[0.14em] uppercase text-primary font-bold">
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>{t.playerOfWeek.weeklyTitle}</span>
        </div>
        <p className="text-xs text-muted-fg font-mono">{t.common.sectionErrorTitle}</p>
        <Button variant="primary" size="sm" onClick={() => refetch()}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t.common.retry}</span>
        </Button>
      </div>
    );
  }

  if (!data || !data.player) {
    return (
      <div className="bg-card border border-border-red p-4">
        <div className="font-display text-xs tracking-[0.14em] uppercase text-muted-fg mb-2.5">
          {t.playerOfWeek.weeklyTitle}
        </div>
        <div className="text-xs text-muted-fg font-mono">{t.playerOfWeek.noData}</div>
      </div>
    );
  }

  const p = data.player;
  const playerName = p.ign || p.name || t.playerOfWeek.defaultPlayer;
  const resolvedPhotoUrl = getPlayerPhotoUrl(p.photo_url);
  const hasRealPhoto = !photoError && resolvedPhotoUrl !== DEFAULT_PLAYER_SILHOUETTE;
  const team = data.team;
  const teamLogo = getTeamLogoUrl(team?.logo_url || team?.logo_path);
  const countryCode = getCountryCode(p.country);
  const countryFlagUrl = getCountryFlagUrl(p.country);
  const stats = data.stats;
  const ratingValue = stats?.avg_rating_3 ?? stats?.avg_rating ?? stats?.regularized_rating_3;
  const formattedRating = formatRating(ratingValue);
  const acs = stats?.avg_acs ? Math.round(stats.avg_acs) : 0;
  const kd = stats?.avg_kd ? Number(stats.avg_kd) : 0;
  const hs = stats?.avg_hs_percent;
  // null = stat not collected, which must not be shown as zero
  const hasCombatDetails = stats?.clutches != null || stats?.multi_kills_2k != null;
  const period =
    data.week_start && data.week_end ? `${formatDayMonth(data.week_start)} – ${formatDayMonth(data.week_end)}` : "";

  // Build multikills string
  const mkParts: string[] = [];
  if (stats?.multi_kills_2k) mkParts.push(`${stats.multi_kills_2k} 2K`);
  if (stats?.multi_kills_3k) mkParts.push(`${stats.multi_kills_3k} 3K`);
  if (stats?.multi_kills_4k) mkParts.push(`${stats.multi_kills_4k} 4K`);
  if (stats?.multi_kills_5k) mkParts.push(`${stats.multi_kills_5k} 5K`);

  const multikillsStr = mkParts.length > 0 ? mkParts.join(" · ") : `0 ${t.playerOfWeek.multiKills}`;

  return (
    <div className="clip-card bg-card border border-border-red overflow-hidden relative">
      {/* Background photo */}
      <div className="relative h-40 overflow-hidden">
        {hasRealPhoto ? (
          <img
            src={resolvedPhotoUrl}
            alt={playerName}
            loading="lazy"
            onError={() => setPhotoError(true)}
            className="w-full h-full object-cover object-top brightness-[0.35] saturate-50"
          />
        ) : (
          <div className="w-full h-full bg-card-alt flex items-center justify-center">
            <img
              src={DEFAULT_PLAYER_SILHOUETTE}
              alt={playerName}
              className="h-full w-auto object-contain pt-3 opacity-25 select-none"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-card" />

        {/* Award badge */}
        <div className="absolute top-3 left-3">
          <div className="clip-badge bg-warn px-2.5 py-0.5 font-display text-xs font-extrabold text-black tracking-[0.14em]">
            {t.playerOfWeek.badge}
          </div>
        </div>

        {/* Rating Destaque */}
        <div className="absolute top-2.5 right-3.5 text-center">
          <div className="font-display text-[28px] sm:text-[32px] font-extrabold text-warn leading-none">{formattedRating}</div>
          <div className="font-mono text-xs text-warn/70 tracking-[0.1em]">{t.playerOfWeek.rating}</div>
        </div>

        {/* Name overlay */}
        <Link
          to={`/players/${p.vlr_id || p.id}`}
          className="absolute bottom-3.5 left-3.5 max-w-[calc(100%-8.5rem)] sm:max-w-[210px] group/player no-underline z-10"
          title={t.playerOfWeek.viewProfileHint}
        >
          <div className="font-display text-[26px] font-extrabold text-white leading-none tracking-[0.02em] truncate group-hover/player:text-primary transition-colors flex items-center gap-1">
            <span>{playerName}</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover/player:opacity-100 transition-opacity text-primary flex-shrink-0" />
          </div>
          <div className="font-mono text-xs text-primary mt-0.5 tracking-[0.08em] truncate">
            {team ? team.name : p.country ?? "—"}
          </div>
        </Link>

        {/* Nationality Flag & Org Logo */}
        {(p.country || team) && (
          <div className="absolute bottom-3 right-3.5 flex items-center gap-2">
            {p.country && (
              <div
                className="w-12 h-12 rounded-full bg-black/40 border border-white/10 backdrop-blur-xs flex items-center justify-center shadow-lg overflow-hidden"
                title={p.country}
              >
                {countryFlagUrl && !flagError ? (
                  <img
                    src={countryFlagUrl}
                    alt={p.country}
                    className="w-full h-full object-cover"
                    onError={() => setFlagError(true)}
                  />
                ) : (
                  <span className="font-display font-extrabold text-[12px] text-white/80 tracking-wider uppercase">
                    {countryCode || p.country.slice(0, 2)}
                  </span>
                )}
              </div>
            )}

            {team && (
              <div
                className="w-12 h-12 rounded-full bg-black/40 border border-white/10 backdrop-blur-xs flex items-center justify-center p-2 shadow-lg overflow-hidden"
                title={team.name}
              >
                {teamLogo && !logoError ? (
                  <img
                    src={teamLogo}
                    alt={team.name}
                    className="w-full h-full object-contain filter drop-shadow"
                    onError={() => setLogoError(true)}
                  />
                ) : (
                  <span className="font-display font-extrabold text-[12px] text-white/80 tracking-wider">
                    {team.tag || team.name.slice(0, 3).toUpperCase()}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 border-t border-border-red">
        {([
          ["K/D", kd.toFixed(2), "#00d4aa"],
          ["ACS", String(acs), "#fff"],
          ["HS%", hs == null ? "—" : formatPercent(Number(hs)), "#f5a623"],
        ] as [string, string, string][]).map(([label, value, color], idx) => (
          <div key={label} className={`py-3 text-center ${idx < 2 ? "border-r border-white/5" : ""}`}>
            <div className="font-mono text-xs text-muted-fg tracking-[0.1em] uppercase">{label}</div>
            <div className="font-display text-[20px] font-extrabold mt-0.5" style={{ color }}>{value}</div>
          </div>
        ))}
      </div>

      {/* Stats footer */}
      <div className="px-4 py-2.5 border-t border-white/4">
        <div className="flex items-center justify-between gap-2.5 mb-1.5">
          <span className="font-display text-[13px] font-bold text-accent">{stats?.maps_won ?? 0} {t.playerOfWeek.mapWins}</span>
          {period && <span className="font-mono text-xs text-muted-fg">{period}</span>}
        </div>
        {hasCombatDetails && (
          <div className="font-mono text-xs text-muted-fg leading-relaxed">
            {stats?.clutches ?? 0} {t.playerOfWeek.clutches} · {multikillsStr}
          </div>
        )}
      </div>
    </div>
  );
}

