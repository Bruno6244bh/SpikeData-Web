import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import api from "@/api/client";
import type {
  FantasyHistoryResponse,
  FantasyLeaderboardResponse,
  FantasyLeague,
  FantasyMyLeagueStatus,
  FantasyMyRosterResponse,
  FantasyPoolResponse,
  FantasyRosterSaveRequest,
  FantasyWeek,
  FreeDifficulty,
  PickemBulkSaveRequest,
  PickemLeaderboardResponse,
  PickemMatchesResponse,
  PickemMyLeagueResponse,
  PickemMyPicksResponse,
  PickemPickSaveRequest,
  PickemTournamentDetailResponse,
  PickemTournamentsResponse,
  PickemUserPick,
  ValoGridFreeBoardResponse,
  ValoGridOrganization,
  ValoGridPlayer,
  ValoGridPoolResponse,
} from "@/types/arena";

export const FALLBACK_VALOGRID_POOL: ValoGridPoolResponse = {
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

// O pool é carregado em duas camadas: o `core` (tier 1) basta para montar o tabuleiro e chega
// em ~6x menos bytes; o `rest` (demais jogadores) chega depois, em segundo plano, só para busca
// e validação. A API omite campos com valor padrão, então tudo passa por `normalize*`.
const POOL_STORAGE_KEY = "spikearena:valogrid-core:v2";
const POOL_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;
const POOL_PATH = "/api/v1/arena/valogrid/pool";

type RawOrg = Pick<ValoGridOrganization, "id" | "name" | "shortName" | "region"> &
  Partial<ValoGridOrganization>;
type RawPlayer = Pick<ValoGridPlayer, "id" | "handle" | "realName" | "nationality" | "countryCode"> &
  Partial<Omit<ValoGridPlayer, "stats">> & { stats?: Partial<ValoGridPlayer["stats"]> };
interface RawPool {
  players?: RawPlayer[];
  orgs?: RawOrg[];
}

function normalizeOrg(o: RawOrg): ValoGridOrganization {
  return {
    eligibility: "FRANCHISE",
    color: "#ff4655",
    accentColor: "#ff4655",
    yearsLabel: "VCT",
    notableNote: "",
    logoUrl: null,
    ...o,
  };
}

function normalizePlayer(p: RawPlayer): ValoGridPlayer {
  return {
    orgs: [],
    regions: [],
    roles: [],
    isIGL: false,
    signatureAgents: [],
    achievements: [],
    intlTitlesCount: 0,
    championsYears: [],
    playedIn2021: false,
    debutEra: "FRANCHISE",
    notableTeammates: [],
    photoUrl: null,
    ...p,
    stats: { acs: 0, kd: 0, hs: 0, ...p.stats },
  };
}

function normalizePool(raw: RawPool): ValoGridPoolResponse {
  const players = (raw.players ?? []).map(normalizePlayer);
  const orgs = (raw.orgs ?? []).map(normalizeOrg);
  return { players, orgs, totalPlayers: players.length, totalOrgs: orgs.length, isFallback: false };
}

const isUsablePool = (pool: RawPool | undefined): pool is RawPool =>
  (pool?.players?.length ?? 0) >= 9 && (pool?.orgs?.length ?? 0) >= 3;

// Última camada `core` guardada no navegador: nas visitas seguintes o jogo abre na hora
// e a atualização acontece em segundo plano (stale-while-revalidate).
function readStoredCore(): { raw: RawPool; savedAt: number } | null {
  try {
    const stored = window.localStorage.getItem(POOL_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as { raw?: RawPool; savedAt?: number };
    if (!parsed.raw || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > POOL_MAX_AGE_MS || !isUsablePool(parsed.raw)) return null;
    return { raw: parsed.raw, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

function storeCore(raw: RawPool) {
  try {
    window.localStorage.setItem(POOL_STORAGE_KEY, JSON.stringify({ raw, savedAt: Date.now() }));
  } catch {
    // Cota cheia ou armazenamento bloqueado: o cache em disco é só uma otimização.
  }
}

async function fetchCore(): Promise<RawPool & { complete: boolean }> {
  try {
    const res = await api.get<RawPool>(`${POOL_PATH}/core`, { timeout: 12000 });
    return { ...res.data, complete: false };
  } catch (error) {
    // API ainda sem as rotas novas: usa o pool completo, que já contém tudo.
    if ((error as { response?: { status?: number } }).response?.status !== 404) throw error;
    const res = await api.get<RawPool>(POOL_PATH, { timeout: 30000 });
    return { ...res.data, complete: true };
  }
}

export const valoGridPoolQuery = queryOptions<ValoGridPoolResponse>({
  queryKey: ["arena", "valogrid", "pool", "core"],
  queryFn: async () => {
    try {
      const raw = await fetchCore();
      if (isUsablePool(raw)) {
        if (!raw.complete) storeCore(raw);
        return { ...normalizePool(raw), isComplete: raw.complete };
      }
    } catch {
      // cai para a cópia guardada ou para o demo abaixo
    }
    // Se a API falhar, um pool real antigo é melhor que o demo offline.
    const stored = readStoredCore();
    return stored ? normalizePool(stored.raw) : FALLBACK_VALOGRID_POOL;
  },
  staleTime: 1000 * 60 * 10,
});

export const valoGridRestQuery = queryOptions<ValoGridPoolResponse>({
  queryKey: ["arena", "valogrid", "pool", "rest"],
  queryFn: async () => {
    const res = await api.get<RawPool>(`${POOL_PATH}/rest`, { timeout: 60000 });
    return normalizePool(res.data);
  },
  staleTime: 1000 * 60 * 30,
  retry: 1,
});

export function useValoGridPool() {
  const queryClient = useQueryClient();
  // Next renderiza no servidor: ler o localStorage no primeiro render quebraria a hidratação.
  // Por isso a cópia guardada entra no cache logo depois da montagem (e a busca segue em paralelo).
  useEffect(() => {
    if (queryClient.getQueryData(valoGridPoolQuery.queryKey)) return;
    const stored = readStoredCore();
    if (stored) {
      queryClient.setQueryData(valoGridPoolQuery.queryKey, normalizePool(stored.raw), {
        updatedAt: stored.savedAt,
      });
    }
  }, [queryClient]);
  return useQuery(valoGridPoolQuery);
}

/** Core + rest. O rest só é pedido depois que o tabuleiro já apareceu. */
export function useValoGridFullPool(core: ValoGridPoolResponse | undefined) {
  const [idle, setIdle] = useState(false);
  const needsRest = Boolean(core && !core.isFallback && !core.isComplete);

  useEffect(() => {
    if (!needsRest) return;
    const timer = window.setTimeout(() => setIdle(true), 600);
    return () => window.clearTimeout(timer);
  }, [needsRest]);

  const rest = useQuery({ ...valoGridRestQuery, enabled: needsRest && idle });

  return useMemo(() => {
    if (!core) return { players: [] as ValoGridPlayer[], orgs: [] as ValoGridOrganization[] };
    if (!rest.data) return { players: core.players, orgs: core.orgs };
    const known = new Set(core.orgs.map((o) => o.id));
    return {
      players: core.players.concat(rest.data.players),
      orgs: core.orgs.concat(rest.data.orgs.filter((o) => !known.has(o.id))),
    };
  }, [core, rest.data]);
}

// Preset enxuto VCT Tier 1 (2021–2027, ≥1 mapa) para o Modo Livre: ~3,5x menor que o core.
const TIER1_STORAGE_KEY = "spikearena:valogrid-tier1:v1";

function readStoredTier1(): { raw: RawPool; savedAt: number } | null {
  try {
    const stored = window.localStorage.getItem(TIER1_STORAGE_KEY);
    if (!stored) return null;
    const parsed = JSON.parse(stored) as { raw?: RawPool; savedAt?: number };
    if (!parsed.raw || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > POOL_MAX_AGE_MS || !isUsablePool(parsed.raw)) return null;
    return { raw: parsed.raw, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

function storeTier1(raw: RawPool) {
  try {
    window.localStorage.setItem(TIER1_STORAGE_KEY, JSON.stringify({ raw, savedAt: Date.now() }));
  } catch {
    // Cota cheia ou armazenamento bloqueado
  }
}

export const valoGridTier1Query = queryOptions<ValoGridPoolResponse>({
  queryKey: ["arena", "valogrid", "pool", "tier1"],
  queryFn: async () => {
    try {
      const res = await api.get<RawPool>(`${POOL_PATH}/tier1`, { timeout: 10000 });
      if (isUsablePool(res.data)) {
        storeTier1(res.data);
        return { ...normalizePool(res.data), isComplete: false };
      }
    } catch {
      // Fallback para o cache local ou pool core
    }
    const stored = readStoredTier1();
    if (stored) return normalizePool(stored.raw);
    const rawCore = await fetchCore().catch(() => null);
    if (rawCore && isUsablePool(rawCore)) {
      return { ...normalizePool(rawCore), isComplete: rawCore.complete };
    }
    return FALLBACK_VALOGRID_POOL;
  },
  staleTime: 1000 * 60 * 10,
});

export function useValoGridTier1Pool(enabled = true) {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!enabled) return;
    if (queryClient.getQueryData(valoGridTier1Query.queryKey)) return;
    const stored = readStoredTier1();
    if (stored) {
      queryClient.setQueryData(valoGridTier1Query.queryKey, normalizePool(stored.raw), {
        updatedAt: stored.savedAt,
      });
    }
  }, [queryClient, enabled]);
  return useQuery({ ...valoGridTier1Query, enabled });
}

export async function fetchValoGridFreeBoard(
  difficulty: FreeDifficulty
): Promise<ValoGridFreeBoardResponse | null> {
  try {
    const res = await api.get<ValoGridFreeBoardResponse>("/api/v1/arena/valogrid/free-board", {
      params: { difficulty },
      timeout: 6000,
    });
    return res.data;
  } catch {
    return null;
  }
}

export interface ResilientPickemResponse extends PickemMatchesResponse {
  isFallback?: boolean;
}

export function useFantasyCurrentWeek() {
  return useQuery<FantasyWeek>({
    queryKey: ["arena", "fantasy", "current"],
    queryFn: async () => {
      const res = await api.get<FantasyWeek>("/api/v1/arena/fantasy/current");
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useFantasyPlayers(search?: string) {
  const trimmed = search?.trim() || "";
  return useQuery<FantasyPoolResponse>({
    queryKey: ["arena", "fantasy", "players", trimmed],
    queryFn: async () => {
      const res = await api.get<FantasyPoolResponse>("/api/v1/arena/fantasy/players", {
        params: { limit: 200, search: trimmed },
      });
      return res.data;
    },
    enabled: trimmed.length > 0,
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });
}

export function useMyFantasyRoster(enabled: boolean) {
  return useQuery<FantasyMyRosterResponse>({
    queryKey: ["arena", "fantasy", "my-roster"],
    queryFn: async () => {
      const res = await api.get<FantasyMyRosterResponse>("/api/v1/arena/fantasy/my-roster");
      return res.data;
    },
    enabled,
    retry: false,
  });
}

export function useSaveFantasyRoster() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: FantasyRosterSaveRequest) => {
      const res = await api.put<FantasyMyRosterResponse>(
        "/api/v1/arena/fantasy/my-roster",
        payload
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["arena", "fantasy", "my-roster"], data);
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "leaderboard"] });
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-history"] });
    },
  });
}

export function useLockFantasyRoster() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post<FantasyMyRosterResponse>(
        "/api/v1/arena/fantasy/my-roster/lock"
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["arena", "fantasy", "my-roster"], data);
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "leaderboard"] });
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-history"] });
    },
  });
}

