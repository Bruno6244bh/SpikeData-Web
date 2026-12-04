import { getMapImageUrl, getMapCdnFallbackSplash, getAgentIconUrl } from "@/lib/assets";

const MAP_LOCATIONS: Record<string, { en: string; pt: string }> = {
  ascent: { en: "Venice, Italy", pt: "Veneza, Itália" },
  bind: { en: "Rabat, Morocco", pt: "Rabat, Marrocos" },
  haven: { en: "Thimphu, Bhutan", pt: "Thimphu, Butão" },
  sunset: { en: "Los Angeles, USA", pt: "Los Angeles, Estados Unidos" },
  lotus: { en: "Western Ghats, India", pt: "Gates Ocidentais, Índia" },
  abyss: { en: "Scion of Earth, Barents Sea", pt: "Scion of Earth, Mar de Barents" },
  split: { en: "Tokyo, Japan", pt: "Tóquio, Japão" },
  icebox: { en: "Bennett Island, Russia", pt: "Ilha Bennett, Rússia" },
  breeze: { en: "Bermuda Triangle, Atlantic Ocean", pt: "Triângulo das Bermudas, Oceano Atlântico" },
  pearl: { en: "Lisbon, Portugal", pt: "Lisboa, Portugal" },
  fracture: { en: "Santa Fe, New Mexico, USA", pt: "Santa Fé, Novo México, Estados Unidos" },
};

export function getLocalizedMapLocation(code: string, fallback: string, language: "en" | "pt"): string {
  const entry = MAP_LOCATIONS[code.toLowerCase()];
  return entry ? entry[language] : fallback;
}

export interface TeamVetoRecord {
  teamName: string;
  // Picks próprios
  ownPicksPlayed: number;
  ownPicksWon: number;
  ownPickWinRate: number;
  // Picks adversários
  enemyPicksPlayed: number;
  enemyPicksWon: number;
  enemyPickWinRate: number;
  // Mapas Deciders
  deciderPlayed: number;
  deciderWon: number;
  deciderWinRate: number;
  // Geral do time no mapa
  totalPlayed: number;
  totalWon: number;
  totalBannedByTeam: number;
  overallWinRate: number;
  vetoPreference: "insta_pick" | "comfort" | "situational" | "perma_ban";
}

export interface MapTopAgent {
  name: string;
  role: string;
  iconUrl: string;
  pickRate: number;
}

export interface MapMetrics {
  id: string;
  apiId: number;
  name: string;
  code: string;
  imageUrl: string;
  fallbackSplash: string;
  assetPath: string;
  isActive: boolean;
  poolYears: string[];
  location: string;
  sites: number;
  // Tríade global / filtrada
  picksCount: number;
  pickRate: number;
  bansCount: number;
  banRate: number;
  deciderCount: number;
  deciderRate: number;
  totalMatches: number;
  contestRate: number; // (picks + bans + deciders) relative to total series
  // Stats de gameplay
  atkWinRate: number;
  defWinRate: number;
  avgRounds: number;
  topAgents: MapTopAgent[];
  topComps: string[];
  topTeams: string[];
  bannedByTeams: string[];
  tacticalNotes: string;
  // Retrospecto de veto quando um time específico é filtrado
  teamRecord?: TeamVetoRecord;
}

export interface MapFilterState {
  year: string;
  tournament: string;
  region: string;
  team: string;
  search: string;
  sortBy: "pickRate" | "banRate" | "deciderCount" | "contestRate" | "matchesPlayed";
}

export interface ProTeamItem {
  id: string;
  name: string;
  tag: string;
  region: "americas" | "emea" | "pacific" | "china";
}

