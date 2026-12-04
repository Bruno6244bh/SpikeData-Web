import { type ReactNode } from "react";

type BadgeVariant = "neutral" | "primary" | "accent" | "warn" | "info" | "danger" | "outline";
type BadgeSize = "sm" | "md";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  color?: string;
  textColor?: string;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-card-alt border-border text-fg-dim",
  primary: "bg-primary/15 border-border-red text-[#ff8590]",
  accent: "bg-accent-dim border-accent/40 text-accent",
  warn: "bg-amber-500/15 border-amber-500/40 text-amber-300",
  info: "bg-sky-500/15 border-sky-500/40 text-sky-300",
  danger: "bg-rose-500/15 border-rose-500/40 text-rose-300",
  outline: "bg-transparent border-border text-muted-fg",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "px-2 py-0.5 text-[12px]",
  md: "px-2.5 py-1 text-[12px]",
};

/** Standardized SpikeData chamfered badge with consistent border and WCAG AA contrast. */
export default function Badge({
  children,
  variant = "neutral",
  size = "sm",
  color,
  textColor = "#0c0d10",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`clip-badge inline-flex items-center gap-1 border font-mono font-bold tracking-[0.08em] uppercase ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      style={color ? { backgroundColor: color, borderColor: color, color: textColor } : undefined}
    >
      {children}
    </span>
  );
}
