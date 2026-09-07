import { type ReactNode } from "react";

interface BadgeProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

export default function Badge({ children, color, className = "" }: BadgeProps) {
  return (
    <div
      className={`clip-badge inline-flex items-center px-2.5 py-0.5 font-display text-[10px] font-bold tracking-[0.14em] uppercase ${className}`}
      style={color ? { background: color } : undefined}
    >
      {children}
    </div>
  );
}
