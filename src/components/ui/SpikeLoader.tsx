interface SpikeLoaderProps {
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SpikeLoaderProps["size"]>, string> = {
  sm: "w-9 h-9",
  md: "w-12 h-12",
  lg: "w-16 h-16",
};

export default function SpikeLoader({ size = "md", label, className = "" }: SpikeLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex flex-col items-center justify-center gap-2.5 py-10 ${className}`}
    >
      <img
        src="/spike-loader.png"
        alt={label || "Loading"}
        style={{ animation: "spin 2s linear infinite" }}
        className={`${SIZE_CLASSES[size]} object-contain select-none pointer-events-none origin-center invert mix-blend-screen opacity-90`}
      />
      {label && (
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-fg">
          {label}
        </span>
      )}
    </div>
  );
}
