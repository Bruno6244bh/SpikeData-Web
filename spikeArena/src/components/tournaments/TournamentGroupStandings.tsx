import { Link } from "react-router-dom";
import { CheckCircle2, Shield } from "lucide-react";
import type { TournamentGroupItem } from "@/api/types";
import { useLanguage } from "@/context/LanguageContext";
import { getTeamLogoUrl } from "@/lib/assets";
import AssetImage from "@/components/ui/AssetImage";
import Card from "@/components/ui/Card";

export default function TournamentGroupStandings({ groups }: { groups: TournamentGroupItem[] }) {
  const { t } = useLanguage();

  if (!groups || groups.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {groups.map((grp) => (
        <Card
          key={grp.id}
          padding="none"
          className="overflow-hidden border border-border shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]"
        >
          <div className="px-4 py-3 bg-card-alt/90 border-b border-border flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-black text-white uppercase tracking-wide leading-none">
                {grp.name}
              </h3>
              {grp.stage_name && grp.stage_name !== grp.name && (
                <span className="font-mono text-[10px] text-muted-fg uppercase">
                  {grp.stage_name}
                </span>
              )}
            </div>
            <span className="font-mono text-[11px] text-muted-fg uppercase">
              {grp.standings.length} {t.nav.teams.toLowerCase()}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border bg-card-alt/40 font-mono text-[10px] text-muted-fg uppercase tracking-wider">
                  <th className="py-2 px-3 w-10 text-center">#</th>
                  <th className="py-2 px-3">{t.nav.teams}</th>
                  <th className="py-2 px-3 text-center">W - L</th>
                  <th className="py-2 px-3 text-center hidden sm:table-cell">Maps</th>
                  <th className="py-2 px-3 text-right hidden sm:table-cell">+/-</th>
                  <th className="py-2 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border font-mono text-xs tabular-nums">
                {grp.standings.map((row) => {
                  const diff = row.round_differential;
                  return (
                    <tr
                      key={`${grp.id}-${row.team_id}`}
                      className={`even:bg-white/[0.015] hover:bg-white/[0.03] transition-colors ${
                        row.is_advanced ? "border-l-2 border-l-accent" : ""
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center font-bold">
                        <span
                          className={`inline-flex items-center justify-center w-6 h-6 text-[11px] ${
                            row.is_advanced
                              ? "bg-accent/15 text-accent border border-accent/40"
                              : "text-muted-fg"
                          }`}
                        >
                          {row.rank}
                        </span>
                      </td>

                      <td className="py-2.5 px-3">
                        <Link
                          to={`/teams/${row.team_vlr_id || row.team_id}`}
                          className="flex items-center gap-2.5 no-underline group"
                        >
                          <div className="w-7 h-7 clip-badge bg-card-alt border border-border p-1 flex items-center justify-center flex-shrink-0">
                            {row.team_logo_url ? (
                              <AssetImage
                                src={getTeamLogoUrl(row.team_logo_url)}
                                alt={row.team_name}
                                fallbackLabel={row.team_tag || "VCT"}
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <Shield className="w-3.5 h-3.5 text-muted-fg" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <span className="font-display text-sm font-extrabold text-white uppercase truncate block group-hover:text-primary transition-colors">
                              {row.team_name}
                            </span>
                          </div>
                        </Link>
                      </td>

                      <td className="py-2.5 px-3 text-center font-bold">
                        <span className="text-accent">{row.matches_won}</span>
                        <span className="text-muted-fg mx-1">-</span>
                        <span className="text-red-400">{row.matches_lost}</span>
                      </td>

                      <td className="py-2.5 px-3 text-center text-fg-dim hidden sm:table-cell">
                        {row.maps_won}-{row.maps_lost}
                      </td>

                      <td
                        className={`py-2.5 px-3 text-right font-bold hidden sm:table-cell ${
                          diff > 0
                            ? "text-emerald-400"
                            : diff < 0
                            ? "text-red-400"
                            : "text-muted-fg"
                        }`}
                      >
                        {diff > 0 ? `+${diff}` : diff}
                      </td>

                      <td className="py-2.5 px-3 text-right">
                        {row.is_advanced ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-accent/15 border border-accent/35 text-accent text-[10px] font-bold uppercase">
                            <CheckCircle2 className="w-3 h-3" />
                            {row.advancement_dest || t.vct.qualifiedBadge}
                          </span>
                        ) : (
                          <span className="text-[10px] text-muted-fg uppercase">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
    </div>
  );
}
