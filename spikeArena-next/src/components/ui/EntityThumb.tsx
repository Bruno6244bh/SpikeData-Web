import AssetImage from "@/components/ui/AssetImage";
import { DEFAULT_PLAYER_SILHOUETTE, getPlayerPhotoUrl, getTeamLogoUrl } from "@/lib/assets";

export type EntityKind = "player" | "team";

/**
 * Small square picture for search results and lists: a player's photo (silhouette when
 * missing) or a team logo (initials when missing). Decorative: the name sits next to it.
 */
export default function EntityThumb({
  kind,
  src,
  name,
  className = "w-8 h-8",
}: {
  kind: EntityKind;
  /** Raw URL or media path as the API sends it. */
  src?: string | null;
  name: string;
  className?: string;
}) {
  const isPlayer = kind === "player";
  return (
    <span aria-hidden="true" className="contents">
      <AssetImage
        src={isPlayer ? getPlayerPhotoUrl(src) : getTeamLogoUrl(src)}
        fallbackSrc={isPlayer ? DEFAULT_PLAYER_SILHOUETTE : null}
        alt={name}
        className={`shrink-0 overflow-hidden border border-border bg-card-alt ${
          isPlayer ? "object-cover object-top" : "object-contain p-0.5"
        } ${className}`}
      />
    </span>
  );
}
