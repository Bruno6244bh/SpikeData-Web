import { NavLink } from "react-router-dom";
import { Gamepad2, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitch from "./LanguageSwitch";
import LiveDataBadge from "./LiveDataBadge";
import NavbarSearch from "./NavbarSearch";

export default function Navbar() {
  const { t } = useLanguage();

  const tabs: { to: string; label: string; icon?: LucideIcon }[] = [
    { to: "/", label: t.nav.overview },
    { to: "/agents", label: t.nav.agents },
    { to: "/comps", label: t.nav.comps },
    { to: "/maps", label: t.nav.maps },
    { to: "/patches", label: t.nav.patches },
    { to: "/arena", label: t.nav.arena, icon: Gamepad2 },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-border-red bg-background/95 backdrop-blur-xl">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center gap-4 sm:gap-6">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-3 pr-4 sm:pr-6 border-r border-border-red flex-shrink-0 no-underline group">
          <img
            src="/logo.png"
            alt="SpikeData Logo"
            width={32}
            height={32}
            className="w-8 h-8 object-contain filter drop-shadow-[0_0_8px_rgba(255,70,85,0.5)] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-[17px] font-extrabold tracking-[0.12em] text-white leading-none">
            SPIKE<span className="text-primary">DATA</span>
          </span>
        </NavLink>

        {/* Tabs */}
        <div className="flex items-center overflow-x-auto no-scrollbar">
          {tabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 font-display text-[13px] font-semibold tracking-[0.08em] uppercase px-3.5 xl:px-4 py-[18px] no-underline transition-colors duration-200 whitespace-nowrap ${
                  isActive ? "text-primary border-b-2 border-primary" : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim hover:border-border-red"
                }`
              }
            >
              {tItem.icon && <tItem.icon className="w-3.5 h-3.5" />}
              {tItem.label}
            </NavLink>
          ))}
        </div>

        {/* Search Box in that space between tabs and right-side controls */}
        <div className="flex-1 flex justify-end items-center min-w-0">
          <NavbarSearch />
        </div>

        {/* Right side controls: Live Badge with hover popover & Flag Language Switch */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <LiveDataBadge />
          <LanguageSwitch />
        </div>
      </div>
    </nav>
  );
}