export function useFantasyLeaderboard(scope: "week" | "season") {
  return useQuery<FantasyLeaderboardResponse>({
    queryKey: ["arena", "fantasy", "leaderboard", scope],
    queryFn: async () => {
      const res = await api.get<FantasyLeaderboardResponse>("/api/v1/arena/fantasy/leaderboard", {
        params: { scope },
      });
      return res.data;
    },
    staleTime: 1000 * 60,
  });
}

export function useMyFantasyHistory(enabled: boolean) {
  return useQuery<FantasyHistoryResponse>({
    queryKey: ["arena", "fantasy", "my-history"],
    queryFn: async () => {
      const res = await api.get<FantasyHistoryResponse>("/api/v1/arena/fantasy/my-history");
      return res.data;
    },
    enabled,
    retry: false,
  });
}

export function useMyFantasyLeague(enabled: boolean) {
  return useQuery<FantasyMyLeagueStatus>({
    queryKey: ["arena", "fantasy", "my-league"],
    queryFn: async () => {
      const res = await api.get<FantasyMyLeagueStatus>("/api/v1/arena/fantasy/my-league");
      return res.data;
    },
    enabled,
    retry: false,
  });
}

export function useCreateFantasyLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const res = await api.post<FantasyLeague>("/api/v1/arena/fantasy/my-league", { name });
      return res.data;
    },
    onSuccess: (league) => {
      queryClient.setQueryData<FantasyMyLeagueStatus>(
        ["arena", "fantasy", "my-league"],
        (prev) => {
          const prevList = prev?.leagues ?? (prev?.league ? [prev.league] : []);
          const nextList = [league, ...prevList.filter((l) => l.id !== league.id)];
          const maxLeagues = prev?.maxLeagues ?? 3;
          const ownedCount = nextList.filter((l) => l.myRole === "owner").length;
          return {
            inLeague: true,
            league: nextList[0] ?? league,
            leagues: nextList,
            maxLeagues,
            canCreate: nextList.length < maxLeagues && ownedCount < 1,
            canJoin: nextList.length < maxLeagues,
          };
        }
      );
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-league"] });
    },
  });
}

