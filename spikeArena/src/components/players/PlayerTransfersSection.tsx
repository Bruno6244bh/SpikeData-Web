import { ArrowRight, ArrowLeftRight, ExternalLink, Calendar } from "lucide-react";
import type { PlayerTransferItem } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import { safeExternalUrl } from "@/lib/safeUrl";

interface PlayerTransfersSectionProps {
  transfers: PlayerTransferItem[];
}

export default function PlayerTransfersSection({ transfers }: PlayerTransfersSectionProps) {
  const { t, formatDate } = useLanguage();

  const getTransferTypeBadge = (type?: string | null) => {
    switch (type?.toLowerCase()) {
      case "transfer":
        return {
          label: t.players.transferTypeTransfer,
          color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/40",
        };
      case "free_agent":
        return {
          label: t.players.transferTypeFreeAgent,
          color: "bg-sky-500/15 text-sky-400 border-sky-500/40",
        };
      case "benched":
        return {
          label: t.players.transferTypeBenched,
          color: "bg-amber-500/15 text-amber-400 border-amber-500/40",
        };
      case "loan":
        return {
          label: t.players.transferTypeLoan,
          color: "bg-sky-500/15 text-sky-300 border-sky-500/40",
        };
      default:
        return {
          label: type ? type.toUpperCase() : t.players.transferTypeTransfer,
          color: "bg-white/10 text-fg-dim border-white/20",
        };
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col gap-1 pb-4 border-b border-border-red/40">
        <div className="flex items-center gap-2.5">
          <ArrowLeftRight className="w-5 h-5 text-primary" />
          <h2 className="font-display text-2xl sm:text-3xl font-black text-white tracking-wide uppercase">
            {t.players.transfersTitle}
          </h2>
          <span className="font-mono text-xs text-muted-fg px-2 py-0.5 rounded-xs bg-white/5 border border-white/10">
            {transfers.length}
          </span>
        </div>
        <p className="font-body text-[13.5px] text-muted-fg max-w-2xl">
          {t.players.transfersSubtitle}
        </p>
      </div>

      {/* Timeline List */}
      {transfers.length > 0 ? (
        <div className="relative pl-6 sm:pl-8 flex flex-col gap-6 before:absolute before:left-[11px] sm:before:left-[15px] before:top-3 before:bottom-3 before:w-[2px] before:bg-gradient-to-b before:from-primary before:via-border-red before:to-white/10">
          {transfers.map((item, idx) => {
            const badge = getTransferTypeBadge(item.transfer_type);
            const fromLogo = item.from_team ? getTeamLogoUrl(item.from_team.logo_url) : null;
            const toLogo = item.to_team ? getTeamLogoUrl(item.to_team.logo_url) : null;

            return (
              <div key={item.id || idx} className="relative flex flex-col gap-2">
                {/* Timeline node icon */}
                <div className="absolute -left-[30px] sm:-left-[35px] top-4 w-4 h-4 rounded-full bg-[#13151b] border-2 border-primary flex items-center justify-center shadow-[0_0_10px_rgba(255,70,85,0.6)]">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                </div>

                {/* Transfer Card */}
                <div className="clip-card bg-card border border-border-red/60 hover:border-border-red p-4 sm:p-5 transition-all">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Move: From Team -> To Team */}
                    <div className="flex items-center gap-3 sm:gap-5 flex-wrap">
                      {/* From Team */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center p-1.5 overflow-hidden flex-shrink-0">
                          <AssetImage
                            src={fromLogo}
                            alt={item.from_team?.name || "Team"}
                            fallbackLabel={item.from_team?.tag || "FA"}
                            className="w-full h-full object-contain"
                            fallbackClassName="border-none bg-transparent text-xs"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs uppercase text-muted-fg font-bold">
                            {t.players.from}
                          </span>
                          <span className="font-display text-[15px] font-bold text-white tracking-wide">
                            {item.from_team?.name || "Free Agent"}
                          </span>
                        </div>
                      </div>

                      {/* Direction Arrow */}
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 border border-white/10 text-primary">
                        <ArrowRight className="w-4 h-4" />
                      </div>

                      {/* To Team */}
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center p-1.5 overflow-hidden flex-shrink-0">
                          <AssetImage
                            src={toLogo}
                            alt={item.to_team?.name || "Team"}
                            fallbackLabel={item.to_team?.tag || "TM"}
                            className="w-full h-full object-contain"
                            fallbackClassName="border-none bg-transparent text-xs"
                          />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-mono text-xs uppercase text-muted-fg font-bold">
                            {t.players.to}
                          </span>
                          <span className="font-display text-[15px] font-bold text-white tracking-wide">
                            {item.to_team?.name || "Inactive / Bench"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right side: Type badge, Date and Source */}
                    <div className="flex items-center gap-3 flex-wrap sm:flex-nowrap border-t sm:border-t-0 pt-2 sm:pt-0 border-white/5">
                      {/* Transfer Type Badge */}
                      <span
                        className={`clip-badge px-2.5 py-0.5 border font-display text-xs font-bold tracking-wider uppercase ${badge.color}`}
                      >
                        {badge.label}
                      </span>

                      {/* Date */}
                      {item.transfer_date && (
                        <div className="flex items-center gap-1.5 font-mono text-xs text-muted-fg whitespace-nowrap">
                          <Calendar className="w-3 h-3 text-muted-fg" />
                          <span>{formatDate(item.transfer_date)}</span>
                        </div>
                      )}

                      {/* Source Link */}
                      {safeExternalUrl(item.source_url) && (
                        <a
                          href={safeExternalUrl(item.source_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-fg hover:text-primary transition-colors p-1"
                          title={t.players.viewSource}
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="clip-card bg-card border border-border p-10 text-center text-muted-fg font-mono text-sm">
          {t.players.noTransfers}
        </div>
      )}
    </div>
  );
}
