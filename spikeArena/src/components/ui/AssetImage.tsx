import { useEffect, useState } from "react";
import { User } from "lucide-react";

interface AssetImageProps {
  src?: string | null;
  fallbackSrc?: string | null;
  alt: string;
  fallbackLabel?: string;
  fallbackMode?: "initials" | "icon";
  timeoutMs?: number;
  className?: string;
  fallbackClassName?: string;
  loading?: "eager" | "lazy";
}

function getInitials(label: string): string {
  const cleaned = label.replace(/[^a-zA-Z0-9\s]/g, " ").trim();
  if (!cleaned) return "?";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

/**
 * Resilient image component with multi-stage fallback (primary URL -> fallback URL -> placeholder)
 * and a stall timeout so slow or ORB-blocked external images transition cleanly.
 */
export default function AssetImage({
  src,
  fallbackSrc,
  alt,
  fallbackLabel,
  fallbackMode = "initials",
  timeoutMs = 4500,
  className = "",
  fallbackClassName = "",
  loading,
}: AssetImageProps) {
  const sourceKey = `${src ?? ""}||${fallbackSrc ?? ""}`;
  const initialStage: 0 | 1 | 2 = src ? 0 : fallbackSrc ? 1 : 2;
  const [state, setState] = useState<{ key: string; stage: 0 | 1 | 2; loaded: boolean }>({
    key: sourceKey,
    stage: initialStage,
    loaded: false,
  });

  const isCurrentKey = state.key === sourceKey;
  const stage = isCurrentKey ? state.stage : initialStage;
  const loaded = isCurrentKey ? state.loaded : false;
  const activeSrc = stage === 0 ? src : stage === 1 ? fallbackSrc : null;

  const advanceStage = () => {
    if (stage === 0 && fallbackSrc && fallbackSrc !== src) {
      setState({ key: sourceKey, stage: 1, loaded: false });
    } else {
      setState({ key: sourceKey, stage: 2, loaded: false });
    }
  };

  useEffect(() => {
    if (!activeSrc || loaded || stage === 2 || timeoutMs <= 0) return;

    const timer = window.setTimeout(() => {
      if (stage === 0 && fallbackSrc && fallbackSrc !== src) {
        setState({ key: sourceKey, stage: 1, loaded: false });
      } else {
        setState({ key: sourceKey, stage: 2, loaded: false });
      }
    }, timeoutMs);

    return () => window.clearTimeout(timer);
  }, [activeSrc, loaded, stage, timeoutMs, fallbackSrc, src, sourceKey]);

  if (!activeSrc || stage === 2) {
    const label = fallbackLabel || getInitials(alt);
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-card-alt border border-border/80 text-muted-fg font-display font-bold uppercase tracking-wider select-none text-xs ${className} ${fallbackClassName}`}
      >
        {fallbackMode === "icon" ? (
          <User className="w-3/5 h-3/5 text-muted-fg" aria-hidden="true" />
        ) : (
          <span className="truncate px-0.5">{label}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onLoad={() => setState({ key: sourceKey, stage, loaded: true })}
      onError={advanceStage}
      className={className}
    />
  );
}
