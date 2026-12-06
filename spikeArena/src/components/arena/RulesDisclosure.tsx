import { useId, useState } from "react";
import { BookOpen, ChevronDown, ChevronUp } from "lucide-react";
import Card from "@/components/ui/Card";

interface RulesDisclosureProps {
  title: string;
  rules: string[];
  defaultOpen?: boolean;
  /** Drop the card surface so it doesn't nest inside another card. */
  flat?: boolean;
}

/** Collapsible rules and scoring briefing panel for Arena competitive & arcade modes. */
export default function RulesDisclosure({
  title,
  rules,
  defaultOpen = false,
  flat = false,
}: RulesDisclosureProps) {
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <Card
      padding="none"
      className={`overflow-hidden ${flat ? "border-0! bg-transparent!" : ""}`}
      style={flat ? { clipPath: "none" } : undefined}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-controls={contentId}
        className={`w-full flex items-center justify-between gap-3 px-4 ${flat ? "py-1.5" : "py-2.5"} text-left hover:bg-white/[0.02] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
      >
        <span className="inline-flex items-center gap-2 font-body text-[13px] font-semibold uppercase tracking-[0.06em] text-fg-dim">
          <BookOpen className="w-3.5 h-3.5 text-primary flex-shrink-0" />
          <span>{title}</span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-muted-fg flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-fg flex-shrink-0" />
        )}
      </button>

      {open && (
        <div
          id={contentId}
          className="border-t border-border/70 bg-background/50 px-4 py-3 fade-in"
        >
          <ul className="space-y-1.5 font-body text-sm text-fg-dim list-disc pl-4">
            {rules.map((rule, idx) => (
              <li key={idx} className="leading-relaxed">
                {rule}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}
