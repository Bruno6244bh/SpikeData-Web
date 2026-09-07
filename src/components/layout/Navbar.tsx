import { NavLink } from "react-router-dom";
import LiveDot from "@/components/ui/LiveDot";
import { useApiStatus } from "@/api/hooks/useApiStatus";
import { useLanguage } from "@/context/LanguageContext";
import LanguageSwitch from "./LanguageSwitch";

export default function Navbar() {
  const { data: isLive } = useApiStatus();
  const { t } = useLanguage();

  const tabs = [
    { to: "/", label: t.nav.overview },
    { to: "/agents", label: t.nav.agents },
    { to: "/comps", label: t.nav.comps },
    { to: "/maps", label: t.nav.maps },
    { to: "/players", label: t.nav.players },
    { to: "/matches", label: t.nav.matches },
    { to: "/patches", label: t.nav.patches },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-border-red bg-background/95 backdrop-blur-xl">
      <div className="max-w-[1280px] mx-auto px-6 flex items-center gap-8">
        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-3 pr-6 border-r border-border-red flex-shrink-0 no-underline group">
          <img
            src="/logo.png"
            alt="SpikeData Logo"
            className="w-8 h-8 object-contain filter drop-shadow-[0_0_8px_rgba(255,70,85,0.5)] transition-transform duration-300 group-hover:scale-105"
          />
          <span className="font-display text-[17px] font-extrabold tracking-[0.12em] text-white leading-none">
            SPIKE<span className="text-primary">DATA</span>
          </span>
        </NavLink>

        {/* Tabs */}
        <div className="flex flex-1">
          {tabs.map((tItem) => (
            <NavLink
              key={tItem.to}
              to={tItem.to}
              className={({ isActive }) =>
                `font-display text-[13px] font-semibold tracking-[0.08em] uppercase px-5 py-[18px] no-underline transition-colors duration-200 ${
                  isActive ? "text-primary border-b-2 border-primary" : "text-muted-fg border-b-2 border-transparent hover:text-fg-dim hover:border-border-red"
                }`
              }
            >
              {tItem.label}
            </NavLink>
          ))}
        </div>

        {/* Right side controls: Live Badge & USA/Brazil Flag Language Switch */}
        <div className="flex items-center gap-3 flex-shrink-0">
          {/* Live / Test Mode badge */}
          {isLive ? (
            <div className="flex items-center gap-1.5 bg-primary-dim border border-border-red px-3 py-1.5 flex-shrink-0">
              <LiveDot size={6} />
              <span className="font-mono text-[10px] text-primary tracking-[0.12em]">{t.nav.liveData}</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-white/5 border border-white/20 px-3 py-1.5 flex-shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-gray-400"></span>
              <span className="font-mono text-[10px] text-gray-400 tracking-[0.12em]">{t.nav.testMode}</span>
            </div>
          )}

          {/* Flag switch */}
          <LanguageSwitch />
        </div>
      </div>
    </nav>
  );
}

