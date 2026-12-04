import { useMemo } from "react";

export default function ArenaBackdrop() {
  const embers = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        left: (i * 41 + 7) % 100,
        delay: (i % 8) * 1.1,
        duration: 9 + (i % 5) * 1.8,
        size: i % 4 === 0 ? 3 : 2,
      })),
    []
  );

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 arena-speedlines opacity-65" />

      <div className="absolute inset-x-0 bottom-0 h-[55%] arena-scan bg-gradient-to-t from-primary/10 via-transparent to-transparent" />

      {embers.map((e, i) => (
        <span
          key={i}
          className="arena-ember absolute bottom-0 rounded-full bg-primary/70"
          style={{
            left: `${e.left}%`,
            width: e.size,
            height: e.size,
            animationDelay: `${e.delay}s`,
            animationDuration: `${e.duration}s`,
          }}
        />
      ))}

      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
