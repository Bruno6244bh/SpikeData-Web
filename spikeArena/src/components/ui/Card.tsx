import { type HTMLAttributes, type ReactNode } from "react";

type CardVariant = "default" | "alt" | "accent" | "subtle";
type CardPadding = "none" | "sm" | "md" | "lg";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: CardVariant;
  padding?: CardPadding;
  interactive?: boolean;
}

const VARIANT_CLASSES: Record<CardVariant, string> = {
  default: "bg-card border-border",
  alt: "bg-card-alt border-border",
  accent: "bg-card border-border-red",
  subtle: "bg-card-alt/60 border-border/80",
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: "",
  sm: "p-3",
  md: "p-4 sm:p-5",
  lg: "p-6 sm:p-8",
};

/** Standardized SpikeData chamfered card surface using unified @theme tokens. */
export default function Card({
  children,
  variant = "default",
  padding = "none",
  interactive = false,
  className = "",
  ...props
}: CardProps) {
  const interactiveClasses = interactive
    ? "hover:border-primary/70 transition-colors duration-200 cursor-pointer"
    : "";

  return (
    <div
      className={`clip-card border ${VARIANT_CLASSES[variant]} ${PADDING_CLASSES[padding]} ${interactiveClasses} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
