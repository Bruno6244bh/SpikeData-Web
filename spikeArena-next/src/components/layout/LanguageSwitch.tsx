import React from "react";
import { useLanguage } from "@/context/LanguageContext";

/** Crisp inline SVG for the United States flag */
function UsaFlag({ className = "w-4 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 480"
      className={`${className} rounded-[2px] shadow-[0_0_2px_rgba(0,0,0,0.5)] flex-shrink-0`}
      aria-hidden="true"
    >
      <g fillRule="evenodd">
        <path fill="#bd3d44" d="M0 0h640v480H0z" />
        <path
          stroke="#fff"
          strokeWidth="37"
          d="M0 55.5h640M0 129.5h640M0 203.5h640M0 277.5h640M0 351.5h640M0 425.5h640"
        />
        <path fill="#192f5d" d="M0 0h296v259H0z" />
        {/* Simple star constellation representation */}
        <g fill="#fff">
          <circle cx="37" cy="30" r="10" />
          <circle cx="95" cy="30" r="10" />
          <circle cx="153" cy="30" r="10" />
          <circle cx="211" cy="30" r="10" />
          <circle cx="269" cy="30" r="10" />
          <circle cx="66" cy="65" r="10" />
          <circle cx="124" cy="65" r="10" />
          <circle cx="182" cy="65" r="10" />
          <circle cx="240" cy="65" r="10" />
          <circle cx="37" cy="100" r="10" />
          <circle cx="95" cy="100" r="10" />
          <circle cx="153" cy="100" r="10" />
          <circle cx="211" cy="100" r="10" />
          <circle cx="269" cy="100" r="10" />
          <circle cx="66" cy="135" r="10" />
          <circle cx="124" cy="135" r="10" />
          <circle cx="182" cy="135" r="10" />
          <circle cx="240" cy="135" r="10" />
          <circle cx="37" cy="170" r="10" />
          <circle cx="95" cy="170" r="10" />
          <circle cx="153" cy="170" r="10" />
          <circle cx="211" cy="170" r="10" />
          <circle cx="269" cy="170" r="10" />
          <circle cx="66" cy="205" r="10" />
          <circle cx="124" cy="205" r="10" />
          <circle cx="182" cy="205" r="10" />
          <circle cx="240" cy="205" r="10" />
        </g>
      </g>
    </svg>
  );
}

/** Crisp inline SVG for the Brazil flag */
function BrazilFlag({ className = "w-4 h-3" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 480"
      className={`${className} rounded-[2px] shadow-[0_0_2px_rgba(0,0,0,0.5)] flex-shrink-0`}
      aria-hidden="true"
    >
      <g fillRule="evenodd">
        {/* Green Field */}
        <path fill="#009c3b" d="M0 0h640v480H0z" />
        {/* Yellow Rhombus */}
        <path fill="#ffdf00" d="M320 40L600 240 320 440 40 240z" />
        {/* Blue Globe */}
        <circle cx="320" cy="240" r="110" fill="#002776" />
        {/* White Curved Band */}
        <path
          fill="#fff"
          d="M214 246c36-23 108-37 195-6 10 3-1 12-1 12-87-30-158-15-194 6 0 0-4-7 0-12z"
        />
        {/* Small stars */}
        <circle cx="280" cy="260" r="4" fill="#fff" />
        <circle cx="340" cy="270" r="4" fill="#fff" />
        <circle cx="310" cy="285" r="3.5" fill="#fff" />
        <circle cx="355" cy="285" r="3" fill="#fff" />
        <circle cx="330" cy="225" r="3" fill="#fff" />
      </g>
    </svg>
  );
}

export default function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className="flex items-center bg-card-alt/90 border border-white/15 p-0.5 rounded-xs flex-shrink-0 shadow-sm h-8"
      role="group"
      aria-label="Language Selector"
    >
      {/* English button with USA Flag */}
      <button
        type="button"
        onClick={() => setLanguage("en")}
        title="Switch to English"
        aria-pressed={language === "en"}
        className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-xs transition-colors duration-200 cursor-pointer font-mono text-[11px] sm:text-xs font-bold tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          language === "en"
            ? "bg-[var(--color-primary-btn)] text-white"
            : "text-fg-dim hover:text-white hover:bg-white/5"
        }`}
      >
        <UsaFlag className="hidden min-[360px]:block w-3.5 h-2.5" />
        <span>EN</span>
      </button>

      {/* Portuguese button with Brazil Flag */}
      <button
        type="button"
        onClick={() => setLanguage("pt")}
        title="Mudar para Português (Brasil)"
        aria-pressed={language === "pt"}
        className={`flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2.5 py-1 rounded-xs transition-colors duration-200 cursor-pointer font-mono text-[11px] sm:text-xs font-bold tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          language === "pt"
            ? "bg-[var(--color-primary-btn)] text-white"
            : "text-fg-dim hover:text-white hover:bg-white/5"
        }`}
      >
        <BrazilFlag className="hidden min-[360px]:block w-3.5 h-2.5" />
        <span>PT</span>
      </button>
    </div>
  );
}
