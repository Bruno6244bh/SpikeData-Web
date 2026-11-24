export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages?: number;
  total_pages?: number;
}

export interface TeamInfo {
  id: number;
  name: string;
  tag: string | null;
  vlr_id: string | null;
  logo_url?: string | null;
  logo_path?: string | null;
}

export interface TeamResponse {
  id: number;
  name: string;
  tag: string | null;
  logo_url: string | null;
  country: string | null;
  vlr_id?: string | null;
  vlr_url?: string | null;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface PlayerInfo {
  id: number;
  name?: string;
  ign?: string;
  real_name: string | null;
  country: string | null;
  photo_url: string | null;
  vlr_id: string | null;
}

export interface WeeklyPlayerStats {
  avg_kd: number | null;
  avg_acs: number | null;
  avg_hs_percent: number | null;
  avg_rating?: number | null;
  avg_rating_3?: number | null;
  regularized_rating_3?: number | null;
  maps_won: number;
  clutches: number;
  clutches_1v1?: number;
  clutches_1v2?: number;
  clutches_1v3?: number;
  clutches_1v4?: number;
  clutches_1v5?: number;
  multi_kills_2k: number;
  multi_kills_3k: number;
  multi_kills_4k: number;
  multi_kills_5k?: number;
}

export interface WeeklyPlayerOfTheWeekResponse {
  week_start: string;
  week_end: string;
  player: PlayerInfo;
  team: TeamInfo | null;
  stats: WeeklyPlayerStats;
}

export interface PlayerResponse {
  id: number;
  ign: string;
  real_name: string | null;
  country: string | null;
  birthday: string | null;
  photo_url: string | null;
  vlr_url: string | null;
  vlr_id: string | null;
  is_active: boolean;
  created_at: string;
}

export interface TournamentResponse {
  id: number;
  name: string;
  region: string | null;
  is_tracked: boolean;
  vlr_url: string | null;
  vlr_id: string | null;
  year: number | null;
  logo_url: string | null;
  last_scraped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchMapScore {
  id?: number;
  map_order?: number;
  map_name: string;
  map_code?: string;
  map_image_url?: string | null;
  score_team_a: number;
  score_team_b: number;
  winner_team_id?: number | null;
  score_team_a_t?: number | null;
  score_team_a_ct?: number | null;
  score_team_b_t?: number | null;
  score_team_b_ct?: number | null;
}

export interface MatchTournament {
  id: number;
  name: string;
  region?: string | null;
  year?: number | null;
  logo_url?: string | null;
}

export interface MatchStage {
  id: number;
  name: string;
  type?: string | null;
}

export interface MatchResponse {
  id: number;
  stage_id?: number;
  team_a_id?: number | null;
  team_b_id?: number | null;
  team_a: TeamResponse | null;
  team_b: TeamResponse | null;
  winner_team_id?: number | null;
  score_team_a: number;
  score_team_b: number;
  best_of: number;
  status: "completed" | "upcoming" | "ongoing" | string;
  scheduled_at: string | null;
  started_at?: string | null;
  completed_at?: string | null;
  day_of_week?: string | null;
  tournament?: MatchTournament | null;
  tournament_name?: string | null;
  stage?: MatchStage | null;
  stage_name?: string | null;
  maps?: MatchMapScore[];
  vlr_url?: string | null;
  vlr_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface AgentInfo {
  id: number;
  name: string;
  role: string;
  icon_url: string | null;
}

export interface AgentResponse {
  id: number;
  name: string;
  role: string;
  icon_url: string | null;
  is_active?: boolean;
}

export interface MapResponse {
  id: number;
  name: string;
  code: string | null;
  image_url?: string | null;
  image_path?: string | null;
  splash_url?: string | null;
  is_active?: boolean;
  added_date?: string | null;
  removed_date?: string | null;
}

export interface AgentStatsItem {
  id: number;
  agent_id: string;
  name: string;
  role: string;
  role_pt?: string | null;
  icon_url?: string | null;
  portrait_url?: string | null;
  pick_rate: number;
  win_rate: number;
  total_matches: number;
  kd_ratio: number;
  acs: number;
  kills_per_round: number;
  first_kills_per_round: number;
  kast_percent: number;
  clutch_percent: number;
  atk_win_rate: number;
  def_win_rate: number;
  most_played_map: string;
  agentId?: string;
  rolePt?: string | null;
  iconUrl?: string | null;
  portraitUrl?: string | null;
  pickRate?: number;
  winRate?: number;
  totalMatches?: number;
  kdRatio?: number;
  killsPerRound?: number;
  firstKillsPerRound?: number;
  kastPercent?: number;
  clutchPercent?: number;
  atkWinRate?: number;
  defWinRate?: number;
  mostPlayedMap?: string;
}

export interface AgentStatsListResponse {
  items: AgentStatsItem[];
  total: number;
}

export function getApiAssetUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const baseUrl = import.meta.env.VITE_API_URL || "";
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
}

export interface PlayerAggregatedStatsResponse {
  player_id: number;
  player: PlayerInfo;
  maps_played: number;
  rounds_played: number;
  avg_rating: number | null;
  avg_acs: number | null;
  avg_kills: number | null;
  avg_deaths: number | null;
  avg_assists: number | null;
  avg_kd_ratio: number | null;
  avg_kast_percent: number | null;
  avg_adr: number | null;
  avg_hs_percent: number | null;
  avg_first_kills: number | null;
  avg_first_deaths: number | null;
  total_kills: number;
  total_deaths: number;
  total_first_kills: number;
  total_clutches_won: number;
  total_multi_kills_2k: number;
  total_multi_kills_3k: number;
  total_multi_kills_4k: number;
  total_multi_kills_5k: number;
}

export interface PlayerMapStatsResponse {
  id: number;
  player_id: number;
  player: PlayerInfo;
  team_id: number | null;
  team: TeamInfo | null;
  agent_id: number;
  agent: AgentInfo;
  rating: string | null;
  acs: number | null;
  kills: number;
  deaths: number;
  assists: number;
  kd_ratio: string | null;
  kd_diff: number | null;
  kast_percent: string | null;
  adr: string | null;
  hs_percent: string | null;
  first_kills: number;
  first_deaths: number;
  fk_diff: number | null;
  rounds_played: number | null;
  clutches_won?: number;
  clutches_1v1?: number;
  clutches_1v2?: number;
  clutches_1v3?: number;
  clutches_1v4?: number;
  clutches_1v5?: number;
  multi_kills_2k?: number;
  multi_kills_3k?: number;
  multi_kills_4k?: number;
  multi_kills_5k?: number;
  created_at: string;
  updated_at: string;
}

export interface MapInfo {
  id: number;
  name: string;
  code: string | null;
}

export interface WeeklyPlayerStats {
  avg_kd: number | null;
  avg_acs: number | null;
  avg_hs_percent: number | null;
  avg_rating?: number | null;
  avg_rating_3?: number | null;
  regularized_rating_3?: number | null;
  maps_won: number;
  clutches: number;
  clutches_1v1?: number;
  clutches_1v2?: number;
  clutches_1v3?: number;
  clutches_1v4?: number;
  clutches_1v5?: number;
  multi_kills_2k: number;
  multi_kills_3k: number;
  multi_kills_4k: number;
  multi_kills_5k?: number;
}

export interface WeeklyPlayerOfTheWeekResponse {
  week_start: string;
  week_end: string;
  player: PlayerInfo;
  team: TeamInfo | null;
  stats: WeeklyPlayerStats;
}

export interface WeeklyMostPlayedMap {
  map: MapInfo;
  times_played: number;
  pick_rate: number;
}

export interface WeeklyMostPlayedAgent {
  agent: AgentInfo;
  times_picked: number;
  pick_rate: number;
}

export interface WeeklyMostPlayedResponse {
  week_start: string;
  week_end: string;
  total_matches: number;
  total_maps: number;
  most_played_map: WeeklyMostPlayedMap | null;
  most_played_agent: WeeklyMostPlayedAgent | null;
}

export interface CompositionAgentInfo {
  id: number;
  name: string;
  role: string;
  icon_url?: string | null;
  portrait_url?: string | null;
}

export interface TeamCompositionResponse {
  id: string;
  name: string;
  agent_ids: number[];
  agents: CompositionAgentInfo[];
  matches_played: number;
  wins: number;
  win_rate: number;
  pick_rate: number;
  rounds_won: number;
  rounds_lost: number;
  round_diff: number;
  atk_win_rate: number;
  def_win_rate: number;
  best_map: string;
  top_teams: string[];
  archetype: string;
}

export interface CompositionStatsSummary {
  total_comps: number;
  avg_pick_rate: string;
  avg_win_rate: string;
  highest_win_comp: TeamCompositionResponse | null;
}

export interface CompositionMapBreakdown {
  map: string;
  map_code: string | null;
  uses: number;
  wins: number;
  win_rate: number;
}

export interface CompositionAppearance {
  match_id: number;
  match_map_id: number;
  date: string | null;
  tournament_name: string | null;
  stage_name: string | null;
  team: string;
  opponent: string;
  map: string;
  score: string;
  score_team: number;
  score_opponent: number;
  won: boolean;
  team_side: string;
}

export interface CompositionDetailResponse {
  id: string;
  name: string;
  agent_ids: number[];
  agents: CompositionAgentInfo[];
  maps: CompositionMapBreakdown[];
  recent_appearances: CompositionAppearance[];
  total_uses: number;
  total_wins: number;
  win_rate: number;
  truncated: boolean;
}

export interface CompositionsListResponse {
  items: TeamCompositionResponse[];
  summary: CompositionStatsSummary;
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export type ChangeType = "Buff" | "Nerf" | "Rework" | "Adjustment";

export interface AgentPatchNoteResponse {
  id: number;
  patch: string;
  date: string | null;
  agent: string;
  ability: string | null;
  property: string | null;
  before: string | null;
  after: string | null;
  unit: string | null;
  change_type: ChangeType;
  original_text: string;
  created_at?: string | null;
}

export interface PlayerTrophyResponse {
  id: number | string;
  tournament_id: number | null;
  tournament_name: string;
  event_tier: string;
  category: string | null;
  placement: number;
  year: number | null;
  region: string | null;
  team_id: number | null;
  team_name: string | null;
  team_tag: string | null;
  team_logo: string | null;
  match_id: number | null;
}

export interface AgentPickRateHistoryAgent {
  agent: AgentInfo;
  picks: number;
  maps_present: number;
  pick_rate: number;
  win_rate: number;
}

export interface AgentPickRateHistoryPatch {
  patch: string;
  date: string | null;
  total_maps: number;
  agents: AgentPickRateHistoryAgent[];
}

export interface AgentPickRateHistoryResponse {
  agent_filter: string;
  patches: AgentPickRateHistoryPatch[];
}

export interface PatchSummaryResponse {
  patch: string;
  date: string | null;
  total_changes: number;
  buffs: number;
  nerfs: number;
  reworks: number;
  adjustments: number;
  agents: string[];
}

export interface PatchFiltersState {
  patch: string;
  agent: string;
  changeType: "all" | ChangeType;
  search: string;
  page: number;
  pageSize: number;
}

export interface AgentBreakdownItem {
  agent: AgentInfo;
  maps_played: number;
  avg_rating?: number | null;
  avg_rating_3?: number | null;
  avg_acs?: number | null;
  avg_kills?: number | null;
  avg_kd_ratio?: number | null;
  avg_adr?: number | null;
  total_kills: number;
  win_rate?: number;
}

export type PlayerDetailResponse = PlayerResponse;

export interface PlayerDetailedStatsResponse extends PlayerAggregatedStatsResponse {
  avg_rating_3?: number | null;
  agent_breakdown?: AgentBreakdownItem[];
}

export interface PlayerTransferItem {
  id: number;
  player_id: number;
  from_team_id?: number | null;
  from_team?: TeamResponse | null;
  to_team_id?: number | null;
  to_team?: TeamResponse | null;
  transfer_date: string | null;
  transfer_type: "transfer" | "free_agent" | "benched" | "loan" | string | null;
  source_url?: string | null;
  vlr_id?: string | null;
}

export interface PlayerTrophy {
  id: string;
  tournament_name: string;
  event_tier: "champions" | "masters" | "regional" | "kickoff" | "challengers";
  placement: 1 | 2 | 3;
  year: number;
  team_name: string;
  team_tag?: string;
  team_logo?: string | null;
}

export interface PlayerHardwareSettings {
  mouse: {
    dpi: number;
    hz: number;
    sensitivity: number;
    edpi: number;
    zoomSensitivity?: number;
    windowsSensitivity?: number;
    model: string;
  };
  crosshair: {
    code: string;
    previewColor?: string;
  };
  monitor: {
    resolution: string;
    refreshRate: string;
    scaling?: string;
    model: string;
  };
  peripherals: {
    keyboard: string;
    headset: string;
    mousepad: string;
  };
}

export interface PlayerMatchMapDetail {
  map_name: string;
  score_team: number;
  score_opponent: number;
  agent: {
    name: string;
    icon_url?: string;
  };
  kills: number;
  deaths: number;
  assists: number;
  rating: number;
  acs: number;
  kd_ratio: number;
  adr: number;
  hs_percent: number;
  first_kills: number;
  fk_diff?: number;
  clutches: number;
}

export interface PlayerMatchCardData {
  match_id: number | string;
  tournament_name: string;
  stage_name?: string;
  date: string;
  status: "completed" | "upcoming";
  team?: {
    id: number;
    name: string;
    tag?: string;
    logo_url?: string | null;
  };
  opponent: {
    id: number;
    name: string;
    tag?: string;
    logo_url?: string | null;
  };
  result?: "win" | "loss";
  score_team?: number;
  score_opponent?: number;
  avg_rating?: number;
  avg_acs?: number;
  avg_kd?: number;
  avg_adr?: number;
  avg_hs?: number;
  maps: PlayerMatchMapDetail[];
}

export interface PlayerTeammate {
  id: number | string;
  ign: string;
  real_name?: string;
  role?: string;
  photo_url?: string | null;
  country?: string | null;
}

export interface PlayerDetailedProfile {
  id: number;
  ign: string;
  real_name: string | null;
  country: string | null;
  birthday: string | null;
  photo_url: string | null;
  vlr_url: string | null;
  vlr_id: string | null;
  is_active: boolean;
  role: string;
  current_team: {
    id?: number;
    name: string;
    tag: string;
    logo_url: string | null;
    region: string;
    joined_at?: string;
  } | null;
  socials?: {
    twitter?: string;
    twitch?: string;
    youtube?: string;
    instagram?: string;
  };
  teammates?: PlayerTeammate[];
}

export interface PlayerRankingItem {
  id: number;
  vlr_id: string;
  ign: string;
  real_name: string | null;
  country: string | null;
  photo_url: string | null;
  team: {
    name: string;
    tag: string;
    logo_url: string | null;
    region: string;
  } | null;
  role: string;
  rating: number;
  acs: number;
  kd: number;
  hs_percent: number;
  adr: number;
  maps_played: number;
}




