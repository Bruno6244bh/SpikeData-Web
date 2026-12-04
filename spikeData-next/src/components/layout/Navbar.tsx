import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  ChevronDown,
  Gamepad2,
  Menu,
  Shield,
  Swords,
  Trophy,
  User,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitch from "./LanguageSwitch";
import LiveDataBadge from "./LiveDataBadge";
import NavbarSearch from "./NavbarSearch";
import ProfileMenu from "./ProfileMenu";

export default function Navbar() {
  const { t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [vctMenuOpen, setVctMenuOpen] = useState(false);
  const vctCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setVctMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setVctMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const isVctActive =
    location.pathname.startsWith("/players") ||
    location.pathname.startsWith("/teams") ||
    location.pathname.startsWith("/matches") ||
    location.pathname.startsWith("/tournaments");

  const vctItems: { to: string; label: string; desc: string; icon: LucideIcon }[] = [
    { to: "/players", label: t.nav.players, desc: t.nav.vctSubPlayersDesc, icon: User },
    { to: "/teams", label: t.nav.teams, desc: t.nav.vctSubTeamsDesc, icon: Shield },
    { to: "/matches", label: t.nav.matches, desc: t.nav.vctSubMatchesDesc, icon: Swords },
    { to: "/tournaments", label: t.nav.tournaments, desc: t.nav.vctSubTournamentsDesc, icon: Trophy },
  ];

  const primaryTabs: { to: string; label: string; icon?: LucideIcon }[] = [
    { to: "/agents", label: t.nav.agents },
    { to: "/comps", label: t.nav.comps },
    { to: "/maps", label: t.nav.maps },
  ];

  const trailingTabs: { to: string; label: string; icon?: LucideIcon }[] = [
    { to: "/patches", label: t.nav.patches },
    { to: "/arena", label: t.nav.arena, icon: Gamepad2 },
  ];

  const openVctMenu = () => {
    if (vctCloseTimerRef.current) {
      clearTimeout(vctCloseTimerRef.current);
      vctCloseTimerRef.current = null;
    }
    setVctMenuOpen(true);
  };

  const scheduleCloseVctMenu = () => {
    if (vctCloseTimerRef.current) {
      clearTimeout(vctCloseTimerRef.current);
    }
    vctCloseTimerRef.current = setTimeout(() => {
      setVctMenuOpen(false);
    }, 140);
  };

  const tabClassName = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 font-display text-[13px] font-semibold tracking-[0.08em] uppercase px-2.5 xl:px-3.5 py-[18px] no-underline transition-colors duration-200 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
      isActive
        ? "text-primary border-b-2 border-primary"
        : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim hover:border-border-red"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-border-red bg-background">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3 sm:gap-5">
        {/* Logo (Home) */}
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
          {primaryTabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) => tabClassName(isActive)}
            >
              {tItem.icon && <tItem.icon className="w-3.5 h-3.5" />}
              {tItem.label}
            </NavLink>
          ))}

          {/* VCT Dropdown (Hover + Click) */}
          <div
            className="relative"
            onMouseEnter={openVctMenu}
            onMouseLeave={scheduleCloseVctMenu}
          >
            <button
              type="button"
              onClick={() => setVctMenuOpen((prev) => !prev)}
              aria-expanded={vctMenuOpen}
              aria-haspopup="menu"
              className={`cursor-pointer bg-transparent border-x-0 border-t-0 ${tabClassName(
                isVctActive || vctMenuOpen
              )}`}
            >
              <span>{t.nav.vct}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  vctMenuOpen ? "rotate-180 text-primary" : ""
                }`}
              />
            </button>

            {vctMenuOpen && (
              <div
                role="menu"
                className="clip-card absolute left-0 top-full mt-0.5 w-72 bg-card border border-border-red shadow-[0_18px_48px_rgba(0,0,0,0.85)] p-1.5 flex flex-col gap-0.5 z-50 fade-in"
              >
                {vctItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onClick={() => setVctMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-start gap-3 p-2.5 no-underline transition-colors border ${
                          isActive
                            ? "bg-primary/15 border-primary/50 text-white"
                            : "bg-transparent border-transparent hover:bg-white/[0.04] hover:border-border text-fg-dim hover:text-white"
                        }`
                      }
                    >
                      <div className="w-8 h-8 clip-badge bg-card-alt border border-border flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-primary" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-display text-sm font-extrabold uppercase tracking-wider text-white leading-tight">
                          {item.label}
                        </span>
                        <span className="font-mono text-[11px] text-muted-fg leading-snug mt-0.5">
                          {item.desc}
                        </span>
                      </div>
                    </NavLink>
                  );
                })}
              </div>
            )}
          </div>

          {trailingTabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) => tabClassName(isActive)}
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
          <ProfileMenu />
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
            {primaryTabs.map((tItem) => (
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

            {/* VCT Group in Mobile */}
            <div className="mt-2 pt-2 border-t border-border/60">
              <div className="px-3.5 pb-1.5 font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-primary">
                {t.nav.vct}
              </div>
              <div className="flex flex-col gap-1">
                {vctItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 min-h-[42px] px-3.5 font-display text-sm font-bold tracking-[0.08em] uppercase no-underline transition-colors border-l-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isActive
                            ? "border-primary bg-primary-dim text-white"
                            : "border-transparent bg-card-alt/40 text-fg-dim hover:text-white hover:border-border-red"
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 text-primary" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 pt-2 border-t border-border/60 flex flex-col gap-1">
              {trailingTabs.map((tItem) => (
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
        </div>
      )}
    </nav>
  );
}