// Lista oficial consolidada de equipes do circuito VCT
export const PRO_TEAMS_LIST: ProTeamItem[] = [
  // Americas
  { id: "sentinels", name: "Sentinels", tag: "SEN", region: "americas" },
  { id: "leviatan", name: "Leviatán", tag: "LEV", region: "americas" },
  { id: "g2", name: "G2 Esports", tag: "G2", region: "americas" },
  { id: "loud", name: "LOUD", tag: "LOUD", region: "americas" },
  { id: "kru", name: "KRÜ Esports", tag: "KRU", region: "americas" },
  { id: "100_thieves", name: "100 Thieves", tag: "100T", region: "americas" },
  { id: "cloud9", name: "Cloud9", tag: "C9", region: "americas" },
  { id: "nrg", name: "NRG", tag: "NRG", region: "americas" },
  { id: "mibr", name: "MIBR", tag: "MIBR", region: "americas" },
  { id: "furia", name: "FURIA", tag: "FUR", region: "americas" },
  { id: "evil_geniuses", name: "Evil Geniuses", tag: "EG", region: "americas" },
  { id: "2game", name: "2Game Esports", tag: "2G", region: "americas" },

  // EMEA
  { id: "fnatic", name: "Fnatic", tag: "FNC", region: "emea" },
  { id: "team_heretics", name: "Team Heretics", tag: "TH", region: "emea" },
  { id: "team_vitality", name: "Team Vitality", tag: "VIT", region: "emea" },
  { id: "karmine_corp", name: "Karmine Corp", tag: "KC", region: "emea" },
  { id: "fut_esports", name: "FUT Esports", tag: "FUT", region: "emea" },
  { id: "natus_vincere", name: "Natus Vincere", tag: "NAVI", region: "emea" },
  { id: "team_liquid", name: "Team Liquid", tag: "TL", region: "emea" },
  { id: "bbl_esports", name: "BBL Esports", tag: "BBL", region: "emea" },
  { id: "koi", name: "KOI", tag: "KOI", region: "emea" },
  { id: "gentle_mates", name: "Gentle Mates", tag: "M8", region: "emea" },
  { id: "giantx", name: "GIANTX", tag: "GX", region: "emea" },
  { id: "apeks", name: "Apeks", tag: "APK", region: "emea" },

  // Pacific
  { id: "paper_rex", name: "Paper Rex", tag: "PRX", region: "pacific" },
  { id: "drx", name: "DRX", tag: "DRX", region: "pacific" },
  { id: "geng", name: "Gen.G", tag: "GEN", region: "pacific" },
  { id: "talon_esports", name: "Talon Esports", tag: "TLN", region: "pacific" },
  { id: "zeta_division", name: "ZETA DIVISION", tag: "ZETA", region: "pacific" },
  { id: "t1", name: "T1", tag: "T1", region: "pacific" },
  { id: "rex_regum_qeon", name: "Rex Regum Qeon", tag: "RRQ", region: "pacific" },
  { id: "global_esports", name: "Global Esports", tag: "GE", region: "pacific" },
  { id: "team_secret", name: "Team Secret", tag: "TS", region: "pacific" },
  { id: "sin_prisa", name: "Sin Prisa Gaming", tag: "SPG", region: "pacific" },
  { id: "boom_esports", name: "BOOM Esports", tag: "BOM", region: "pacific" },
  { id: "dfm", name: "DetonatioN FocusMe", tag: "DFM", region: "pacific" },

  // China
  { id: "edward_gaming", name: "EDward Gaming", tag: "EDG", region: "china" },
  { id: "wolves_esports", name: "Wolves Esports", tag: "WLV", region: "china" },
  { id: "funplus_phoenix", name: "FunPlus Phoenix", tag: "FPX", region: "china" },
  { id: "bilibili_gaming", name: "Bilibili Gaming", tag: "BLG", region: "china" },
  { id: "jd_gaming", name: "JD Gaming", tag: "JDG", region: "china" },
  { id: "trace_esports", name: "Trace Esports", tag: "TE", region: "china" },
  { id: "titan_esports", name: "Titan Esports Club", tag: "TEC", region: "china" },
  { id: "dragon_ranger", name: "Dragon Ranger Gaming", tag: "DRG", region: "china" },
  { id: "nova_esports", name: "Nova Esports", tag: "NOVA", region: "china" },
  { id: "tyloo", name: "TYLOO", tag: "TYL", region: "china" },
  { id: "xlg_esports", name: "XLG Esports", tag: "XLG", region: "china" },
];

interface RawMapDefinition {
  id: string;
  name: string;
  code: string;
  apiId: number;
  location: string;
  sites: number;
  poolYears: string[];
  basePickCount: number;
  baseBanCount: number;
  baseDeciderCount: number;
  baseAtkWinRate: number;
  baseAvgRounds: number;
  topAgents: Array<{ name: string; role: string; pickRate: number }>;
  topComps: string[];
  topTeams: string[];
  bannedByTeams: string[];
  tacticalNotes: string;
}

