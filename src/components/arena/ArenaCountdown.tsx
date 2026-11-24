import { useEffect, useState } from "react";

interface ArenaCountdownProps {
  target: number;
  labels: { days: string; hours: string; minutes: string; seconds: string };
  variant?: "boxes" | "inline";
}

function getRemaining(target: number) {
  const total = Math.max(0, Math.floor((target - Date.now()) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export default function ArenaCountdown({ target, labels, variant = "boxes" }: ArenaCountdownProps) {
  const [remaining, setRemaining] = useState(() => getRemaining(target));

  useEffect(() => {
    const id = setInterval(() => setRemaining(getRemaining(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const segments = [
    { value: remaining.days, label: labels.days },
    { value: remaining.hours, label: labels.hours },
    { value: remaining.minutes, label: labels.minutes },
    { value: remaining.seconds, label: labels.seconds },
  ];

  if (variant === "inline") {
    return (
      <span className="font-mono text-[11px] text-white tabular-nums tracking-[0.08em]">
        {String(remaining.days).padStart(2, "0")}:{String(remaining.hours).padStart(2, "0")}:
        {String(remaining.minutes).padStart(2, "0")}:{String(remaining.seconds).padStart(2, "0")}
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {segments.map((seg, i) => (
        <div key={seg.label} className="flex items-center gap-2">
          <div className="flex flex-col items-center">
            <div className="clip-badge min-w-[40px] px-2 py-1.5 bg-background/70 border border-border-red font-display text-lg font-black text-white tabular-nums leading-none text-center">
              {String(seg.value).padStart(2, "0")}
            </div>
            <span className="font-mono text-[8px] text-muted-fg mt-1 tracking-[0.12em] uppercase">
              {seg.label}
            </span>
          </div>
          {i < segments.length - 1 && <span className="text-primary/60 font-display text-lg pb-4">:</span>}
        </div>
      ))}
    </div>
  );
}
