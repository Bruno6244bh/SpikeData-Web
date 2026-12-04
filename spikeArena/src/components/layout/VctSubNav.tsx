import { NavLink } from "react-router-dom";
import { User, Shield, Swords, Trophy } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function VctSubNav() {
  const { t } = useLanguage();

  const items = [
    { to: "/players", label: t.vct.playersTab, icon: User },
    { to: "/teams", label: t.vct.teamsTab, icon: Shield },
    { to: "/matches", label: t.vct.matchesTab, icon: Swords },
    { to: "/tournaments", label: t.vct.tournamentsTab, icon: Trophy },
  ];

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-red/40">
      <div className="flex items-center gap-2">
        <span className="clip-badge bg-primary/15 border border-border-red px-2.5 py-0.5 font-display text-[11px] font-extrabold text-primary tracking-[0.14em] uppercase">
          {t.vct.hubBadge}
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `clip-badge inline-flex items-center gap-1.5 px-3 py-1.5 font-display text-xs font-bold uppercase tracking-wider no-underline transition-colors border whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  isActive
                    ? "bg-[var(--color-primary-btn)] border-primary text-white"
                    : "bg-card-alt border-border text-fg-dim hover:text-white hover:border-border-red"
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}
