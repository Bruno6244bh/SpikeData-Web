import { useState } from "react";
import { Play, X } from "lucide-react";
import TwitchPlayer from "@/components/shared/TwitchPlayer";
import { useLanguage } from "@/context/LanguageContext";
import { VCT_CHANNELS_LIST, useTwitchLiveChannels } from "@/api/hooks/useTwitchLiveChannels";

/**
 * Poster card for the live stream. The Twitch player only mounts after the
 * visitor presses play, so nothing autoplays or loads until asked for.
 */
export default function HomeStreamCard({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const { data: liveStatus } = useTwitchLiveChannels();
  const [playing, setPlaying] = useState(false);

  const liveChannel = VCT_CHANNELS_LIST.find((c) => liveStatus?.[c.id]?.isLive);
  const info = liveChannel ? liveStatus?.[liveChannel.id] : undefined;

  if (playing) {
    return (
      <section aria-label={t.twitch.stream} className={`relative ${className}`}>
        <TwitchPlayer />
        <button
          type="button"
          onClick={() => setPlaying(false)}
          aria-label={t.twitch.closeStream}
          className="absolute top-1.5 right-1.5 z-10 w-9 h-9 inline-flex items-center justify-center bg-background/80 hover:bg-background text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <X className="w-4 h-4" />
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label={t.twitch.stream}
      className={`clip-card bg-card border border-border-red overflow-hidden ${className}`}
    >
      <button
        type="button"
        onClick={() => setPlaying(true)}
        aria-label={t.twitch.playStream}
        className="group relative block w-full aspect-video bg-gradient-to-br from-card-alt to-background cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
      >
        <span className="absolute top-3 left-3 px-2 py-0.5 bg-primary text-background font-mono text-xs font-bold tracking-[0.08em]">
          {liveChannel ? t.twitch.live : t.twitch.stream}
        </span>
        <span className="absolute inset-0 grid place-items-center">
          <span className="w-14 h-14 rounded-full bg-primary grid place-items-center transition-transform group-hover:scale-105">
            <Play className="w-6 h-6 text-background fill-current ml-0.5" />
          </span>
        </span>
        {info?.viewersCount != null && (
          <span className="absolute bottom-3 right-3 font-mono text-xs text-fg-dim">
            {info.viewersCount.toLocaleString()} {t.twitch.viewers}
          </span>
        )}
      </button>
      <div className="px-4 py-3">
        <div className="font-body text-[15px] font-semibold text-white leading-snug">
          {info?.title ?? t.twitch.officialBroadcast}
        </div>
        {liveChannel && <div className="mt-0.5 font-body text-[13px] text-muted-fg">{liveChannel.label}</div>}
      </div>
    </section>
  );
}
