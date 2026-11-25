import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import { MOCK_MATCHES } from "@/api/mockData";
import { MOCK_PLAYERS_RANKING } from "@/api/mockPlayersData";
import type {
  FantasyPoolResponse,
  GuessOrgDailyResponse,
  GuessOrgResultResponse,
  GuessPlayerDailyResponse,
  GuessPlayerResultResponse,
  PickemMatchesResponse,
  ValoGridPoolResponse,
} from "@/types/arena";

const FALLBACK_VALOGRID_POOL: ValoGridPoolResponse = {
  isFallback: true,
  totalPlayers: 12,
  totalOrgs: 6,
  orgs: [
    { id: "LOUD", name: "LOUD", shortName: "LOUD", region: "AMERICAS", color: "#10b981", accentColor: "#10b981" },
    { id: "SEN", name: "Sentinels", shortName: "SEN", region: "AMERICAS", color: "#ff4655", accentColor: "#ff4655" },
    { id: "FNC", name: "FNATIC", shortName: "FNC", region: "EMEA", color: "#f59e0b", accentColor: "#f59e0b" },
    { id: "PRX", name: "Paper Rex", shortName: "PRX", region: "PACIFIC", color: "#b39ddb", accentColor: "#b39ddb" },
    { id: "EDG", name: "EDward Gaming", shortName: "EDG", region: "CN", color: "#ff4655", accentColor: "#ff4655" },
    { id: "LEV", name: "Leviatán", shortName: "LEV", region: "AMERICAS", color: "#38bdf8", accentColor: "#38bdf8" },
  ],
  players: [
    {
      id: "aspas",
      handle: "aspas",
      realName: "Erick Santos",
      nationality: "Brasil",
      countryCode: "BR",
      orgs: ["LOUD", "LEV"],
      regions: ["AMERICAS"],
      roles: ["Duelista"],
      isIGL: false,
      signatureAgents: ["Jett", "Raze", "Neon"],
      achievements: ["CHAMPIONS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 1,
      championsYears: [2022],
      playedIn2021: false,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Sacy", "Saadhak", "Less", "pANcada"],
      stats: { acs: 264, kd: 1.32, hs: 27.4 },
    },
    {
      id: "sacy",
      handle: "Sacy",
      realName: "Gustavo Rossi",
      nationality: "Brasil",
      countryCode: "BR",
      orgs: ["LOUD", "SEN"],
      regions: ["AMERICAS"],
      roles: ["Iniciador"],
      isIGL: false,
      signatureAgents: ["Sova", "Fade"],
      achievements: ["CHAMPIONS_WINNER", "MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 2,
      championsYears: [2022],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["aspas", "Saadhak", "TenZ", "zekken"],
      stats: { acs: 196, kd: 1.11, hs: 25.1 },
    },
    {
      id: "pancada",
      handle: "pANcada",
      realName: "Bryan Luna",
      nationality: "Brasil",
      countryCode: "BR",
      orgs: ["LOUD", "SEN"],
      regions: ["AMERICAS"],
      roles: ["Controlador", "Sentinela"],
      isIGL: false,
      signatureAgents: ["Omen", "Viper"],
      achievements: ["CHAMPIONS_WINNER"],
      intlTitlesCount: 1,
      championsYears: [2022],
      playedIn2021: false,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["aspas", "Sacy", "TenZ"],
      stats: { acs: 204, kd: 1.16, hs: 28.9 },
    },
    {
      id: "saadhak",
      handle: "Saadhak",
      realName: "Matias Delipetro",
      nationality: "Argentina",
      countryCode: "AR",
      orgs: ["LOUD"],
      regions: ["AMERICAS"],
      roles: ["Flex", "Iniciador"],
      isIGL: true,
      signatureAgents: ["KAY/O", "Breach"],
      achievements: ["CHAMPIONS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 1,
      championsYears: [2022],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["aspas", "Sacy", "Less"],
      stats: { acs: 190, kd: 1.04, hs: 24.0 },
    },
    {
      id: "tenz",
      handle: "TenZ",
      realName: "Tyson Ngo",
      nationality: "Canada",
      countryCode: "CA",
      orgs: ["SEN"],
      regions: ["AMERICAS"],
      roles: ["Duelista", "Controlador"],
      isIGL: false,
      signatureAgents: ["Jett", "Omen"],
      achievements: ["MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 2,
      championsYears: [],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Sacy", "pANcada", "zekken"],
      stats: { acs: 238, kd: 1.19, hs: 26.5 },
    },
    {
      id: "zekken",
      handle: "zekken",
      realName: "Zachary Patrone",
      nationality: "United States",
      countryCode: "US",
      orgs: ["SEN"],
      regions: ["AMERICAS"],
      roles: ["Duelista"],
      isIGL: false,
      signatureAgents: ["Raze", "Jett"],
      achievements: ["MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 1,
      championsYears: [],
      playedIn2021: false,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["TenZ", "Sacy"],
      stats: { acs: 248, kd: 1.21, hs: 25.0 },
    },
    {
      id: "boaster",
      handle: "Boaster",
      realName: "Jake Howlett",
      nationality: "United Kingdom",
      countryCode: "GB",
      orgs: ["FNC"],
      regions: ["EMEA"],
      roles: ["Controlador"],
      isIGL: true,
      signatureAgents: ["Omen", "Astra"],
      achievements: ["MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 2,
      championsYears: [],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Derke", "Alfajer", "Chronicle"],
      stats: { acs: 174, kd: 0.96, hs: 23.8 },
    },
    {
      id: "derke",
      handle: "Derke",
      realName: "Nikita Sirmitev",
      nationality: "Finland",
      countryCode: "FI",
      orgs: ["FNC"],
      regions: ["EMEA"],
      roles: ["Duelista"],
      isIGL: false,
      signatureAgents: ["Jett", "Raze"],
      achievements: ["MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 2,
      championsYears: [],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Boaster", "Alfajer"],
      stats: { acs: 255, kd: 1.27, hs: 26.9 },
    },
    {
      id: "alfajer",
      handle: "Alfajer",
      realName: "Emir Ali Beder",
      nationality: "Turkey",
      countryCode: "TR",
      orgs: ["FNC"],
      regions: ["EMEA"],
      roles: ["Sentinela"],
      isIGL: false,
      signatureAgents: ["Killjoy", "Cypher"],
      achievements: ["MASTERS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 2,
      championsYears: [],
      playedIn2021: false,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Boaster", "Derke"],
      stats: { acs: 232, kd: 1.24, hs: 29.4 },
    },
    {
      id: "f0rsaken",
      handle: "f0rsakeN",
      realName: "Jason Susanto",
      nationality: "Indonesia",
      countryCode: "ID",
      orgs: ["PRX"],
      regions: ["PACIFIC"],
      roles: ["Flex", "Duelista"],
      isIGL: false,
      signatureAgents: ["Jett", "Yoru"],
      achievements: ["REGIONAL_WINNER"],
      intlTitlesCount: 0,
      championsYears: [],
      playedIn2021: true,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["Jinggg", "d4v41"],
      stats: { acs: 239, kd: 1.18, hs: 27.1 },
    },
    {
      id: "jinggg",
      handle: "Jinggg",
      realName: "Wang Jing Jie",
      nationality: "Singapore",
      countryCode: "SG",
      orgs: ["PRX"],
      regions: ["PACIFIC"],
      roles: ["Duelista"],
      isIGL: false,
      signatureAgents: ["Raze", "Phoenix"],
      achievements: ["REGIONAL_WINNER"],
      intlTitlesCount: 0,
      championsYears: [],
      playedIn2021: false,
      debutEra: "PRE_FRANCHISE",
      notableTeammates: ["f0rsakeN", "d4v41"],
      stats: { acs: 245, kd: 1.20, hs: 24.6 },
    },
    {
      id: "zmjjkk",
      handle: "ZmjjKK",
      realName: "Zheng Yongkang",
      nationality: "China",
      countryCode: "CN",
      orgs: ["EDG"],
      regions: ["CN"],
      roles: ["Duelista"],
      isIGL: false,
      signatureAgents: ["Jett", "Neon"],
      achievements: ["CHAMPIONS_WINNER", "REGIONAL_WINNER"],
      intlTitlesCount: 1,
      championsYears: [2024],
      playedIn2021: false,
      debutEra: "FRANCHISE",
      notableTeammates: ["CHICHOO", "nobody"],
      stats: { acs: 259, kd: 1.28, hs: 26.2 },
    },
  ],
};

export function useValoGridPool() {
  return useQuery<ValoGridPoolResponse>({
    queryKey: ["arena", "valogrid", "pool"],
    queryFn: async () => {
      try {
        const res = await api.get<ValoGridPoolResponse>("/api/v1/arena/valogrid/pool", {
          timeout: 30000,
        });
        if (res.data?.players?.length >= 9 && res.data?.orgs?.length >= 3) {
          return { ...res.data, isFallback: false };
        }
        return FALLBACK_VALOGRID_POOL;
      } catch {
        return FALLBACK_VALOGRID_POOL;
      }
    },
    staleTime: 1000 * 60 * 10,
  });
}

function getDailySeedIndex(length: number): number {
  const dateStr = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return length > 0 ? hash % length : 0;
}

export interface OfflineGuessPlayerChallenge extends GuessPlayerDailyResponse {
  isFallback?: boolean;
  secretAnswer?: NonNullable<GuessPlayerResultResponse["revealedPlayer"]>;
}

export interface OfflineGuessOrgChallenge extends GuessOrgDailyResponse {
  isFallback?: boolean;
  secretAnswer?: NonNullable<GuessOrgResultResponse["revealedOrg"]>;
}

export interface ResilientPickemResponse extends PickemMatchesResponse {
  isFallback?: boolean;
}

export interface ResilientFantasyResponse extends FantasyPoolResponse {
  isFallback?: boolean;
}

function buildFallbackGuessPlayer(): OfflineGuessPlayerChallenge {
  const today = new Date().toISOString().slice(0, 10);
  const pool = FALLBACK_VALOGRID_POOL.players;
  const targetIdx = getDailySeedIndex(pool.length);
  const target = pool[targetIdx];
  const primaryOrgId = target.orgs[0];
  const primaryOrg = FALLBACK_VALOGRID_POOL.orgs.find((o) => o.id === primaryOrgId);

  return {
    challengeId: `offline-player-${today}`,
    date: today,
    isFallback: true,
    secretAnswer: {
      id: targetIdx + 1,
      ign: target.handle,
      realName: target.realName,
      country: target.nationality,
      teamTag: primaryOrg?.shortName ?? primaryOrgId,
      photoUrl: target.photoUrl ?? null,
    },
    hints: {
      role: target.roles[0] ?? "Flex",
      teamName: primaryOrg?.name ?? primaryOrgId,
      teamTag: primaryOrg?.shortName ?? primaryOrgId,
      country: target.nationality,
      acs: target.stats.acs,
      kd: target.stats.kd,
      hs: target.stats.hs,
      signatureAgent: target.signatureAgents[0] ?? "Jett",
      photoUrl: target.photoUrl ?? null,
    },
    candidates: pool.map((p, idx) => ({
      id: idx + 1,
      ign: p.handle,
      realName: p.realName,
    })),
  };
}

function buildFallbackGuessOrg(): OfflineGuessOrgChallenge {
  const today = new Date().toISOString().slice(0, 10);
  const orgs = FALLBACK_VALOGRID_POOL.orgs;
  const targetIdx = getDailySeedIndex(orgs.length);
  const targetOrg = orgs[targetIdx];
  const rosterHandles = FALLBACK_VALOGRID_POOL.players
    .filter((p) => p.orgs.includes(targetOrg.id))
    .map((p) => p.handle);

  return {
    challengeId: `offline-org-${today}`,
    date: today,
    isFallback: true,
    secretAnswer: {
      id: targetIdx + 1,
      name: targetOrg.name,
      tag: targetOrg.shortName,
      region: targetOrg.region,
      logoUrl: targetOrg.logoUrl ?? null,
    },
    hints: {
      region: targetOrg.region,
      country: targetOrg.region === "AMERICAS" ? "Americas" : targetOrg.region,
      rosterHandles,
      titlesCount: 2,
      logoUrl: targetOrg.logoUrl ?? null,
    },
    candidates: orgs.map((o, idx) => ({
      id: idx + 1,
      name: o.name,
      tag: o.shortName,
    })),
  };
}

export function useGuessPlayerDaily() {
  return useQuery<OfflineGuessPlayerChallenge>({
    queryKey: ["arena", "guess-player", "daily"],
    queryFn: async () => {
      try {
        const res = await api.get<GuessPlayerDailyResponse>("/api/v1/arena/guess-player/daily");
        if (res.data?.challengeId) return res.data;
        return buildFallbackGuessPlayer();
      } catch {
        return buildFallbackGuessPlayer();
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSubmitGuessPlayer() {
  return useMutation({
    mutationFn: async (payload: { challengeId: string; guessId: number }) => {
      if (payload.challengeId.startsWith("offline-player-")) {
        const challenge = buildFallbackGuessPlayer();
        const correct = payload.guessId === challenge.secretAnswer?.id;
        return {
          correct,
          revealedPlayer: challenge.secretAnswer ?? null,
        } satisfies GuessPlayerResultResponse;
      }
      const res = await api.post<GuessPlayerResultResponse>("/api/v1/arena/guess-player/guess", payload);
      return res.data;
    },
  });
}

export function useGuessOrgDaily() {
  return useQuery<OfflineGuessOrgChallenge>({
    queryKey: ["arena", "guess-org", "daily"],
    queryFn: async () => {
      try {
        const res = await api.get<GuessOrgDailyResponse>("/api/v1/arena/guess-org/daily");
        if (res.data?.challengeId) return res.data;
        return buildFallbackGuessOrg();
      } catch {
        return buildFallbackGuessOrg();
      }
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

export function useSubmitGuessOrg() {
  return useMutation({
    mutationFn: async (payload: { challengeId: string; guessId: number }) => {
      if (payload.challengeId.startsWith("offline-org-")) {
        const challenge = buildFallbackGuessOrg();
        const correct = payload.guessId === challenge.secretAnswer?.id;
        return {
          correct,
          revealedOrg: challenge.secretAnswer ?? null,
        } satisfies GuessOrgResultResponse;
      }
      const res = await api.post<GuessOrgResultResponse>("/api/v1/arena/guess-org/guess", payload);
      return res.data;
    },
  });
}

export function usePickemMatches() {
  return useQuery<ResilientPickemResponse>({
    queryKey: ["arena", "pickem", "matches"],
    queryFn: async () => {
      try {
        const res = await api.get<PickemMatchesResponse>("/api/v1/arena/pickem/matches", {
          params: { limit: 20 },
        });
        if (res.data?.matches?.length) return res.data;
      } catch {
        // fallback below
      }
      return {
        isFallback: true,
        matches: MOCK_MATCHES.items.map((m) => ({
          id: m.id,
          tournamentName: m.tournament?.name || m.tournament_name || "VCT",
          stageName: m.stage?.name || m.stage_name || null,
          status: m.status,
          bestOf: m.best_of || 3,
          scheduledAt: m.scheduled_at,
          teamA: m.team_a
            ? { id: m.team_a.id, name: m.team_a.name, tag: m.team_a.tag, logoUrl: m.team_a.logo_url }
            : null,
          teamB: m.team_b
            ? { id: m.team_b.id, name: m.team_b.name, tag: m.team_b.tag, logoUrl: m.team_b.logo_url }
            : null,
          scoreTeamA: m.score_team_a,
          scoreTeamB: m.score_team_b,
          winnerTeamId: m.winner_team_id ?? null,
        })),
      };
    },
    retry: 1,
    staleTime: 1000 * 60 * 2,
  });
}

export function useFantasyPlayers() {
  return useQuery<ResilientFantasyResponse>({
    queryKey: ["arena", "fantasy", "players"],
    queryFn: async () => {
      try {
        const res = await api.get<FantasyPoolResponse>("/api/v1/arena/fantasy/players", {
          params: { limit: 100 },
        });
        if (res.data?.players?.length) return res.data;
      } catch {
        // fallback below
      }
      return {
        isFallback: true,
        budget: 5000,
        players: MOCK_PLAYERS_RANKING.map((p) => ({
          id: p.id,
          ign: p.ign,
          realName: p.real_name,
          teamName: p.team?.name ?? null,
          teamTag: p.team?.tag ?? null,
          role: p.role,
          country: p.country,
          photoUrl: p.photo_url,
          salary: Math.round(700 + p.acs * 2.1),
          avgAcs: Math.round(p.acs),
          avgKd: p.kd,
          avgRating: p.rating,
        })),
      };
    },
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}