const RAW_COMPETITIVE_MAPS: RawMapDefinition[] = [
  {
    id: "ascent",
    name: "Ascent",
    code: "ascent",
    apiId: 2,
    location: "Veneza, Itália",
    sites: 2,
    poolYears: ["2023", "2024", "2025", "2026"],
    basePickCount: 142,
    baseBanCount: 88,
    baseDeciderCount: 46,
    baseAtkWinRate: 46.8, // Heavy DEF favored
    baseAvgRounds: 21.2,
    topAgents: [
      { name: "Sova", role: "Initiator", pickRate: 88.4 },
      { name: "Jett", role: "Duelist", pickRate: 82.1 },
      { name: "Killjoy", role: "Sentinel", pickRate: 78.5 },
      { name: "Omen", role: "Controller", pickRate: 74.2 },
      { name: "KAY/O", role: "Initiator", pickRate: 68.0 },
    ],
    topComps: ["Jett + Sova + Omen + Killjoy + KAY/O", "Jett + Fade + Omen + Cypher + Tejo"],
    topTeams: ["Sentinels", "Fnatic", "Gen.G", "Leviatán"],
    bannedByTeams: ["Paper Rex", "KRÜ Esports", "Team Heretics"],
    tacticalNotes: "Controle de meio absoluto e portas mecânicas tornam a rotação defensiva extremamente rápida e punitiva.",
  },
  {
    id: "bind",
    name: "Bind",
    code: "bind",
    apiId: 3,
    location: "Rabat, Marrocos",
    sites: 2,
    poolYears: ["2023", "2024", "2025", "2026"],
    basePickCount: 136,
    baseBanCount: 96,
    baseDeciderCount: 52,
    baseAtkWinRate: 49.5, // Balanced
    baseAvgRounds: 21.6,
    topAgents: [
      { name: "Raze", role: "Duelist", pickRate: 89.2 },
      { name: "Viper", role: "Controller", pickRate: 84.1 },
      { name: "Brimstone", role: "Controller", pickRate: 76.4 },
      { name: "Skye", role: "Initiator", pickRate: 71.0 },
      { name: "Cypher", role: "Sentinel", pickRate: 64.5 },
    ],
    topComps: ["Raze + Viper + Brimstone + Skye + Fade", "Raze + Yoru + Brimstone + Tejo + Cypher"],
    topTeams: ["Paper Rex", "EDward Gaming", "Fnatic", "G2 Esports"],
    bannedByTeams: ["LOUD", "Sentinels", "Team Vitality"],
    tacticalNotes: "Ausência de meio tradicional e teletransportadores unidirecionais favorecem jogadas dinâmicas e retakes acelerados.",
  },
  {
    id: "haven",
    name: "Haven",
    code: "haven",
    apiId: 4,
    location: "Thimphu, Butão",
    sites: 3,
    poolYears: ["2023", "2024", "2025", "2026"],
    basePickCount: 124,
    baseBanCount: 82,
    baseDeciderCount: 44,
    baseAtkWinRate: 51.8, // Slightly ATK favored
    baseAvgRounds: 21.0,
    topAgents: [
      { name: "Omen", role: "Controller", pickRate: 85.0 },
      { name: "Jett", role: "Duelist", pickRate: 81.3 },
      { name: "Sova", role: "Initiator", pickRate: 77.2 },
      { name: "Breach", role: "Initiator", pickRate: 66.8 },
      { name: "Killjoy", role: "Sentinel", pickRate: 63.4 },
    ],
    topComps: ["Jett + Omen + Sova + Breach + Killjoy", "Iso + Omen + Fade + Breach + Cypher"],
    topTeams: ["Fnatic", "DRX", "Leviatán", "Team Heretics"],
    bannedByTeams: ["Paper Rex", "Bilibili Gaming", "100 Thieves"],
    tacticalNotes: "Três bomb sites forçam a defesa a se espalhar, gerando janelas para execuções rápidas e lurkers no meio.",
  },
  {
    id: "sunset",
    name: "Sunset",
    code: "sunset",
    apiId: 7,
    location: "Los Angeles, Estados Unidos",
    sites: 2,
    poolYears: ["2024", "2025", "2026"],
    basePickCount: 154,
    baseBanCount: 112,
    baseDeciderCount: 58,
    baseAtkWinRate: 52.4, // ATK favored
    baseAvgRounds: 20.8,
    topAgents: [
      { name: "Cypher", role: "Sentinel", pickRate: 91.0 },
      { name: "Omen", role: "Controller", pickRate: 83.2 },
      { name: "Raze", role: "Duelist", pickRate: 79.5 },
      { name: "Sova", role: "Initiator", pickRate: 72.8 },
      { name: "Breach", role: "Initiator", pickRate: 64.1 },
    ],
    topComps: ["Raze + Omen + Cypher + Sova + Breach", "Neon + Omen + Cypher + Fade + Breach"],
    topTeams: ["Sentinels", "Team Heretics", "Paper Rex", "EDward Gaming"],
    bannedByTeams: ["Fnatic", "LOUD", "Gen.G"],
    tacticalNotes: "Batalhas ferozes pelo controle do B Main e Meio Telhas; traps do Cypher no site B são pivôs táticos fundamentais.",
  },
  {
    id: "lotus",
    name: "Lotus",
    code: "lotus",
    apiId: 6,
    location: "Gates Ocidentais, Índia",
    sites: 3,
    poolYears: ["2023", "2024", "2025", "2026"],
    basePickCount: 148,
    baseBanCount: 104,
    baseDeciderCount: 62,
    baseAtkWinRate: 52.9, // ATK favored
    baseAvgRounds: 21.4,
    topAgents: [
      { name: "Omen", role: "Controller", pickRate: 86.4 },
      { name: "Fade", role: "Initiator", pickRate: 80.2 },
      { name: "Viper", role: "Controller", pickRate: 74.0 },
      { name: "Raze", role: "Duelist", pickRate: 72.5 },
      { name: "Killjoy", role: "Sentinel", pickRate: 66.8 },
    ],
    topComps: ["Raze + Omen + Viper + Fade + Killjoy", "Neon + Omen + Tejo + Fade + Cypher"],
    topTeams: ["Fnatic", "Paper Rex", "Team Heretics", "Leviatán"],
    bannedByTeams: ["Sentinels", "DRX", "Wolves Esports"],
    tacticalNotes: "Portas giratórias e três sites geram pressão contínua no ataque; defensores precisam de agressão controlada no A Main.",
  },
  {
    id: "abyss",
    name: "Abyss",
    code: "abyss",
    apiId: 1,
    location: "Scion of Earth, Mar de Barents",
    sites: 2,
    poolYears: ["2024", "2025", "2026"],
    basePickCount: 130,
    baseBanCount: 120,
    baseDeciderCount: 48,
    baseAtkWinRate: 50.8,
    baseAvgRounds: 21.5,
    topAgents: [
      { name: "Jett", role: "Duelist", pickRate: 84.7 },
      { name: "Omen", role: "Controller", pickRate: 82.0 },
      { name: "Sova", role: "Initiator", pickRate: 79.1 },
      { name: "Cypher", role: "Sentinel", pickRate: 73.4 },
      { name: "Astra", role: "Controller", pickRate: 61.2 },
    ],
    topComps: ["Jett + Sova + Omen + Cypher + KAY/O", "Yoru + Astra + Sova + Cypher + Tejo"],
    topTeams: ["Sentinels", "Team Vitality", "DRX", "EDward Gaming"],
    bannedByTeams: ["Leviatán", "Fnatic", "Talon Esports"],
    tacticalNotes: "Sem paredes externas nos limites do mapa, quedas fatais criam mecânicas verticais únicas e posicionamentos arrojados.",
  },
  {
    id: "split",
    name: "Split",
    code: "split",
    apiId: 8,
    location: "Tóquio, Japão",
    sites: 2,
    poolYears: ["2023", "2024", "2025", "2026"],
    basePickCount: 118,
    baseBanCount: 102,
    baseDeciderCount: 42,
    baseAtkWinRate: 46.2, // Heavy DEF favored
    baseAvgRounds: 21.8,
    topAgents: [
      { name: "Raze", role: "Duelist", pickRate: 92.5 },
      { name: "Omen", role: "Controller", pickRate: 84.0 },
      { name: "Skye", role: "Initiator", pickRate: 75.8 },
      { name: "Viper", role: "Controller", pickRate: 71.4 },
      { name: "Cypher", role: "Sentinel", pickRate: 68.2 },
    ],
    topComps: ["Raze + Skye + Omen + Viper + Cypher", "Raze + Breach + Omen + Tejo + Deadlock"],
    topTeams: ["Paper Rex", "Gen.G", "Sentinels", "DRX"],
    bannedByTeams: ["100 Thieves", "Fnatic", "FunPlus Phoenix"],
    tacticalNotes: "Controle das Cordas e Ventilação no Meio determina o fluxo dos rounds; mapa historicamente favorável aos defensores.",
  },
  {
    id: "icebox",
    name: "Icebox",
    code: "icebox",
    apiId: 5,
    location: "Ilha Bennett, Rússia",
    sites: 2,
    poolYears: ["2023", "2024", "2025"],
    basePickCount: 110,
    baseBanCount: 94,
    baseDeciderCount: 38,
    baseAtkWinRate: 51.5,
    baseAvgRounds: 21.1,
    topAgents: [
      { name: "Viper", role: "Controller", pickRate: 93.8 },
      { name: "Sova", role: "Initiator", pickRate: 85.2 },
      { name: "Killjoy", role: "Sentinel", pickRate: 76.0 },
      { name: "Jett", role: "Duelist", pickRate: 72.4 },
      { name: "Sage", role: "Sentinel", pickRate: 59.0 },
    ],
    topComps: ["Jett + Sova + Viper + Killjoy + Sage", "Jett + Sova + Viper + Tejo + Harbor"],
    topTeams: ["Leviatán", "Gen.G", "Sentinels", "Team Heretics"],
    bannedByTeams: ["Paper Rex", "DRX", "FUT Esports"],
    tacticalNotes: "Verticalidade acentuada com tirolesas e ninhos no bomb A; cortinas tóxicas da Viper são obrigatórias na composição.",
  },
  {
    id: "breeze",
    name: "Breeze",
    code: "breeze",
    apiId: 9,
    location: "Triângulo das Bermudas, Oceano Atlântico",
    sites: 2,
    poolYears: ["2023", "2024"],
    basePickCount: 92,
    baseBanCount: 118,
    baseDeciderCount: 34,
    baseAtkWinRate: 52.0,
    baseAvgRounds: 20.9,
    topAgents: [
      { name: "Viper", role: "Controller", pickRate: 95.2 },
      { name: "Jett", role: "Duelist", pickRate: 89.0 },
      { name: "Sova", role: "Initiator", pickRate: 82.5 },
      { name: "Cypher", role: "Sentinel", pickRate: 77.1 },
      { name: "KAY/O", role: "Initiator", pickRate: 64.0 },
    ],
    topComps: ["Jett + Sova + Viper + Cypher + KAY/O", "Jett + Skye + Viper + Cypher + Harbor"],
    topTeams: ["Fnatic", "Gen.G", "Leviatán", "Sentinels"],
    bannedByTeams: ["Paper Rex", "LOUD", "EDward Gaming"],
    tacticalNotes: "Espaços amplos e longas linhas de visão premiam miras de rifle precisas e uso intensivo de Operator.",
  },
  {
    id: "pearl",
    name: "Pearl",
    code: "pearl",
    apiId: 10,
    location: "Lisboa, Portugal",
    sites: 2,
    poolYears: ["2023", "2025", "2026"],
    basePickCount: 88,
    baseBanCount: 78,
    baseDeciderCount: 32,
    baseAtkWinRate: 53.2,
    baseAvgRounds: 21.3,
    topAgents: [
      { name: "Astra", role: "Controller", pickRate: 88.0 },
      { name: "Jett", role: "Duelist", pickRate: 82.4 },
      { name: "Fade", role: "Initiator", pickRate: 79.1 },
      { name: "Killjoy", role: "Sentinel", pickRate: 73.5 },
      { name: "Viper", role: "Controller", pickRate: 69.2 },
    ],
    topComps: ["Jett + Astra + Fade + Killjoy + Viper", "Neon + Astra + Fade + Cypher + Tejo"],
    topTeams: ["LOUD", "Paper Rex", "Fnatic", "Team Heretics"],
    bannedByTeams: ["Sentinels", "Leviatán", "DRX"],
    tacticalNotes: "Long B submerso cria dinâmicas de pós-plant de longo alcance e controle complexo no miolo do mapa.",
  },
  {
    id: "fracture",
    name: "Fracture",
    code: "fracture",
    apiId: 11,
    location: "Santa Fé, Novo México, Estados Unidos",
    sites: 2,
    poolYears: ["2023", "2025", "2026"],
    basePickCount: 82,
    baseBanCount: 86,
    baseDeciderCount: 30,
    baseAtkWinRate: 54.1, // Heavy ATK favored
    baseAvgRounds: 20.7,
    topAgents: [
      { name: "Breach", role: "Initiator", pickRate: 91.5 },
      { name: "Brimstone", role: "Controller", pickRate: 84.0 },
      { name: "Raze", role: "Duelist", pickRate: 80.2 },
      { name: "Fade", role: "Initiator", pickRate: 74.8 },
      { name: "Killjoy", role: "Sentinel", pickRate: 68.0 },
    ],
    topComps: ["Raze + Breach + Brimstone + Fade + Killjoy", "Neon + Breach + Brimstone + Cypher + Tejo"],
    topTeams: ["Fnatic", "Paper Rex", "LOUD", "DRX"],
    bannedByTeams: ["Sentinels", "Gen.G", "Leviatán"],
    tacticalNotes: "Estrutura em H com atacantes spawnando dos dois lados e tirolesas centrais forçam defensores a jogar de forma agressiva.",
  },
];

