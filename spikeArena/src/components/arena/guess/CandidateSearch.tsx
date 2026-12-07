import { useMemo } from "react";
import EntityThumb, { type EntityKind } from "@/components/ui/EntityThumb";
import SearchCombobox from "@/components/ui/SearchCombobox";
import type { GuessCandidate } from "@/types/arena";

/** The guess games' search: filters the daily candidates and shows each with its picture. */
export default function CandidateSearch({
  kind,
  candidates,
  excludeIds,
  query,
  onQueryChange,
  onPick,
  busy,
  placeholder,
  emptyText,
}: {
  kind: EntityKind;
  candidates: GuessCandidate[];
  /** Already tried, so no longer offered. */
  excludeIds: number[];
  query: string;
  onQueryChange: (query: string) => void;
  onPick: (candidate: GuessCandidate) => void;
  busy: boolean;
  placeholder: string;
  emptyText: string;
}) {
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const excluded = new Set(excludeIds);
    // Names that start with the query come first.
    const rank = (c: GuessCandidate) => (c.name.toLowerCase().startsWith(q) ? 0 : 1);
    return candidates
      .filter(
        (c) =>
          !excluded.has(c.id) &&
          (c.name.toLowerCase().includes(q) || c.detail?.toLowerCase().includes(q))
      )
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 15);
  }, [candidates, excludeIds, query]);

  return (
    <SearchCombobox
      query={query}
      onQueryChange={onQueryChange}
      options={matches}
      getKey={(c) => c.id}
      onSelect={onPick}
      busy={busy}
      placeholder={placeholder}
      emptyText={emptyText}
      renderOption={(c) => (
        <>
          <EntityThumb kind={kind} src={c.imageUrl} name={c.name} />
          <span className="min-w-0 flex-1 truncate font-display text-sm font-bold uppercase text-white">
            {c.name}
          </span>
          <span className="shrink-0 font-mono text-xs text-muted-fg">{c.detail ?? ""}</span>
        </>
      )}
    />
  );
}
