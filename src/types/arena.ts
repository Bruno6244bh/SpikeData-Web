export type RegionId = "AMERICAS" | "EMEA" | "PACIFIC" | "CN";

export type RoleId = "Duelista" | "Controlador" | "Iniciador" | "Sentinela" | "Flex";

export type OrgEligibility = "MASTERS_21_22" | "FRANCHISE" | "ASCENSION" | "BOTH";

export type AchievementId =
  | "CHAMPIONS_WINNER"
  | "MASTERS_WINNER"
  | "REGIONAL_WINNER"
  | "ASCENSION_WINNER"
  | "INTL_FINALIST"
  | "MVP_INTL";

export interface ValoGridOrganization {
  id: string;
  name: string;
  shortName: string;
  region: RegionId;
  eligibility?: OrgEligibility;
  color: string;
  accentColor: string;
  yearsLabel?: string;
  notableNote?: string;
  logoUrl?: string | null;
}

export interface ValoGridPlayer {
  id: string;
  handle: string;
  realName: string;
  nationality: string;
  countryCode: string;
  orgs: string[];
  regions: RegionId[];
  roles: RoleId[];
  isIGL: boolean;
  signatureAgents: string[];
  achievements: AchievementId[];
  intlTitlesCount: number;
  championsYears: number[];
  playedIn2021: boolean;
  debutEra: "PRE_FRANCHISE" | "FRANCHISE";
  priorEsport?: "CS" | "OVERWATCH" | null;
  notableTeammates: string[];
  stats: {
    acs: number;
    kd: number;
    hs: number;
  };
  photoUrl?: string | null;
}

export interface ValoGridPoolResponse {
  players: ValoGridPlayer[];
  orgs: ValoGridOrganization[];
  totalPlayers: number;
  totalOrgs: number;
}

export type CategoryFamily =
  | "ORG"
  | "NATIONALITY"
  | "REGION"
  | "ROLE"
  | "IGL"
  | "AGENT"
  | "CHAMPIONS_WIN"
  | "MASTERS_WIN"
  | "ASCENSION_REGIONAL_WIN"
  | "INTL_FINALIST"
  | "MULTI_CHAMPION"
  | "MVP"
  | "TEAMMATE"
  | "VETERAN_2021"
  | "ROOKIE_FRANCHISE"
  | "JOURNEYMAN_3ORGS"
  | "CHAMPIONS_3X"
  | "PRIOR_ESPORT";

export interface LegendCategory {
  id: string;
  family: CategoryFamily;
  title: string;
  subtitle: string;
  tagLabel: string;
  badgeText: string;
  accentColor: string;
  orgId?: string;
  countryCode?: string;
  roleId?: RoleId;
  agentRole?: RoleId;
  allowSameFamilyIntersection: boolean;
  mutuallyExclusiveFamilies?: CategoryFamily[];
  match: (player: ValoGridPlayer) => boolean;
}

export type GameMode = "DAILY" | "NORMAL" | "HARD" | "ORGS_ONLY" | "CUSTOM";

export interface CellState {
  row: number;
  col: number;
  guessedPlayer: ValoGridPlayer | null;
  status: "EMPTY" | "CORRECT" | "REVEALED";
  rarityScore: number;
  validCount: number;
}

export interface GeneratedBoard {
  seed: string;
  mode: GameMode;
  rows: [LegendCategory, LegendCategory, LegendCategory];
  cols: [LegendCategory, LegendCategory, LegendCategory];
  validPlayersByCell: ValoGridPlayer[][][];
  totalPossibleCombinations: number;
}

export interface BingoLine {
  id: string;
  label: string;
  cells: [number, number][];
}

// ── Guess Player ───────────────────────────────────────────────────────────

export interface GuessPlayerCandidate {
  id: number;
  ign: string;
  realName?: string | null;
}

export interface GuessPlayerDailyResponse {
  challengeId: string;
  date: string;
  hints: {
    role: string;
    teamName?: string | null;
    teamTag?: string | null;
    country?: string | null;
    acs?: number | null;
    kd?: number | null;
    hs?: number | null;
    signatureAgent?: string | null;
    photoUrl?: string | null;
  };
  candidates: GuessPlayerCandidate[];
}

export interface GuessPlayerResultResponse {
  correct: boolean;
  revealedPlayer?: {
    id: number;
    ign: string;
    realName?: string | null;
    country?: string | null;
    teamTag?: string | null;
    photoUrl?: string | null;
  } | null;
}

// ── Guess Org ──────────────────────────────────────────────────────────────

export interface GuessOrgCandidate {
  id: number;
  name: string;
  tag?: string | null;
}

export interface GuessOrgDailyResponse {
  challengeId: string;
  date: string;
  hints: {
    region?: string | null;
    country?: string | null;
    rosterHandles: string[];
    titlesCount: number;
    logoUrl?: string | null;
  };
  candidates: GuessOrgCandidate[];
}

export interface GuessOrgResultResponse {
  correct: boolean;
  revealedOrg?: {
    id: number;
    name: string;
    tag?: string | null;
    region?: string | null;
    logoUrl?: string | null;
  } | null;
}

// ── Pick'em ────────────────────────────────────────────────────────────────

export interface PickemTeam {
  id: number;
  name: string;
  tag?: string | null;
  logoUrl?: string | null;
}

export interface PickemMatch {
  id: number;
  tournamentName?: string | null;
  stageName?: string | null;
  status: string;
  bestOf: number;
  scheduledAt?: string | null;
  teamA?: PickemTeam | null;
  teamB?: PickemTeam | null;
  scoreTeamA: number;
  scoreTeamB: number;
  winnerTeamId?: number | null;
}

export interface PickemMatchesResponse {
  matches: PickemMatch[];
}

// ── Fantasy ────────────────────────────────────────────────────────────────

export interface FantasyPlayer {
  id: number;
  ign: string;
  realName?: string | null;
  teamName?: string | null;
  teamTag?: string | null;
  role: string;
  country?: string | null;
  photoUrl?: string | null;
  salary: number;
  avgAcs: number;
  avgKd: number;
  avgRating: number;
}

export interface FantasyPoolResponse {
  players: FantasyPlayer[];
  budget: number;
}
