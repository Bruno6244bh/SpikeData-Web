interface LiveDotProps {
  size?: number;
  className?: string;
}

export default function LiveDot({ size = 7, className = "" }: LiveDotProps) {
  return (
    <div
      className={`live-dot rounded-full bg-primary flex-shrink-0 ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
