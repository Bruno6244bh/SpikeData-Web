"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { isAdsEnabled } from "./AdSlot";

const SESSION_KEY = "spikearena_interstitial_seen_v1";

export default function AdInterstitialModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isAdsEnabled()) return;
    if (typeof window === "undefined") return;
    // Mobile-only entry interstitial (< 1024px)
    if (window.innerWidth >= 1024) return;
    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
      setOpen(true);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="lg:hidden fixed inset-0 z-[110] flex items-center justify-center bg-black/85 backdrop-blur-xs p-4 fade-in"
      onClick={() => setOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Sponsored promotion"
    >
      <div
        className="relative w-[88vw] max-w-[340px] max-h-[78dvh] aspect-[9/14] clip-card bg-card border border-border-red shadow-[0_24px_64px_rgba(0,0,0,0.92)] flex flex-col items-center justify-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        data-ad-slot="mobile-entry-interstitial"
      >
        {/* Close button fixed in top-left corner with 40x40 touch target */}
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close advertisement"
          className="absolute top-2.5 left-2.5 z-20 w-10 h-10 flex items-center justify-center bg-background/90 border border-border-red text-white hover:border-primary hover:text-primary transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 text-center space-y-2 select-none">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-fg">
            SPONSORED
          </div>
          <div className="font-display text-lg font-extrabold uppercase text-white">
            SPIKEARENA PARTNER
          </div>
          <div className="font-mono text-[11px] text-muted-fg">9:14 Vertical Ad Slot</div>
        </div>
      </div>
    </div>
  );
}
