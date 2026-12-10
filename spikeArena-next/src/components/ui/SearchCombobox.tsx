import { useEffect, useId, useState, type ReactNode, type Ref } from "react";
import { Search } from "lucide-react";

interface SearchComboboxProps<T> {
  query: string;
  onQueryChange: (query: string) => void;
  /** Already filtered and ordered by the caller. */
  options: T[];
  getKey: (option: T) => string | number;
  renderOption: (option: T) => ReactNode;
  onSelect: (option: T) => void;
  isOptionDisabled?: (option: T) => boolean;
  /** Blocks every option, e.g. while a pick is being submitted. */
  busy?: boolean;
  placeholder: string;
  emptyText: string;
  /** Whether the list is on screen; by default only while something is typed. */
  open?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  autoFocusTarget?: boolean;
  /** Rendered between the input and the list. */
  children?: ReactNode;
  listClassName?: string;
}

/** Search box with a keyboard-navigable result list, shared by the Arena games. */
export default function SearchCombobox<T>({
  query,
  onQueryChange,
  options,
  getKey,
  renderOption,
  onSelect,
  isOptionDisabled,
  busy = false,
  placeholder,
  emptyText,
  open = query.trim() !== "",
  inputRef,
  autoFocusTarget = false,
  children,
  listClassName = "max-h-72",
}: SearchComboboxProps<T>) {
  const id = useId();
  const listId = `${id}-list`;
  const [activeIndex, setActiveIndex] = useState(0);
  // A new query starts again from the first result.
  useEffect(() => setActiveIndex(0), [query]);

  const total = options.length;
  const active = Math.min(activeIndex, Math.max(total - 1, 0));
  const optionId = (index: number) => `${id}-option-${index}`;
  const select = (option: T | undefined) => {
    if (option === undefined || busy || isOptionDisabled?.(option)) return;
    onSelect(option);
  };
  const move = (step: number) => {
    const next = (active + step + total) % total;
    setActiveIndex(next);
    document.getElementById(optionId(next))?.scrollIntoView?.({ block: "nearest" });
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-fg" />
        <input
          ref={inputRef}
          data-autofocus={autoFocusTarget || undefined}
          type="text"
          role="combobox"
          aria-label={placeholder}
          aria-expanded={open && total > 0}
          aria-controls={listId}
          aria-activedescendant={open && total > 0 ? optionId(active) : undefined}
          autoComplete="off"
          value={query}
          placeholder={placeholder}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              onQueryChange("");
            } else if (!open || total === 0) {
              return;
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              move(1);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              move(-1);
            } else if (e.key === "Enter") {
              e.preventDefault();
              select(options[active]);
            }
          }}
          className="w-full border border-border bg-card py-3 pl-10 pr-4 font-mono text-sm text-white placeholder-muted-fg outline-none focus:border-primary focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      {children}

      {open && (
        <div
          id={listId}
          role="listbox"
          className={`overflow-y-auto divide-y divide-border/60 border border-border bg-background/60 ${listClassName}`}
        >
          {total === 0 && (
            <div className="px-3.5 py-2 font-mono text-xs text-muted-fg">{emptyText}</div>
          )}
          {options.map((option, index) => {
            const disabled = busy || Boolean(isOptionDisabled?.(option));
            return (
              <button
                key={getKey(option)}
                id={optionId(index)}
                type="button"
                role="option"
                aria-selected={index === active}
                disabled={disabled}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => select(option)}
                className={`flex w-full items-center gap-3 border-l-2 px-3 py-1.5 text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  index === active ? "border-l-primary bg-primary/15" : "border-l-transparent"
                }`}
              >
                {renderOption(option)}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
