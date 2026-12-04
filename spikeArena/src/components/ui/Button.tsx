import { type ButtonHTMLAttributes, type ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost" | "outline" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  active?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--color-primary-btn)] hover:bg-[#b91c2c] text-white border border-primary/80 shadow-sm",
  secondary:
    "bg-card-alt hover:bg-card text-fg border border-border hover:border-border-red",
  ghost:
    "bg-white/6 hover:bg-white/10 text-fg-dim hover:text-white border border-transparent",
  outline:
    "bg-transparent hover:bg-primary-dim text-fg-dim hover:text-white border border-border hover:border-primary",
  danger:
    "bg-primary/15 hover:bg-[var(--color-primary-btn)] text-primary hover:text-white border border-border-red",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-[12px]",
  md: "px-4 py-2 text-[12px]",
  lg: "px-5 py-2.5 text-[13px]",
};

/** Standardized SpikeData chamfered tactical button with WCAG-safe focus & contrast. */
export default function Button({
  variant = "primary",
  size = "md",
  active = false,
  children,
  className = "",
  type = "button",
  disabled,
  ...props
}: ButtonProps) {
  const base =
    "clip-btn inline-flex items-center justify-center gap-1.5 font-display font-bold tracking-[0.08em] uppercase transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

  const activeOverride = active
    ? "bg-[var(--color-primary-btn)] text-white border-primary"
    : "";

  return (
    <button
      type={type}
      disabled={disabled}
      className={`${base} ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${activeOverride} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