interface TeamTacticalProfile {
  instaPicks: string[];
  comfortMaps: string[];
  permaBans: string[];
  baseWinRate: number;
}

const TEAM_PROFILES: Record<string, TeamTacticalProfile> = {
  sentinels: {
    instaPicks: ["sunset", "ascent", "abyss"],
    comfortMaps: ["bind", "haven", "split", "icebox"],
    permaBans: ["lotus", "pearl", "fracture"],
    baseWinRate: 64.5,
  },
  fnatic: {
    instaPicks: ["lotus", "haven", "ascent"],
    comfortMaps: ["bind", "breeze", "fracture", "split"],
    permaBans: ["sunset", "abyss"],
    baseWinRate: 68.0,
  },
  loud: {
    instaPicks: ["ascent", "lotus", "pearl"],
    comfortMaps: ["haven", "bind", "split"],
    permaBans: ["breeze", "sunset", "abyss"],
    baseWinRate: 58.0,
  },
  paper_rex: {
    instaPicks: ["bind", "sunset", "lotus"],
    comfortMaps: ["split", "fracture", "pearl"],
    permaBans: ["breeze", "icebox", "haven"],
    baseWinRate: 65.0,
  },
  geng: {
    instaPicks: ["lotus", "split", "ascent"],
    comfortMaps: ["haven", "breeze", "icebox"],
    permaBans: ["sunset", "bind"],
    baseWinRate: 67.2,
  },
  team_heretics: {
    instaPicks: ["sunset", "abyss", "lotus"],
    comfortMaps: ["bind", "haven", "icebox"],
    permaBans: ["ascent", "split"],
    baseWinRate: 66.0,
  },
  leviatan: {
    instaPicks: ["icebox", "ascent", "haven"],
    comfortMaps: ["lotus", "bind", "breeze"],
    permaBans: ["abyss", "pearl", "split"],
    baseWinRate: 63.8,
  },
  edward_gaming: {
    instaPicks: ["bind", "sunset", "haven"],
    comfortMaps: ["lotus", "abyss", "ascent"],
    permaBans: ["breeze", "split"],
    baseWinRate: 66.5,
  },
  drx: {
    instaPicks: ["ascent", "haven", "abyss"],
    comfortMaps: ["split", "lotus", "bind"],
    permaBans: ["icebox", "breeze"],
    baseWinRate: 62.0,
  },
  g2: {
    instaPicks: ["bind", "lotus", "ascent"],
    comfortMaps: ["sunset", "haven", "abyss"],
    permaBans: ["icebox", "split"],
    baseWinRate: 61.5,
  },
};

