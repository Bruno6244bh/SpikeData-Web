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
  isVctTier1?: boolean;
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
  isTier1?: boolean;
  isVctTier1?: boolean;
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
  /** true quando a resposta já traz todos os jogadores (API sem as rotas core/rest). */
  isComplete?: boolean;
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

export type FreeDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXTREME";

export type GameMode = "DAILY" | "FREE" | "NORMAL" | "HARD" | "ORGS_ONLY" | "CUSTOM";

export interface ValoGridFreeBoardResponse {
  difficulty: FreeDifficulty;
  seed: string;
  rowIds: string[];
  colIds: string[];
}

export interface CellState {
  row: number;
  col: number;
  guessedPlayer: ValoGridPlayer | null;
  status: "EMPTY" | "CORRECT" | "REVEALED";
  rarityScore: number;
  isRarePick?: boolean;
  validCount: number;
}

export interface GeneratedBoard {
  seed: string;
  mode: GameMode;
  difficulty?: FreeDifficulty;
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

export type GuessFreeDifficulty = "NORMAL" | "EXTREME";

export interface GuessCandidate {
  id: number;
  name: string;
  /** Secondary search text: a player's real name or an org's tag. */
  detail?: string | null;
  /** Player photo or team logo. Absent on an API that predates it. */
  imageUrl?: string | null;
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

export interface GuessTitle {
  category: "champions" | "masters" | "regionals";
  name: string;
  year?: number | null;
  team?: string | null;
}

export interface GuessTeamStint {
  name: string;
  logoUrl?: string | null;
  firstYear?: number | null;
  lastYear?: number | null;
}

export interface GuessRevealed {
  id: number;
  name: string;
  detail?: string | null;
  imageUrl?: string | null;
  /** Player dossier; only the player game fills these. */
  country?: string | null;
  role?: string | null;
  titles?: GuessTitle[];
  teams?: GuessTeamStint[];
}

export interface GuessResultResponse {
  correct: boolean;
  pointsAwarded?: number;
  guess: GuessEntry;
  revealedAnswer?: GuessRevealed | null;
}

// ── Guess by Career ────────────────────────────────────────────────────────

export interface GuessCareerOrg {
  id: number;
  name: string;
  tag?: string | null;
  logoUrl?: string | null;
}

export interface GuessCareerDailyResponse {
  challengeId: string;
  date: string;
  maxTries: number;
  orgs: GuessCareerOrg[];
  candidates: GuessCandidate[];
}

export interface GuessCareerHints {
  tournament?: string | null;
  tournamentIsTitle?: boolean | null;
  country?: string | null;
  countryCode?: string | null;
  mostPlayedAgent?: string | null;
}

export interface GuessCareerResultResponse {
  correct: boolean;
  pointsAwarded: number;
  guess: GuessCandidate;
  hints: GuessCareerHints;
  revealedAnswer?: GuessRevealed | null;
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

export interface PickemTournamentSummary {
  id: number;
  name: string;
  region: string;
  year: number;
  logoUrl?: string | null;
  status: "ongoing" | "upcoming" | "completed";
  matchesCount: number;
  completedMatchesCount: number;
  openMatchesCount: number;
  activeStageName?: string | null;
}

export interface PickemTournamentsResponse {
  tournaments: PickemTournamentSummary[];
}

export interface PickemStage {
  id: number;
  name: string;
  phaseKey?: "play_in" | "groups" | "playoffs";
  type?: string | null;
  sortOrder: number;
  isPlayoffs: boolean;
  isActivePhase: boolean;
}

export interface PickemGroupStanding {
  rank: number;
  teamId: number;
  teamName: string;
  teamTag?: string | null;
  teamLogoUrl?: string | null;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  mapsWon: number;
  mapsLost: number;
  roundDifferential: number;
  points: number;
  isAdvanced: boolean;
  advancementDest?: string | null;
}

export interface PickemGroup {
  id: number;
  stageId: number;
  stageName?: string | null;
  name: string;
  sequence: number;
  standings: PickemGroupStanding[];
}

export type PickemLockReason =
  | "completed"
  | "ongoing"
  | "started"
  | "tbd"
  | "future_phase"
  | null;

export interface PickemMatchDetail {
  id: number;
  stageId: number;
  stageName?: string | null;
  groupId?: number | null;
  groupName?: string | null;
  status: string;
  bestOf: number;
  scheduledAt?: string | null;
  bracketType?: string | null;
  roundName?: string | null;
  roundOrder?: number | null;
  bracketPosition?: number | null;
  winnerNextMatchId?: number | null;
  loserNextMatchId?: number | null;
  teamA?: PickemTeam | null;
  teamB?: PickemTeam | null;
  scoreTeamA: number;
  scoreTeamB: number;
  winnerTeamId?: number | null;
  isPickable: boolean;
  lockReason?: PickemLockReason;
}

export interface PickemTournamentDetailResponse {
  id: number;
  name: string;
  region: string;
  year: number;
  logoUrl?: string | null;
  status: "ongoing" | "upcoming" | "completed";
  activeStageId?: number | null;
  activeStageName?: string | null;
  stages: PickemStage[];
  groups: PickemGroup[];
  matches: PickemMatchDetail[];
}

export interface PickemPickSaveRequest {
  predictedScoreA: number;
  predictedScoreB: number;
  predictedTeamAId?: number | null;
  predictedTeamBId?: number | null;
}

export interface PickemBulkPickItem {
  matchId: number;
  predictedScoreA: number;
  predictedScoreB: number;
  predictedTeamAId?: number | null;
  predictedTeamBId?: number | null;
}

export interface PickemBulkSaveRequest {
  picks: PickemBulkPickItem[];
  deletedMatchIds: number[];
}

export interface PickemUserPick {
  matchId: number;
  tournamentId: number;
  predictedWinnerTeamId: number;
  predictedScoreA: number;
  predictedScoreB: number;
  winnerCorrect?: boolean | null;
  scoreCorrect?: boolean | null;
  pointsAwarded: number;
  updatedAt: string;
}

export interface PickemMyPicksResponse {
  tournamentId: number;
  totalPoints: number;
  winnerHits: number;
  exactScoreHits: number;
  totalPicks: number;
  picks: PickemUserPick[];
}

export interface PickemLeaderboardEntry {
  rank: number;
  userId: number;
  nickname: string;
  avatarUrl?: string | null;
  totalPoints: number;
  winnerHits: number;
  exactScoreHits: number;
  totalPicks: number;
}

export interface PickemLeaderboardResponse {
  tournamentId?: number | null;
  entries: PickemLeaderboardEntry[];
}

export interface PickemLeague {
  id: number;
  name: string;
  code: string;
  ownerUserId: number;
  ownerNickname: string;
  isOwner: boolean;
  membersCount: number;
  createdAt: string;
}

export interface PickemMyLeagueResponse {
  hasLeague: boolean;
  league?: PickemLeague | null;
  leagues?: PickemLeague[];
  maxLeagues?: number;
  canCreate?: boolean;
  canJoin?: boolean;
  tournamentId?: number | null;
  leaderboard: PickemLeaderboardEntry[];
}

// ── Fantasy ────────────────────────────────────────────────────────────────

export type FantasySlotName = "Duelist" | "Initiator" | "Controller" | "Sentinel" | "Flex";

export interface FantasyPlayer {
  id: number;
  ign: string;
  realName?: string | null;
  teamId?: number | null;
  teamName?: string | null;
  teamTag?: string | null;
  role: string;
  country?: string | null;
  photoUrl?: string | null;
  avgAcs: number;
  avgKd: number;
  avgRating: number;
  playsThisWeek: boolean;
}

export interface FantasyPoolResponse {
  players: FantasyPlayer[];
  weekId: number;
  weekCode: string;
}

export interface FantasyWeekMatch {
  id: number;
  tournamentName?: string | null;
  stageName?: string | null;
  status: string;
  bestOf: number;
  scheduledAt?: string | null;
  teamATag?: string | null;
  teamAName?: string | null;
  teamBTag?: string | null;
  teamBName?: string | null;
  scoreTeamA: number;
  scoreTeamB: number;
}

export interface FantasyWeek {
  id: number;
  code: string;
  title: string;
  status: string;
  opensAt: string;
  locksAt: string;
  endsAt: string;
  isLocked: boolean;
  matchesCount: number;
  matches: FantasyWeekMatch[];
}

export interface FantasyRosterSaveRequest {
  duelistPlayerId: number;
  initiatorPlayerId: number;
  controllerPlayerId: number;
  sentinelPlayerId: number;
  flexPlayerId: number;
  captainPlayerId: number;
}

export interface FantasySlotScore {
  slot: FantasySlotName;
  player: FantasyPlayer;
  isCaptain: boolean;
  matchesPlayed: number;
  mapsPlayed: number;
  weekRating?: number | null;
  basePoints: number;
  effectivePoints: number;
  breakdown: Array<Record<string, unknown>>;
}

export interface FantasyMyRosterResponse {
  week: FantasyWeek;
  hasRoster: boolean;
  isLocked: boolean;
  lockedAt?: string | null;
  totalPoints: number;
  captainPlayerId?: number | null;
  slots: FantasySlotScore[];
}

export interface FantasyLeaderboardEntry {
  rank: number;
  userId: number;
  nickname: string;
  avatarUrl?: string | null;
  totalPoints: number;
  isLocked: boolean;
  captainIgn?: string | null;
}

export interface FantasyLeaderboardResponse {
  scope: "week" | "season";
  weekId?: number | null;
  weekCode?: string | null;
  entries: FantasyLeaderboardEntry[];
}

export interface FantasyHistoryEntry {
  weekId: number;
  weekCode: string;
  weekTitle: string;
  weekStatus: string;
  isLocked: boolean;
  totalPoints: number;
  captainIgn?: string | null;
  players: string[];
}

export interface FantasyHistoryResponse {
  entries: FantasyHistoryEntry[];
}

export interface FantasyLeagueMember {
  userId: number;
  nickname: string;
  avatarUrl?: string | null;
  role: "owner" | "member";
  joinedAt: string;
}

export interface FantasyLeague {
  id: number;
  name: string;
  inviteCode: string;
  ownerUserId: number;
  myRole: "owner" | "member";
  membersCount: number;
  members: FantasyLeagueMember[];
}

export interface FantasyMyLeagueStatus {
  inLeague: boolean;
  league?: FantasyLeague | null;
  leagues?: FantasyLeague[];
  maxLeagues?: number;
  canCreate?: boolean;
  canJoin?: boolean;
}

export interface DailyGamesLeaderboardEntry {
  rank: number;
  userId: number;
  nickname: string;
  avatarUrl?: string | null;
  totalPoints: number;
  valogridPoints: number;
  guessPlayerPoints: number;
  guessOrgPoints: number;
  guessCareerPoints: number;
  gamesCompleted: number;
  wins: number;
}

export interface DailyGamesLeaderboardResponse {
  scope: "week" | "season";
  weekCode?: string | null;
  weekStart?: string | null;
  weekEnd?: string | null;
  entries: DailyGamesLeaderboardEntry[];
}
