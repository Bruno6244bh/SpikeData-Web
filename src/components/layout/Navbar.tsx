import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Gamepad2, Menu, X, type LucideIcon } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitch from "./LanguageSwitch";
import LiveDataBadge from "./LiveDataBadge";
import NavbarSearch from "./NavbarSearch";

export default function Navbar() {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const tabs: { to: string; label: string; icon?: LucideIcon }[] = [
    { to: "/", label: t.nav.overview },
    { to: "/agents", label: t.nav.agents },
    { to: "/comps", label: t.nav.comps },
    { to: "/maps", label: t.nav.maps },
    { to: "/players", label: t.nav.players },
    { to: "/patches", label: t.nav.patches },
    { to: "/arena", label: t.nav.arena, icon: Gamepad2 },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-border-red bg-background">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-5">
        {/* Logo */}
        <NavLink
          to="/"
          className="flex items-center gap-2.5 sm:gap-3 pr-3 sm:pr-5 border-r border-border-red flex-shrink-0 no-underline group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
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

        {/* Desktop Tabs */}
        <div className="hidden lg:flex items-center">
          {tabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 font-display text-[13px] font-semibold tracking-[0.08em] uppercase px-2.5 xl:px-3.5 py-[18px] no-underline transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim hover:border-border-red"
                }`
              }
            >
              {tItem.icon && <tItem.icon className="w-3.5 h-3.5" />}
              {tItem.label}
            </NavLink>
          ))}
        </div>

        {/* Desktop / Tablet Search Box */}
        <div className="hidden md:flex flex-1 justify-end items-center min-w-0">
          <NavbarSearch />
        </div>

        {/* Right side controls + Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <LiveDataBadge />
          <LanguageSwitch />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="lg:hidden w-11 h-11 flex items-center justify-center border border-border bg-card-alt text-white hover:border-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-border-red bg-card px-4 py-4 space-y-4 fade-in"
        >
          <div className="md:hidden">
            <NavbarSearch fullWidth onNavigate={() => setMobileOpen(false)} />
          </div>

          <div className="flex flex-col gap-1">
            {tabs.map((tItem) => (
              <NavLink
                key={tItem.to}
                to={tItem.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 min-h-[44px] px-3.5 font-display text-sm font-bold tracking-[0.08em] uppercase no-underline transition-colors border-l-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isActive
                      ? "border-primary bg-primary-dim text-white"
                      : "border-transparent bg-card-alt/50 text-fg-dim hover:text-white hover:border-border-red"
                  }`
                }
              >
                {tItem.icon && <tItem.icon className="w-4 h-4 text-primary" />}
                <span>{tItem.label}</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
