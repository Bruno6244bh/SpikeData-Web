import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Building2,
  Crosshair,
  Grid3x3,
  Home,
  ListChecks,
  Menu,
  Route,
  Swords,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitch from "./LanguageSwitch";
import ProfileMenu from "./ProfileMenu";

export default function Navbar() {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const gameTabs: { to: string; label: string; icon: LucideIcon }[] = [
    { to: "/fantasy", label: t.nav.fantasy, icon: Swords },
    { to: "/pickem", label: t.nav.pickem, icon: ListChecks },
    { to: "/valogrid", label: t.nav.valogrid, icon: Grid3x3 },
    { to: "/guess-player", label: t.nav.guessPlayer, icon: Crosshair },
    { to: "/guess-org", label: t.nav.guessOrg, icon: Building2 },
    { to: "/guess-career", label: t.nav.guessCareer, icon: Route },
  ];

  const tabClassName = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 font-display text-[13px] font-semibold tracking-[0.08em] uppercase px-2.5 xl:px-3.5 py-[18px] no-underline transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
      isActive
        ? "text-primary border-b-2 border-primary"
        : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim hover:border-border-red"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-border-red bg-background">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-1.5 sm:gap-5">
        {/* Logo (Home) */}
        <NavLink
          to="/"
          className="flex items-center gap-1.5 sm:gap-3 pr-0 lg:pr-5 lg:border-r lg:border-border-red flex-shrink-0 no-underline group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src="/logo.png"
            alt="SpikeArena Logo"
            width={32}
            height={32}
            className="w-7 h-7 sm:w-8 sm:h-8 object-contain filter drop-shadow-[0_0_8px_rgba(255,70,85,0.5)] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-[15px] sm:text-[17px] font-extrabold tracking-[0.09em] sm:tracking-[0.12em] text-white leading-none">
            SPIKE<span className="text-primary">ARENA</span>
          </span>
        </NavLink>

        {/* Desktop Minigame Tabs */}
        <div className="hidden lg:flex items-center flex-1 min-w-0">
          {gameTabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) => tabClassName(isActive)}
            >
              <tItem.icon className="w-3.5 h-3.5" />
              {tItem.label}
            </NavLink>
          ))}
        </div>

        {/* Right side controls + Mobile Drawer Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
          <LanguageSwitch />
          <ProfileMenu />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            className="lg:hidden w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center border border-border bg-card-alt text-white hover:border-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 top-14 bg-black/70 backdrop-blur-[2px] z-40"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div
            id="mobile-nav-drawer"
            className="lg:hidden relative z-50 border-t border-border-red bg-card px-3 sm:px-4 py-3.5 space-y-2.5 fade-in shadow-[0_18px_48px_rgba(0,0,0,0.85)]"
          >
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 min-h-[44px] px-3.5 font-display text-sm font-bold tracking-[0.08em] uppercase no-underline transition-colors border-l-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "border-primary bg-primary-dim text-white"
                    : "border-transparent bg-card-alt/60 text-fg-dim hover:text-white hover:border-border-red"
                }`
              }
            >
              <Home className="w-4 h-4 text-primary flex-shrink-0" />
              <span>Home</span>
            </NavLink>

            <div className="grid grid-cols-2 gap-2">
              {gameTabs.map((tItem) => (
                <NavLink
                  key={tItem.to}
                  to={tItem.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2 min-h-[46px] px-3 font-display text-[13px] font-bold tracking-[0.06em] uppercase no-underline transition-colors border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      isActive
                        ? "border-primary bg-primary-dim text-white"
                        : "border-border bg-card-alt/50 text-fg-dim hover:text-white hover:border-border-red"
                    }`
                  }
                >
                  <tItem.icon className="w-4 h-4 text-primary flex-shrink-0" />
                  <span className="truncate">{tItem.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