export function useJoinFantasyLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (inviteCode: string) => {
      const res = await api.post<FantasyLeague>("/api/v1/arena/fantasy/my-league/join", {
        inviteCode,
      });
      return res.data;
    },
    onSuccess: (league) => {
      queryClient.setQueryData<FantasyMyLeagueStatus>(
        ["arena", "fantasy", "my-league"],
        (prev) => {
          const prevList = prev?.leagues ?? (prev?.league ? [prev.league] : []);
          const nextList = [...prevList.filter((l) => l.id !== league.id), league];
          const maxLeagues = prev?.maxLeagues ?? 3;
          const ownedCount = nextList.filter((l) => l.myRole === "owner").length;
          return {
            inLeague: true,
            league: nextList[0] ?? league,
            leagues: nextList,
            maxLeagues,
            canCreate: nextList.length < maxLeagues && ownedCount < 1,
            canJoin: nextList.length < maxLeagues,
          };
        }
      );
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-league"] });
    },
  });
}

export function useLeaveFantasyLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leagueId?: number) => {
      const res = await api.post<FantasyMyLeagueStatus>(
        "/api/v1/arena/fantasy/my-league/leave",
        undefined,
        { params: leagueId ? { league_id: leagueId } : undefined }
      );
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["arena", "fantasy", "my-league"], data);
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-league"] });
    },
  });
}

