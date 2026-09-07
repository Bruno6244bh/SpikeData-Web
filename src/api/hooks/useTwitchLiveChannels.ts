import { useQuery } from "@tanstack/react-query";

export interface VctChannelConfig {
  id: string;
  label: string;
  region: string;
}

export const VCT_CHANNELS_LIST: VctChannelConfig[] = [
  { id: "valorantesports_cn", label: "China", region: "CN" },
  { id: "valorant_pacific", label: "Pacific", region: "PAC" },
  { id: "valorant_americas", label: "Americas", region: "AME" },
  { id: "valorant_emea", label: "EMEA", region: "EMEA" },
  { id: "valorant", label: "Valorant", region: "GLOBAL" },
];

export const VCT_TWITCH_CHANNELS = VCT_CHANNELS_LIST.map((c) => c.id);

export type TwitchChannelName = (typeof VCT_TWITCH_CHANNELS)[number] | string;

export interface TwitchChannelStreamInfo {
  isLive: boolean;
  title: string | null;
  viewersCount: number | null;
}

export type TwitchChannelsStatusMap = Record<string, TwitchChannelStreamInfo>;

async function fetchTwitchLiveStatus(channels: readonly string[]): Promise<TwitchChannelsStatusMap> {
  const query = `
    query {
      ${channels
        .map(
          (ch, i) =>
            `ch_${i}: user(login: "${ch}") { login displayName stream { id title type viewersCount createdAt } }`
        )
        .join("\n")}
    }
  `;

  try {
    const res = await fetch("https://gql.twitch.tv/gql", {
      method: "POST",
      headers: {
        "Client-ID": "kimne78kx3ncx6brgo4mv6wki5h1ko",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    });

    if (!res.ok) {
      throw new Error(`Twitch GQL HTTP error ${res.status}`);
    }

    const json = await res.json();
    const data = json.data || {};
    const statusMap: TwitchChannelsStatusMap = {};

    channels.forEach((ch, i) => {
      const user = data[`ch_${i}`];
      if (user?.stream && user.stream.type === "live") {
        statusMap[ch] = {
          isLive: true,
          title: user.stream.title || null,
          viewersCount: user.stream.viewersCount || null,
        };
      } else {
        statusMap[ch] = {
          isLive: false,
          title: null,
          viewersCount: null,
        };
      }
    });

    return statusMap;
  } catch (err) {
    console.warn("Could not fetch Twitch live status:", err);
    const fallback: TwitchChannelsStatusMap = {};
    channels.forEach((ch) => {
      fallback[ch] = { isLive: false, title: null, viewersCount: null };
    });
    return fallback;
  }
}

export function useTwitchLiveChannels(channels: readonly string[] = VCT_TWITCH_CHANNELS) {
  return useQuery<TwitchChannelsStatusMap>({
    queryKey: ["twitch-live-channels", channels],
    queryFn: () => fetchTwitchLiveStatus(channels),
    refetchInterval: 30000,
    staleTime: 20000,
    retry: 1,
  });
}
