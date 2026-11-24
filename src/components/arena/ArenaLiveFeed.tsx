import { useEffect, useRef, useState } from "react";
import { Activity } from "lucide-react";

export type FeedTemplateKey = "guessWin" | "topRank" | "streak" | "league" | "bracket";

export interface FeedSeed {
  name: string;
  tpl: FeedTemplateKey;
  n?: number;
  color: string;
}

interface FeedItem extends FeedSeed {
  key: number;
}

interface ArenaLiveFeedProps {
  title: string;
  subtitle: string;
  liveLabel: string;
  nowLabel: string;
  templates: Record<FeedTemplateKey, string>;
  seeds: FeedSeed[];
}

const ROTATE_MS = 3800;
const VISIBLE = 5;

export default function ArenaLiveFeed({
  title,
  subtitle,
  liveLabel,
  nowLabel,
  templates,
  seeds,
}: ArenaLiveFeedProps) {
  const [items, setItems] = useState<FeedItem[]>(() =>
    seeds.slice(0, VISIBLE).map((seed, i) => ({ ...seed, key: i }))
  );
  const cursor = useRef(VISIBLE);
  const counter = useRef(VISIBLE);

  useEffect(() => {
    const id = setInterval(() => {
      const seed = seeds[cursor.current % seeds.length];
      cursor.current += 1;
      counter.current += 1;
      setItems((prev) => [{ ...seed, key: counter.current }, ...prev].slice(0, VISIBLE));
    }, ROTATE_MS);
    return () => clearInterval(id);
  }, [seeds]);

  const renderText = (item: FeedItem) =>
    templates[item.tpl].replace("{name}", item.name).replace("{n}", String(item.n ?? 0));

  return (
    <div className="clip-card bg-card border border-border flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-border">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-primary" />
          <div>
            <h2 className="font-display text-lg font-black text-white uppercase leading-none tracking-tight">
              {title}
            </h2>
            <p className="font-mono text-[9px] text-muted-fg tracking-[0.1em] uppercase mt-1">
              {subtitle}
            </p>
          </div>
        </div>
        <span className="clip-badge inline-flex items-center gap-1.5 bg-primary/15 border border-border-red px-2 py-1 font-display text-[9px] font-bold tracking-[0.14em] uppercase text-primary">
          <span className="w-1.5 h-1.5 rounded-full bg-primary live-dot" />
          {liveLabel}
        </span>
      </div>

      <div className="flex-1 p-2">
        {items.map((item, i) => (
          <div
            key={item.key}
            className={`arena-feed-in flex items-center gap-3 px-2 py-2.5 border-b border-border/60 last:border-0 ${
              i === 0 ? "bg-primary/5" : ""
            }`}
          >
            <div
              className="w-8 h-8 flex items-center justify-center flex-shrink-0 font-display text-sm font-black"
              style={{ background: `${item.color}26`, border: `1px solid ${item.color}66`, color: item.color }}
            >
              {item.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] text-fg-dim leading-snug truncate">{renderText(item)}</div>
              <div className="font-mono text-[9px] text-muted-fg tracking-[0.08em] uppercase mt-0.5">
                {i === 0 ? nowLabel : `${i * 2} min`}
              </div>
            </div>
            <span className="font-mono text-[10px] text-accent flex-shrink-0">
              +{item.tpl === "topRank" ? 100 : 25}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