export function useDeleteFantasyLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leagueId?: number) => {
      const res = await api.delete<FantasyMyLeagueStatus>("/api/v1/arena/fantasy/my-league", {
        params: leagueId ? { league_id: leagueId } : undefined,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["arena", "fantasy", "my-league"], data);
      void queryClient.invalidateQueries({ queryKey: ["arena", "fantasy", "my-league"] });
    },
  });
}

export function useMyLeagueLeaderboard(
  enabled: boolean,
  scope: "week" | "season",
  leagueId?: number | null
) {
  return useQuery<FantasyLeaderboardResponse>({
    queryKey: ["arena", "fantasy", "my-league", "leaderboard", scope, leagueId ?? null],
    queryFn: async () => {
      const res = await api.get<FantasyLeaderboardResponse>(
        "/api/v1/arena/fantasy/my-league/leaderboard",
        { params: leagueId ? { scope, league_id: leagueId } : { scope } }
      );
      return res.data;
    },
    enabled,
    staleTime: 1000 * 60,
  });
}

export function usePickemTournaments() {
  return useQuery<PickemTournamentsResponse>({
    queryKey: ["arena", "pickem", "tournaments"],
    queryFn: async () => {
      const res = await api.get<PickemTournamentsResponse>("/api/v1/arena/pickem/tournaments", {
        params: { limit: 60 },
      });
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function usePickemTournamentDetail(tournamentId: number | null) {
  return useQuery<PickemTournamentDetailResponse>({
    queryKey: ["arena", "pickem", "tournament", tournamentId],
    queryFn: async () => {
      const res = await api.get<PickemTournamentDetailResponse>(
        `/api/v1/arena/pickem/tournaments/${tournamentId}`
      );
      return res.data;
    },
    enabled: tournamentId !== null,
    staleTime: 1000 * 60,
  });
}

export function usePickemMyPicks(tournamentId: number | null, enabled: boolean) {
  return useQuery<PickemMyPicksResponse>({
    queryKey: ["arena", "pickem", "my-picks", tournamentId],
    queryFn: async () => {
      const res = await api.get<PickemMyPicksResponse>(
        `/api/v1/arena/pickem/tournaments/${tournamentId}/my-picks`
      );
      return res.data;
    },
    enabled: tournamentId !== null && enabled,
    retry: false,
  });
}

export function useSavePickemPick(tournamentId: number | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      matchId,
      payload,
    }: {
      matchId: number;
      payload: PickemPickSaveRequest;
    }) => {
      const res = await api.put<PickemUserPick>(
        `/api/v1/arena/pickem/matches/${matchId}/pick`,
        payload
      );
      return res.data;
    },
    onSuccess: (savedPick) => {
      queryClient.setQueryData<PickemMyPicksResponse>(
        ["arena", "pickem", "my-picks", tournamentId],
        (prev) => {
          if (!prev) return prev;
          const idx = prev.picks.findIndex((p) => p.matchId === savedPick.matchId);
          const nextPicks =
            idx >= 0
              ? prev.picks.map((p, i) => (i === idx ? savedPick : p))
              : [...prev.picks, savedPick];
          return {
            ...prev,
            totalPicks: nextPicks.length,
            picks: nextPicks,
          };
        }
      );
      void queryClient.invalidateQueries({
        queryKey: ["arena", "pickem", "my-picks", tournamentId],
      });
      void queryClient.invalidateQueries({
        queryKey: ["arena", "pickem", "leaderboard"],
      });
    },
  });
}

