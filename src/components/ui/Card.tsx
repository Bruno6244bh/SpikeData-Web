import { type ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  hoverBorder?: string;
}

export default function Card({ children, className = "", hoverBorder }: CardProps) {
  return (
    <div
      className={`clip-card bg-card border border-border ${className}`}
      onMouseEnter={(e) => {
        if (hoverBorder) (e.currentTarget as HTMLDivElement).style.borderColor = hoverBorder;
      }}
      onMouseLeave={(e) => {
        if (hoverBorder) (e.currentTarget as HTMLDivElement).style.borderColor = "";
      }}
    >
      {children}
    </div>
  );
}
