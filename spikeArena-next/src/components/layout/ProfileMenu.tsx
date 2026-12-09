import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Link from "next/link";
import { LogIn, LogOut, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";

export default function ProfileMenu() {
  const { user, isAuthenticated, needsNickname, openAuthModal, logout } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLoginClick = () => {
    setOpen(false);
    openAuthModal("login");
  };

  const handleLogoutClick = async () => {
    setOpen(false);
    await logout();
  };

  return (
    <div ref={containerRef} className="relative flex-shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t.auth.profileAria}
        title={isAuthenticated ? user?.nickname || t.auth.pendingNicknameLabel : t.auth.profileAria}
        className={`relative h-8 w-8 flex items-center justify-center rounded-xs border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          isAuthenticated
            ? "bg-primary/15 border-primary/60 text-white hover:bg-primary/25"
            : "bg-card-alt/90 border-white/15 text-fg-dim hover:text-white hover:border-white/30"
        }`}
      >
        <User className="w-4 h-4" />
        {isAuthenticated && (
          <span
            aria-hidden="true"
            className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full border border-background ${
              needsNickname ? "bg-amber-400" : "bg-accent"
            }`}
          />
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="clip-card absolute right-0 top-full mt-1.5 w-52 bg-card border border-border-red shadow-[0_18px_48px_rgba(0,0,0,0.85)] p-2 z-50 fade-in"
        >
          {!isAuthenticated ? (
            <button
              type="button"
              role="menuitem"
              onClick={handleLoginClick}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-[var(--color-primary-btn)] hover:bg-[#b91c2c] text-white border border-primary/80 font-display text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{t.auth.loginButton}</span>
            </button>
          ) : (
            <div className="space-y-2">
              <div className="px-2.5 py-2 bg-card-alt/70 border border-border">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-fg">
                  {t.auth.signedInAs}
                </div>
                <div className="font-display text-sm font-extrabold text-white truncate mt-0.5">
                  {user?.nickname || t.auth.pendingNicknameLabel}
                </div>
              </div>

              <Link
                href="/profile"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-card-alt hover:bg-card text-white border border-border font-display text-xs font-bold tracking-[0.08em] uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <User className="w-3.5 h-3.5" />
                <span>Profile</span>
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={handleLogoutClick}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-primary/15 hover:bg-[var(--color-primary-btn)] text-primary hover:text-white border border-border-red font-display text-xs font-bold tracking-[0.08em] uppercase transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.auth.logoutButton}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
