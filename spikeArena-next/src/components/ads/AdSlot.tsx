"use client";

export type AdSlotPlacement =
  | "mobile-top-banner"
  | "mobile-page-bottom"
  | "desktop-rail-left"
  | "desktop-rail-right";

export function isAdsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADS_ENABLED === "true";
}

interface AdSlotProps {
  placement: AdSlotPlacement;
  className?: string;
}

const SLOT_CONFIG: Record<
  AdSlotPlacement,
  { wrapper: string; box: string; dimensions: string }
> = {
  "mobile-top-banner": {
    wrapper: "lg:hidden w-full flex justify-center mb-3",
    box: "w-[320px] h-[50px]",
    dimensions: "320×50",
  },
  "mobile-page-bottom": {
    wrapper: "lg:hidden w-full flex justify-center py-3",
    box: "w-[320px] min-h-[50px] max-h-[100px]",
    dimensions: "320×50",
  },
  "desktop-rail-left": {
    wrapper:
      "hidden min-[1860px]:flex fixed left-4 top-1/2 -translate-y-1/2 z-20 items-center justify-center",
    box: "w-[160px] h-[600px]",
    dimensions: "160×600",
  },
  "desktop-rail-right": {
    wrapper:
      "hidden min-[1860px]:flex fixed right-4 top-1/2 -translate-y-1/2 z-20 items-center justify-center",
    box: "w-[160px] h-[600px]",
    dimensions: "160×600",
  },
};

export default function AdSlot({ placement, className = "" }: AdSlotProps) {
  if (!isAdsEnabled()) return null;

  const cfg = SLOT_CONFIG[placement];

  return (
    <aside
      aria-label="Sponsored"
      data-ad-slot={placement}
      className={`${cfg.wrapper} ${className}`}
    >
      <div
        className={`${cfg.box} border border-border bg-card/70 flex flex-col items-center justify-center text-center px-2 select-none`}
      >
        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-fg">
          AD · {cfg.dimensions}
        </span>
      </div>
    </aside>
  );
}