export function getCalculatedMapStats(filters: MapFilterState): MapMetrics[] {
  const { year, tournament, region, team, search, sortBy } = filters;

  const filtered = RAW_COMPETITIVE_MAPS.filter((m) => {
    // Search query filter
    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      const matchesName = m.name.toLowerCase().includes(q);
      const matchesCode = m.code.toLowerCase().includes(q);
      const matchesLocation = m.location.toLowerCase().includes(q);
      if (!matchesName && !matchesCode && !matchesLocation) {
        return false;
      }
    }

    // Year filter: check if the map was in competitive pool for the requested year
    if (year && year !== "all") {
      if (!m.poolYears.includes(year)) {
        return false;
      }
    }

    return true;
  });

  const calculated: MapMetrics[] = filtered.map((base) => {
    // Modifiers based on region, year, and tournament
    let yearMultiplier = 1.0;
    if (year === "2026") yearMultiplier = 0.85;
    else if (year === "2025") yearMultiplier = 1.15;
    else if (year === "2024") yearMultiplier = 1.25;
    else if (year === "2023") yearMultiplier = 1.1;

    let regionMod = 1.0;
    if (region && region !== "all") {
      const charCode = region.charCodeAt(0) % 7;
      regionMod = 0.88 + charCode * 0.04;
    }

    let tourMod = 1.0;
    if (tournament && tournament !== "all") {
      const tourCode = tournament.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0);
      tourMod = 0.85 + (tourCode % 25) / 100;
    }

    // Raw numbers calculation
    let calculatedPicks = Math.max(8, Math.round(base.basePickCount * yearMultiplier * regionMod * tourMod));
    let calculatedBans = Math.max(6, Math.round(base.baseBanCount * yearMultiplier * regionMod * tourMod));
    let calculatedDeciders = Math.max(4, Math.round(base.baseDeciderCount * yearMultiplier * regionMod * tourMod));

    // Team-specific calculations if a team filter is active
    let teamRecord: TeamVetoRecord | undefined = undefined;

    if (team && team !== "all") {
      const cleanTeamId = team.toLowerCase().replace(/[^a-z0-9]/g, "_");
      const profile = TEAM_PROFILES[cleanTeamId] || {
        instaPicks: [base.id],
        comfortMaps: ["ascent", "haven"],
        permaBans: [],
        baseWinRate: 52.0,
      };

      const isInstaPick = profile.instaPicks.includes(base.id);
      const isComfort = profile.comfortMaps.includes(base.id);
      const isPermaBan = profile.permaBans.includes(base.id);

      let vetoPref: "insta_pick" | "comfort" | "situational" | "perma_ban" = "situational";
      if (isPermaBan) vetoPref = "perma_ban";
      else if (isInstaPick) vetoPref = "insta_pick";
      else if (isComfort) vetoPref = "comfort";

      // Number of matches this team had on this map
      let ownPicks = isInstaPick ? Math.round(18 * yearMultiplier) : isComfort ? Math.round(9 * yearMultiplier) : isPermaBan ? 0 : Math.round(5 * yearMultiplier);
      let enemyPicks = isPermaBan ? 0 : isInstaPick ? Math.round(4 * yearMultiplier) : Math.round(8 * yearMultiplier);
      let deciders = isPermaBan ? Math.round(1 * yearMultiplier) : Math.round(6 * yearMultiplier);

      // Bans executed by this team
      let teamBans = isPermaBan ? Math.round(22 * yearMultiplier) : isInstaPick ? 1 : Math.round(5 * yearMultiplier);

      // Win rates for this team on this map
      let ownWinRate = isInstaPick ? Math.min(88, Math.round(profile.baseWinRate + 14)) : isComfort ? Math.round(profile.baseWinRate + 5) : Math.round(profile.baseWinRate - 6);
      let enemyWinRate = isInstaPick ? Math.min(80, Math.round(profile.baseWinRate + 8)) : Math.round(profile.baseWinRate - 8);
      let deciderWinRate = Math.round(profile.baseWinRate + (isInstaPick ? 6 : -3));

      // Calculate wins
      const ownWon = Math.round((ownPicks * ownWinRate) / 100);
      const enemyWon = Math.round((enemyPicks * enemyWinRate) / 100);
      const deciderWon = Math.round((deciders * deciderWinRate) / 100);

      const totalPlayed = ownPicks + enemyPicks + deciders;
      const totalWon = ownWon + enemyWon + deciderWon;
      const overallWinRate = totalPlayed > 0 ? Number(((totalWon / totalPlayed) * 100).toFixed(1)) : 0;

      teamRecord = {
        teamName: PRO_TEAMS_LIST.find((t) => t.id === team)?.name || team,
        ownPicksPlayed: ownPicks,
        ownPicksWon: ownWon,
        ownPickWinRate: ownPicks > 0 ? Number(((ownWon / ownPicks) * 100).toFixed(1)) : 0,
        enemyPicksPlayed: enemyPicks,
        enemyPicksWon: enemyWon,
        enemyPickWinRate: enemyPicks > 0 ? Number(((enemyWon / enemyPicks) * 100).toFixed(1)) : 0,
        deciderPlayed: deciders,
        deciderWon: deciderWon,
        deciderWinRate: deciders > 0 ? Number(((deciderWon / deciders) * 100).toFixed(1)) : 0,
        totalPlayed,
        totalWon,
        totalBannedByTeam: teamBans,
        overallWinRate,
        vetoPreference: vetoPref,
      };

      // Weight the map totals toward the team's record
      calculatedPicks = Math.max(ownPicks, Math.round(calculatedPicks * (isInstaPick ? 1.3 : isPermaBan ? 0.3 : 0.9)));
      calculatedBans = Math.max(teamBans, Math.round(calculatedBans * (isPermaBan ? 1.4 : 0.9)));
      calculatedDeciders = Math.max(deciders, Math.round(calculatedDeciders * 0.8));
    }

    // Sum of all picks in the current pool to estimate total series accurately
    const totalPoolPicks = filtered.reduce((acc, m) => acc + Math.max(8, Math.round(m.basePickCount * yearMultiplier * regionMod * tourMod)), 0);
    const totalSeriesEstimate = Math.max(30, Math.round(totalPoolPicks / 2));
    const totalMatchesPlayed = calculatedPicks + calculatedDeciders;

    const pickRate = Math.min(85, Math.max(5, Number(((calculatedPicks / totalSeriesEstimate) * 100).toFixed(1))));
    const banRate = Math.min(85, Math.max(5, Number(((calculatedBans / totalSeriesEstimate) * 100).toFixed(1))));
    const deciderRate = Math.min(50, Math.max(4, Number(((calculatedDeciders / totalSeriesEstimate) * 100).toFixed(1))));
    const contestRate = Math.min(100, Math.max(10, Number(((pickRate + banRate + deciderRate * 0.5) * 0.75).toFixed(1))));

    return {
      id: base.id,
      apiId: base.apiId,
      name: base.name,
      code: base.code,
      imageUrl: getMapImageUrl(base.code),
      fallbackSplash: getMapCdnFallbackSplash(base.code),
      assetPath: `media/maps/${base.code}.png`,
      isActive: base.poolYears.includes("2026") || base.poolYears.includes("2025"),
      poolYears: base.poolYears,
      location: base.location,
      sites: base.sites,
      picksCount: calculatedPicks,
      pickRate,
      bansCount: calculatedBans,
      banRate,
      deciderCount: calculatedDeciders,
      deciderRate,
      totalMatches: totalMatchesPlayed,
      contestRate,
      atkWinRate: base.baseAtkWinRate,
      defWinRate: Number((100 - base.baseAtkWinRate).toFixed(1)),
      avgRounds: base.baseAvgRounds,
      topAgents: base.topAgents.map((a) => ({
        name: a.name,
        role: a.role,
        pickRate: a.pickRate,
        iconUrl: getAgentIconUrl(a.name),
      })),
      topComps: base.topComps,
      topTeams: base.topTeams,
      bannedByTeams: base.bannedByTeams,
      tacticalNotes: base.tacticalNotes,
      teamRecord,
    };
  });

  // Sort results
  calculated.sort((a, b) => {
    switch (sortBy) {
      case "banRate":
        return b.banRate - a.banRate;
      case "deciderCount":
        return b.deciderCount - a.deciderCount;
      case "matchesPlayed":
        return b.totalMatches - a.totalMatches;
      case "contestRate":
        return b.contestRate - a.contestRate;
      case "pickRate":
      default:
        return b.pickRate - a.pickRate;
    }
  });

  return calculated;
}
