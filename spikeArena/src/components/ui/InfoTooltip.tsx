import { useEffect, useId, useRef, useState } from "react";
import { HelpCircle } from "lucide-react";

interface InfoTooltipProps {
  title: string;
  description: string;
  align?: "left" | "center" | "right";
}

/** Accessible metric/glossary tooltip supporting click, keyboard focus, hover, and Escape dismissal. */
export default function InfoTooltip({
  title,
  description,
  align = "center",
}: InfoTooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleOutside);
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [open]);

  const positionClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  return (
    <span
      ref={wrapperRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        onFocus={() => setOpen(true)}
        onBlur={(e) => {
          if (!wrapperRef.current?.contains(e.relatedTarget as Node | null)) {
            setOpen(false);
          }
        }}
        aria-label={title}
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-muted-fg hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors cursor-pointer"
      >
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`absolute bottom-full mb-2 ${positionClass} w-60 clip-card border border-border-red bg-card-alt p-3 text-left shadow-2xl z-50 normal-case tracking-normal font-normal`}
        >
          <span className="block font-display text-xs font-extrabold uppercase tracking-wider text-primary">
            {title}
          </span>
          <span className="mt-1 block font-body text-xs text-fg-dim leading-relaxed">
            {description}
          </span>
        </span>
      )}
    </span>
  );
}
