import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";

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

interface BackendStreamsResponse {
  streams?: Record<
    string,
    {
      is_live?: boolean;
      title?: string | null;
      viewers?: number | null;
    }
  >;
}

async function fetchTwitchLiveStatus(channels: readonly string[]): Promise<TwitchChannelsStatusMap> {
  const statusMap: TwitchChannelsStatusMap = {};
  channels.forEach((ch) => {
    statusMap[ch] = { isLive: false, title: null, viewersCount: null };
  });

  try {
    const { data } = await api.get<BackendStreamsResponse>("/api/v1/streams/live", {
      params: { channels: channels.join(",") },
    });
    if (data?.streams) {
      for (const ch of channels) {
        const info = data.streams[ch.toLowerCase()];
        if (info) {
          statusMap[ch] = {
            isLive: Boolean(info.is_live),
            title: info.title ?? null,
            viewersCount: info.viewers ?? null,
          };
        }
      }
    }
    return statusMap;
  } catch (err) {
    console.warn("Could not fetch Twitch live status from API:", err);
    return statusMap;
  }
}

export function useTwitchLiveChannels(channels: readonly string[] = VCT_TWITCH_CHANNELS) {
  return useQuery<TwitchChannelsStatusMap>({
    queryKey: ["twitch-live-channels", channels],
    queryFn: () => fetchTwitchLiveStatus(channels),
    refetchInterval: 30000,
    refetchIntervalInBackground: false,
    staleTime: 20000,
    retry: 1,
  });
}