export function useSavePickemPicksBulk(tournamentId: number | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: PickemBulkSaveRequest) => {
      const res = await api.put<PickemMyPicksResponse>(
        `/api/v1/arena/pickem/tournaments/${tournamentId}/picks`,
        payload
      );
      return res.data;
    },
    onSuccess: (updated) => {
      queryClient.setQueryData<PickemMyPicksResponse>(
        ["arena", "pickem", "my-picks", tournamentId],
        updated
      );
      void queryClient.invalidateQueries({
        queryKey: ["arena", "pickem", "leaderboard"],
      });
    },
  });
}

export function usePickemLeaderboard(tournamentId: number | null) {
  return useQuery<PickemLeaderboardResponse>({
    queryKey: ["arena", "pickem", "leaderboard", tournamentId],
    queryFn: async () => {
      const res = await api.get<PickemLeaderboardResponse>("/api/v1/arena/pickem/leaderboard", {
        params: tournamentId ? { tournament_id: tournamentId } : undefined,
      });
      return res.data;
    },
    staleTime: 1000 * 60,
  });
}

export function usePickemMyLeague(
  enabled: boolean,
  tournamentId: number | null,
  leagueId?: number | null
) {
  return useQuery<PickemMyLeagueResponse>({
    queryKey: ["arena", "pickem", "my-league", tournamentId, leagueId ?? null],
    queryFn: async () => {
      const params: Record<string, number> = {};
      if (tournamentId) params.tournament_id = tournamentId;
      if (leagueId) params.league_id = leagueId;
      const res = await api.get<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/me", {
        params: Object.keys(params).length > 0 ? params : undefined,
      });
      return res.data;
    },
    enabled,
    retry: false,
  });
}

