import { type ButtonHTMLAttributes, type ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost";
  children: ReactNode;
}

export default function Button({ variant = "primary", children, className = "", ...props }: ButtonProps) {
  const base = "clip-btn font-display text-[12px] font-semibold tracking-[0.08em] uppercase px-3.5 py-1.5 cursor-pointer border-none transition-all duration-200";

  const variants: Record<string, string> = {
    primary: "bg-primary text-white",
    ghost: "bg-white/6 text-muted-fg hover:text-fg-dim",
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
