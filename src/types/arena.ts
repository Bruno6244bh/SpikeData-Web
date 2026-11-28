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
  isFallback?: boolean;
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
  | "CHAMPIONS_3X";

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

// ── Guess Player / Guess Org (shared shape) ────────────────────────────────

export interface GuessCandidate {
  id: number;
  name: string;
  /** Secondary search text: a player's real name or an org's tag. */
  detail?: string | null;
}

export interface GuessDailyResponse {
  challengeId: string;
  date: string;
  maxTries: number;
  candidates: GuessCandidate[];
}

export type GuessAttributeKey =
  | "region"
  | "country"
  | "team"
  | "role"
  | "regionals"
  | "masters"
  | "champions";

/** "higher" / "lower": the answer's number is above / below the guessed one. */
export type GuessAttributeStatus = "match" | "miss" | "higher" | "lower";

export interface GuessAttribute {
  key: GuessAttributeKey;
  value?: string | number | null;
  status: GuessAttributeStatus;
}

export interface GuessEntry {
  id: number;
  name: string;
  detail?: string | null;
  tag?: string | null;
  attributes: GuessAttribute[];
}

export interface GuessRevealed {
  id: number;
  name: string;
  detail?: string | null;
  imageUrl?: string | null;
}

export interface GuessResultResponse {
  correct: boolean;
  guess: GuessEntry;
  revealedAnswer?: GuessRevealed | null;
}


  id: number;
  name: string;
  tag?: string | null;
  logoUrl?: string | null;
}

  id: number;
  tournamentName?: string | null;
  stageName?: string | null;
  status: string;
  bestOf: number;
  scheduledAt?: string | null;
  scoreTeamA: number;
  scoreTeamB: number;
  winnerTeamId?: number | null;
}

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
// ── Guess by Career ────────────────────────────────────────────────────────
export interface GuessCareerOrg {
export interface GuessCareerDailyResponse {
  orgs: GuessCareerOrg[];
export interface GuessCareerHints {
export interface GuessCareerResultResponse {
  hints: GuessCareerHints;
// ── Pick'em ────────────────────────────────────────────────────────────────
export interface PickemTeam {
export interface PickemMatch {
  teamA?: PickemTeam | null;
  teamB?: PickemTeam | null;
export interface PickemMatchesResponse {
  matches: PickemMatch[];
export interface PickemTournamentSummary {
export interface PickemTournamentsResponse {
  tournaments: PickemTournamentSummary[];
export interface PickemStage {
export interface PickemGroupStanding {
export interface PickemGroup {
  standings: PickemGroupStanding[];
export type PickemLockReason =
export interface PickemMatchDetail {
  teamA?: PickemTeam | null;
  teamB?: PickemTeam | null;
  lockReason?: PickemLockReason;
export interface PickemTournamentDetailResponse {
  stages: PickemStage[];
  groups: PickemGroup[];
  matches: PickemMatchDetail[];
export interface PickemPickSaveRequest {
export interface PickemUserPick {
export interface PickemMyPicksResponse {
  picks: PickemUserPick[];
export interface PickemLeaderboardEntry {
export interface PickemLeaderboardResponse {
  entries: PickemLeaderboardEntry[];
export interface PickemLeague {
export interface PickemMyLeagueResponse {
  league?: PickemLeague | null;
  leaderboard: PickemLeaderboardEntry[];
