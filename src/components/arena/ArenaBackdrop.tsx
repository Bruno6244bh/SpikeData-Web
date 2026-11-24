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
      <div className="absolute inset-0 arcade-grid-drift opacity-40" />
      <div className="absolute inset-0 arena-speedlines opacity-70" />
      <div className="absolute -top-56 left-1/4 w-[44rem] h-[44rem] rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute top-1/3 -right-52 w-[38rem] h-[38rem] rounded-full bg-accent/[0.06] blur-3xl" />
      <div className="absolute -bottom-40 -left-40 w-[34rem] h-[34rem] rounded-full bg-primary/[0.07] blur-3xl" />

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
