import { useState, useEffect, useRef } from "react";
import { ExternalLink, AlertTriangle, ArrowRight, Info } from "lucide-react";
import LiveDot from "@/components/ui/LiveDot";
import { useLanguage } from "@/context/LanguageContext";
import {
  VCT_CHANNELS_LIST,
  useTwitchLiveChannels,
  useFallbackTwitchStreamer,
} from "@/api/hooks/useTwitchLiveChannels";

declare global {
  interface Window {
    Twitch?: {
      Player: any;
      Embed: any;
    };
  }
}

export default function TwitchPlayer({ compactPip = false }: { compactPip?: boolean }) {
  const { t } = useLanguage();
  const { data: liveStatus } = useTwitchLiveChannels();

  const allOfficialOffline =
    Boolean(liveStatus) && VCT_CHANNELS_LIST.every((c) => !liveStatus?.[c.id]?.isLive);
  const { data: fallbackStreamer } = useFallbackTwitchStreamer(allOfficialOffline);

  const [twitchChannel, setTwitchChannel] = useState<string>("valorant_americas");
  const [hasManuallySelected, setHasManuallySelected] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);
  const lastFallbackLoginRef = useRef<string | null>(null);

  // Twitch embeds require FQDN or localhost/127.0.0.1.
  // Raw LAN IP addresses (e.g. 172.18.x.x, 192.168.x.x) are rejected by Twitch's security policies.
  const currentHostname = typeof window !== "undefined" ? window.location.hostname : "localhost";
  const currentPort = typeof window !== "undefined" ? window.location.port : "";
  const isRawIp = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(currentHostname);
  const isUnsupportedIp = isRawIp && currentHostname !== "127.0.0.1";

  // Auto-select first online official channel, or fallback BR Valorant streamer when all official channels are offline.
  // Also rotate smoothly when the 10-minute backend fallback rotates while the user is watching the fallback stream.
  useEffect(() => {
    if (!liveStatus) return;

    const liveChannelConfig = VCT_CHANNELS_LIST.find((c) => liveStatus[c.id]?.isLive);
    if (liveChannelConfig) {
      if (!hasManuallySelected && liveChannelConfig.id !== twitchChannel) {
        setTwitchChannel(liveChannelConfig.id);
      }
      return;
    }

    if (allOfficialOffline && fallbackStreamer?.login) {
      const prevFallback = lastFallbackLoginRef.current;
      const isWatchingPrevFallback =
        prevFallback !== null && twitchChannel.toLowerCase() === prevFallback.toLowerCase();

      if (!hasManuallySelected || isWatchingPrevFallback) {
        if (twitchChannel.toLowerCase() !== fallbackStreamer.login.toLowerCase()) {
          setTwitchChannel(fallbackStreamer.login);
        }
      }
      lastFallbackLoginRef.current = fallbackStreamer.login;
    }
  }, [liveStatus, hasManuallySelected, twitchChannel, allOfficialOffline, fallbackStreamer]);

  const isFallbackSelected =
    Boolean(fallbackStreamer?.login) &&
    twitchChannel.toLowerCase() === fallbackStreamer!.login.toLowerCase();

  const activeStreamInfo = isFallbackSelected
    ? {
        isLive: true,
        title: fallbackStreamer!.title,
        viewersCount: fallbackStreamer!.viewersCount,
      }
    : liveStatus?.[twitchChannel];
  const isCurrentChannelLive = activeStreamInfo?.isLive ?? false;

  // Initialize or update Twitch Player via the Official JavaScript Interactive SDK
  useEffect(() => {
    if (isUnsupportedIp) return;

    let checkInterval: ReturnType<typeof setInterval> | null = null;

    function initOrUpdatePlayer() {
      if (!window.Twitch?.Player || !containerRef.current) return;

      // If player instance exists, switch channel and auto play
      if (playerRef.current) {
        try {
          playerRef.current.setChannel(twitchChannel);
          playerRef.current.play();
        } catch (e) {
          console.warn("Could not update player channel:", e);
        }
        return;
      }

      containerRef.current.innerHTML = "";

      const validParents = Array.from(
        new Set([currentHostname || "localhost", "localhost", "127.0.0.1"])
      ).filter(
        (h) => h === "localhost" || h === "127.0.0.1" || !/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)
      );

      try {
        const player = new window.Twitch.Player(containerRef.current, {
          channel: twitchChannel,
          parent: validParents,
          autoplay: true,
          muted: true,
          width: "100%",
          height: "100%",
          controls: true,
        });

        player.addEventListener(window.Twitch.Player.READY, () => {
          player.setMuted(true);
          player.play();
        });

        playerRef.current = player;
      } catch (err) {
        console.warn("Twitch Player SDK init failed:", err);
      }
    }

    if (window.Twitch?.Player) {
      initOrUpdatePlayer();
    } else {
      checkInterval = setInterval(() => {
        if (window.Twitch?.Player) {
          if (checkInterval) clearInterval(checkInterval);
          initOrUpdatePlayer();
        }
      }, 100);
    }

    return () => {
      if (checkInterval) clearInterval(checkInterval);
      if (playerRef.current) {
        try {
          playerRef.current.destroy?.();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [twitchChannel, isUnsupportedIp, currentHostname]);

  // Unmute automatically on the user's first interaction if the browser forced muted autoplay
  useEffect(() => {
    const unlockAudio = () => {
      const player = playerRef.current;
      if (!player) return;
      try {
        if (player.getMuted?.()) {
          player.setMuted(false);
        }
        if (player.isPaused?.()) {
          player.play();
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("pointerdown", unlockAudio, { once: true });
    window.addEventListener("keydown", unlockAudio, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlockAudio);
      window.removeEventListener("keydown", unlockAudio);
    };
  }, []);

  const handleSelectChannel = (chId: string) => {
    setHasManuallySelected(true);
    setTwitchChannel(chId);
  };

  const playerContent = (
    <>
      <div
        className={`px-3 border-border-red flex flex-col lg:flex-row lg:items-center justify-between gap-2 bg-primary/4 transition-all duration-200 ${
          compactPip
            ? "py-2 border-b lg:max-h-0 lg:overflow-hidden lg:py-0 lg:border-b-0 lg:opacity-0 lg:group-hover/pip:max-h-28 lg:group-hover/pip:py-2 lg:group-hover/pip:border-b lg:group-hover/pip:opacity-100"
            : "py-2 border-b"
        }`}
      >
        {/* Row 1 (mobile): Status Indicator + Current Channel + Twitch Link */}
        <div className="flex items-center justify-between lg:justify-start gap-2 flex-shrink-0 min-w-0">
          <div className="flex items-center gap-1.5 min-w-0">
            {isCurrentChannelLive ? (
              <div className="flex items-center gap-1.5 bg-emerald-500/15 border border-emerald-500/40 px-2 py-0.5 rounded flex-shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse flex-shrink-0" />
                <span className="font-display text-[12px] font-bold tracking-[0.1em] text-emerald-400">
                  {t.twitch.live}
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/30 px-2 py-0.5 rounded flex-shrink-0">
                <LiveDot size={7} />
                <span className="font-display text-[12px] font-bold tracking-[0.1em] text-primary">
                  {t.twitch.stream}
                </span>
              </div>
            )}
            <span className="lg:hidden font-mono text-xs text-white font-semibold truncate">
              {isFallbackSelected && fallbackStreamer ? fallbackStreamer.displayName : twitchChannel}
            </span>
          </div>

          <a
            href={`https://twitch.tv/${twitchChannel}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-fg hover:text-primary transition-colors inline-flex items-center gap-1 px-2 py-1 lg:p-0.5 border border-border lg:border-none rounded-xs font-mono text-[11px] flex-shrink-0"
            title={`${t.twitch.openOnTwitch} (twitch.tv/${twitchChannel})`}
            aria-label={`${t.twitch.openOnTwitch} (twitch.tv/${twitchChannel})`}
          >
            <span className="lg:hidden">Twitch</span>
            <ExternalLink size={12} />
          </a>
        </div>

        {/* Row 2 (mobile) / Inline (desktop): Quick channel chips with horizontal scroll + subtle fade */}
        <div className="relative min-w-0 flex-1 lg:flex-initial">
          <div className="flex items-center gap-1.5 lg:gap-1 flex-nowrap overflow-x-auto scrollbar-none snap-x pr-5 lg:pr-0">
            {allOfficialOffline && fallbackStreamer && (
              <button
                type="button"
                onClick={() => handleSelectChannel(fallbackStreamer.login)}
                className={`snap-start font-mono text-[11px] px-2.5 lg:px-2 py-1 lg:py-0.5 cursor-pointer border rounded-xs transition-all duration-200 flex items-center gap-1.5 max-w-[140px] flex-shrink-0 ${
                  isFallbackSelected
                    ? "border-amber-400 bg-amber-400 text-black font-bold shadow-[0_0_12px_rgba(245,158,11,0.6)]"
                    : "border-amber-400/70 bg-amber-500/15 text-amber-300 font-semibold hover:bg-amber-500/25 hover:border-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.2)]"
                }`}
                style={{ letterSpacing: "0.02em" }}
                title={`twitch.tv/${fallbackStreamer.login} (${fallbackStreamer.viewersCount ?? 0} ${t.twitch.viewers})`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${
                    isFallbackSelected ? "bg-black animate-pulse" : "bg-amber-400 animate-pulse"
                  }`}
                />
                <span className="truncate">{fallbackStreamer.displayName}</span>
              </button>
            )}
            {VCT_CHANNELS_LIST.map((item) => {
              const isLive = liveStatus?.[item.id]?.isLive ?? false;
              const isSelected = twitchChannel.toLowerCase() === item.id.toLowerCase();

              if (isLive) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectChannel(item.id)}
                    className={`snap-start font-mono text-[11px] px-2.5 lg:px-2 py-1 lg:py-0.5 cursor-pointer border rounded-xs transition-all duration-200 flex items-center gap-1.5 flex-shrink-0 ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-500 text-black font-bold shadow-[0_0_12px_rgba(16,185,129,0.6)]"
                        : "border-emerald-500/70 bg-emerald-500/15 text-emerald-400 font-semibold hover:bg-emerald-500/25 hover:border-emerald-400 shadow-[0_0_6px_rgba(16,185,129,0.2)]"
                    }`}
                    style={{ letterSpacing: "0.02em" }}
                    title={`twitch.tv/${item.id} (Online)`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected ? "bg-black animate-pulse" : "bg-emerald-400 animate-pulse"
                      }`}
                    />
                    {item.label}
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectChannel(item.id)}
                  className={`snap-start font-mono text-[11px] px-2.5 lg:px-2 py-1 lg:py-0.5 cursor-pointer border rounded-xs flex-shrink-0 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "border-primary bg-[var(--color-primary-btn)] text-white font-bold"
                      : "border-border-red bg-primary/5 text-fg-dim hover:text-white hover:border-primary hover:bg-primary/20"
                  }`}
                  style={{ letterSpacing: "0.02em" }}
                  title={`twitch.tv/${item.id} (Offline)`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
          <div
            className="lg:hidden pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-card to-transparent"
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Embed container or IP fallback view */}
      <div className="relative bg-[#0a0b0e] w-full aspect-video">
        {isUnsupportedIp ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#0d0e12] border-y border-border-red/40 select-none">
            <div className="w-12 h-12 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center mb-3">
              <AlertTriangle className="w-6 h-6 text-primary" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary/10 border border-primary/30 text-primary font-mono text-xs font-bold tracking-wider uppercase mb-2">
              {t.twitch.ipBlockedBadge}
            </div>
            <h3 className="font-display font-bold text-white text-base sm:text-lg mb-1.5">
              {t.twitch.ipBlockedTitle}
            </h3>
            <p className="text-fg-dim text-xs sm:text-sm max-w-lg mb-4 leading-relaxed">
              {t.twitch.ipBlockedDesc} (<code className="text-primary font-mono font-semibold bg-primary/10 px-1.5 py-0.5 rounded">{currentHostname}</code>).
            </p>

            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3.5">
              <button
                type="button"
                onClick={() => {
                  const portPart = currentPort ? `:${currentPort}` : "";
                  window.location.href = `http://localhost${portPart}${window.location.pathname}${window.location.search}`;
                }}
                className="clip-btn flex items-center gap-2 px-4 py-2 bg-[var(--color-primary-btn)] hover:bg-[#b91c2c] text-white font-display text-xs font-bold tracking-wider transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                {t.twitch.ipBlockedAction}{currentPort ? `:${currentPort}` : ""}
              </button>

              <a
                href={`https://twitch.tv/${twitchChannel}`}
                target="_blank"
                rel="noopener noreferrer"
                className="clip-btn flex items-center gap-1.5 px-3.5 py-2 bg-card hover:bg-card-alt border border-border hover:border-primary/50 text-fg font-mono text-xs font-medium transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-primary" />
                {t.twitch.openOnTwitch}
              </a>
            </div>

            <p className="text-muted-fg font-mono text-xs max-w-md flex items-center justify-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-primary shrink-0" />
              <span>{t.twitch.ipBlockedTip}</span>
            </p>
          </div>
        ) : (
          <div
            ref={containerRef}
            className="absolute inset-0 w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-none"
          />
        )}
      </div>

      {/* Stream footer */}
      <div
        className={`px-3 border-white/5 flex items-center justify-between gap-2 transition-all duration-200 ${
          compactPip
            ? "py-2 border-t lg:max-h-0 lg:overflow-hidden lg:py-0 lg:border-t-0 lg:opacity-0 lg:group-hover/pip:max-h-16 lg:group-hover/pip:py-2 lg:group-hover/pip:border-t lg:group-hover/pip:opacity-100"
            : "py-2 border-t"
        }`}
      >
        <div className="font-display text-[12px] font-semibold text-fg-dim flex items-center gap-2 min-w-0">
          {activeStreamInfo?.title ? (
            <span className="truncate" title={activeStreamInfo.title}>
              {activeStreamInfo.title}
            </span>
          ) : (
            <span className="truncate">{t.twitch.officialBroadcast} · {twitchChannel}</span>
          )}
          {activeStreamInfo?.viewersCount != null ? (
            <span
              className={`font-mono text-[11px] px-1.5 py-0.5 rounded border flex-shrink-0 ${
                isFallbackSelected
                  ? "text-amber-300 bg-amber-500/10 border-amber-400/30"
                  : "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
              }`}
            >
              {activeStreamInfo.viewersCount.toLocaleString()} {t.twitch.viewers}
            </span>
          ) : null}
        </div>
        <div className="hidden sm:block font-mono text-[11px] text-muted-fg flex-shrink-0 whitespace-nowrap">
          {t.twitch.poweredBy}
        </div>
      </div>
    </>
  );

  if (compactPip) {
    return (
      <div className="relative w-full lg:aspect-video flex-shrink-0">
        <div className="group/pip bg-card border border-border-red overflow-hidden w-full lg:absolute lg:left-0 lg:bottom-0 lg:w-full lg:hover:w-[540px] lg:z-30 lg:hover:z-50 lg:hover:border-primary/70 lg:hover:shadow-[0_24px_64px_rgba(0,0,0,0.92)] lg:transition-[width,box-shadow,border-color] lg:duration-200 lg:ease-out">
          {playerContent}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border-red overflow-hidden w-full">
      {playerContent}
    </div>
  );
}