export function useCreatePickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const res = await api.post<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues", { name });
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
    },
  });
}

export function useJoinPickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (code: string) => {
      const res = await api.post<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/join", {
        code,
      });
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
    },
  });
}

export function useLeavePickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (leagueId?: number) => {
      const res = await api.delete<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/me", {
        params: leagueId ? { league_id: leagueId } : undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
    },
  });
}

export function usePickemMatches() {
  return useQuery<ResilientPickemResponse>({
    queryKey: ["arena", "pickem", "matches"],
    queryFn: async () => {
      const res = await api.get<PickemMatchesResponse>("/api/v1/arena/pickem/matches", {
        params: { limit: 20 },
      });
      return res.data;
    },
    retry: 1,
    staleTime: 1000 * 60 * 2,
  });
}

export type DailyGameKey = "valogrid" | "guess_player" | "guess_org" | "guess_career";

export interface DailyProgressResponse {
  game: DailyGameKey;
  challengeId: string;
  state: Record<string, unknown> | null;
  completed: boolean;
  won: boolean;
  score: number;
  currentStreak: number;
  maxStreak: number;
  totalWins: number;
}

export interface ArenaProfileResponse {
  nickname: string;
  avatarUrl?: string | null;
  overallPoints: number;
  overallRank: number | null;
  overallTotalPlayers: number;
  pickemPoints: number;
  pickemRank: number | null;
  pickemTotalPlayers: number;
  fantasyPoints: number;
  fantasyRank: number | null;
  fantasyTotalPlayers: number;
  dailyGamesPoints?: number;
  dailyGamesRank?: number | null;
  dailyGamesTotalPlayers?: number;
  dailyGamesWeekPoints?: number;
  dailyGamesWeekRank?: number | null;
  streaks: Array<{
    game: DailyGameKey;
    currentStreak: number;
    maxStreak: number;
    totalWins: number;
  }>;
}

export function useDailyProgress(
  game: DailyGameKey,
  challengeId: string | undefined,
  enabled: boolean
) {
  return useQuery<DailyProgressResponse>({
    queryKey: ["arena", "daily", "progress", game, challengeId],
    queryFn: async () => {
      const res = await api.get<DailyProgressResponse>("/api/v1/arena/daily/progress", {
        params: { game, challenge_id: challengeId },
      });
      return res.data;
    },
    enabled: enabled && Boolean(challengeId),
    staleTime: 1000 * 60,
  });
}

export function useSaveDailyProgress() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      game: DailyGameKey;
      challengeId: string;
      state: Record<string, unknown>;
      completed: boolean;
      won: boolean;
      score: number;
    }) => {
      const res = await api.put<DailyProgressResponse>("/api/v1/arena/daily/progress", payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(
        ["arena", "daily", "progress", data.game, data.challengeId],
        data
      );
      void queryClient.invalidateQueries({ queryKey: ["arena", "profile"] });
      void queryClient.invalidateQueries({ queryKey: ["arena", "daily", "leaderboard"] });
    },
  });
}

export function useDailyGamesLeaderboard(scope: "week" | "season" = "week") {
  return useQuery<import("@/types/arena").DailyGamesLeaderboardResponse>({
    queryKey: ["arena", "daily", "leaderboard", scope],
    queryFn: async () => {
      const res = await api.get<import("@/types/arena").DailyGamesLeaderboardResponse>(
        "/api/v1/arena/daily/leaderboard",
        { params: { scope } }
      );
      return res.data;
    },
    staleTime: 1000 * 30,
  });
}

export function useArenaProfile(enabled: boolean) {
  return useQuery<ArenaProfileResponse>({
    queryKey: ["arena", "profile"],
    queryFn: async () => {
      const res = await api.get<ArenaProfileResponse>("/api/v1/arena/profile");
      return res.data;
    },
    enabled,
    staleTime: 1000 * 60,
  });
}
