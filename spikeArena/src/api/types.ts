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

export interface TeamRosterPreviewPlayer {
  id: number;
  vlr_id: string | null;
  ign: string;
  photo_url: string | null;
  country: string | null;
}

export interface TeamResponse {
  id: number;
  name: string;
  tag: string | null;
  logo_url: string | null;
  country: string | null;
  region?: string | null;
  vlr_id?: string | null;
  vlr_url?: string | null;
  is_active?: boolean;
  trophies_count?: number;
  matches_played?: number;
  wins?: number;
  losses?: number;
  win_rate?: number;
  roster_preview?: TeamRosterPreviewPlayer[];
  created_at?: string;
  updated_at?: string;
}

export interface TeamDetailResponse extends TeamResponse {
  trophies?: PlayerTrophyResponse[];
}

export interface VetoSplitRecord {
  played: number;
  wins: number;
  win_rate: number;
}

export interface TeamMapVetoStat {
  map_id: number;
  map_name: string;
  map_code: string | null;
  map_image_url: string | null;
  times_banned: number;
  first_ban_count: number;
  ban_rate: number;
  times_picked: number;
  first_pick_count: number;
  pick_rate: number;
  maps_played: number;
  wins: number;
  losses: number;
  win_rate: number;
  own_pick: VetoSplitRecord;
  opponent_pick: VetoSplitRecord;
  decider: VetoSplitRecord;
  atk_rounds_won: number;
  atk_rounds_total: number;
  atk_win_rate: number;
  def_rounds_won: number;
  def_rounds_total: number;
  def_win_rate: number;
}

export interface TeamVetoSeriesStep {
  order: number;
  action_type: "ban" | "pick" | "decider" | string;
  team_id: number | null;
  team_tag: string | null;
  team_name: string | null;
  is_this_team: boolean;
  map_name: string;
  map_code: string | null;
}

export interface TeamRecentSeriesVeto {
  match_id: number;
  match_vlr_id: string | null;
  date: string | null;
  tournament_name: string | null;
  opponent_id: number | null;
  opponent_name: string | null;
  opponent_tag: string | null;
  opponent_logo_url: string | null;
  score_for: number;
  score_against: number;
  won: boolean;
  best_of: number;
  steps: TeamVetoSeriesStep[];
}

export interface TeamVetoAnalyticsResponse {
  team_id: number;
  team_name: string;
  total_series_analyzed: number;
  total_maps_played: number;
  permaban_map: TeamMapVetoStat | null;
  favorite_pick_map: TeamMapVetoStat | null;
  best_winrate_map: TeamMapVetoStat | null;
  overall_own_pick: VetoSplitRecord;
  overall_opponent_pick: VetoSplitRecord;
  overall_decider: VetoSplitRecord;
  maps: TeamMapVetoStat[];
  recent_series_vetoes: TeamRecentSeriesVeto[];
}

export interface TeamCompositionsListResponse {
  team_id: number;
  team_name: string;
  total_maps_analyzed: number;
  items: TeamCompositionResponse[];
}

export interface TeamRosterPlayerItem {
  id: number;
  player_id: number;
  player: PlayerResponse;
  role: string | null;
  is_captain: boolean;
  joined_date: string | null;
  left_date: string | null;
}

export interface TeamRosterResponse {
  team_id: number;
  tournament_id: number | null;
  roster_name: string | null;
  players: TeamRosterPlayerItem[];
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
  clutches: number | null;
  clutches_1v1?: number;
  clutches_1v2?: number;
  clutches_1v3?: number;
  clutches_1v4?: number;
  clutches_1v5?: number;
  multi_kills_2k: number | null;
  multi_kills_3k: number | null;
  multi_kills_4k: number | null;
  multi_kills_5k?: number | null;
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
  circuit_id?: number | null;
  name: string;
  region: string | null;
  sub_region?: string | null;
  stage_group?: string | null;
  tier?: string | null;
  event_tier?: string;
  is_tracked: boolean;
  vlr_url: string | null;
  vlr_id: string | null;
  year: number | null;
  logo_url: string | null;
  start_date?: string | null;
  end_date?: string | null;
  matches_count?: number;
  completed_matches_count?: number;
  teams_count?: number;
  champion_team?: TeamResponse | null;
  last_scraped_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface MatchVetoItem {
  id: number;
  order: number;
  action_type: "ban" | "pick" | "decider" | string;
  team_id: number | null;
  team_name: string | null;
  team_tag: string | null;
  team_logo_url: string | null;
  map_id: number;
  map_name: string;
  map_code: string | null;
  map_image_url: string | null;
  was_played: boolean;
}

export interface MatchMapScore {
  id?: number;
  map_id?: number | null;
  map_order?: number;
  map_name: string;
  map_code?: string;
  map_image_url?: string | null;
  score_team_a: number;
  score_team_b: number;
  winner_team_id?: number | null;
  pick_team_id?: number | null;
  score_team_a_t?: number | null;
  score_team_a_ct?: number | null;
  score_team_b_t?: number | null;
  score_team_b_ct?: number | null;
  is_decider?: boolean;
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
  format?: string | null;
  best_of?: number | null;
  sort_order?: number;
}

export interface MatchResponse {
  id: number;
  stage_id?: number;
  tournament_id?: number | null;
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
  bracket_type?: string | null;
  round_name?: string | null;
  round_order?: number | null;
  bracket_position?: number | null;
  winner_next_match_id?: number | null;
  loser_next_match_id?: number | null;
  vlr_url?: string | null;
  vlr_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface MatchDetailResponse extends MatchResponse {
  veto_summary?: string | null;
  vetoes?: MatchVetoItem[];
}

export interface MatchMapWithStatsResponse {
  map_id: number;
  map: MapInfo;
  map_order: number;
  score_team_a: number;
  score_team_b: number;
  score_team_a_t?: number | null;
  score_team_a_ct?: number | null;
  score_team_b_t?: number | null;
  score_team_b_ct?: number | null;
  is_decider?: boolean;
  player_stats: PlayerMapStatsResponse[];
}

export interface PredictedRosterPlayer {
  player_id: number;
  vlr_id: string | null;
  ign: string;
  real_name: string | null;
  country: string | null;
  photo_url: string | null;
  role: string | null;
  recent_rating: number;
  recent_acs: number;
  recent_kd: number;
  recent_kast: number;
  recent_adr: number;
  maps_sample: number;
  signature_agent: string | null;
  signature_agent_icon: string | null;
}

export interface PredictedVetoStep {
  order: number;
  action_type: "ban" | "pick" | "decider" | string;
  team_id: number | null;
  team_name: string | null;
  team_tag: string | null;
  map_id: number;
  map_name: string;
  map_code: string | null;
  map_image_url: string | null;
  reason: string;
  team_a_win_rate: number;
  team_b_win_rate: number;
  favored_team_id: number | null;
}

export interface PredictionFactorBreakdown {
  key: string;
  label: string;
  weight: number;
  team_a_score: number;
  team_b_score: number;
  detail: string;
}

export interface HeadToHeadMatchSummary {
  match_id: number;
  vlr_id: string | null;
  date: string | null;
  tournament_name: string | null;
  team_a_score: number;
  team_b_score: number;
  winner_team_id: number | null;
}

export interface HeadToHeadSummary {
  total_matches: number;
  team_a_wins: number;
  team_b_wins: number;
  recent_matches: HeadToHeadMatchSummary[];
}

export interface MapPoolComparisonItem {
  map_id: number;
  map_name: string;
  map_code: string | null;
  team_a_played: number;
  team_a_win_rate: number;
  team_a_ban_rate: number;
  team_a_pick_rate: number;
  team_b_played: number;
  team_b_win_rate: number;
  team_b_ban_rate: number;
  team_b_pick_rate: number;
  predicted_status: string;
}

export interface PostMatchFactorItem {
  category: string;
  title: string;
  impact: "positive_winner" | "negative_loser" | "neutral" | string;
  detail: string;
}

export interface PostMatchPlayerDelta {
  player_id: number;
  ign: string;
  team_id: number | null;
  team_tag: string | null;
  pre_match_rating: number;
  actual_rating: number;
  rating_delta: number;
  actual_acs: number;
  actual_kd: number;
}

export interface PostMatchMapComparison {
  map_id: number | null;
  map_name: string;
  map_order: number;
  score_team_a: number;
  score_team_b: number;
  actual_winner_team_id: number | null;
  pre_match_favored_team_id: number | null;
  team_a_pre_wr: number;
  team_b_pre_wr: number;
  was_upset: boolean;
}

export interface PostMatchAnalysis {
  is_historical_simulation: boolean;
  cutoff_date: string | null;
  actual_winner_team_id: number | null;
  actual_score_a: number;
  actual_score_b: number;
  prediction_correct: boolean;
  exact_score_correct: boolean;
  winner_predicted_prob: number;
  summary: string;
  key_factors: PostMatchFactorItem[];
  map_comparisons: PostMatchMapComparison[];
  top_overperformers: PostMatchPlayerDelta[];
  top_underperformers: PostMatchPlayerDelta[];
}

export interface MatchPredictionResponse {
  match_id: number;
  best_of: number;
  team_a: TeamResponse | null;
  team_b: TeamResponse | null;
  predicted_winner_team_id: number | null;
  predicted_score_a: number;
  predicted_score_b: number;
  team_a_win_prob: number;
  team_b_win_prob: number;
  confidence: "low" | "medium" | "high" | string;
  team_a_players: PredictedRosterPlayer[];
  team_b_players: PredictedRosterPlayer[];
  predicted_veto: PredictedVetoStep[];
  map_pool_comparison: MapPoolComparisonItem[];
  factors: PredictionFactorBreakdown[];
  head_to_head: HeadToHeadSummary;
  post_match_analysis?: PostMatchAnalysis | null;
}

export interface TournamentTeamSummary {
  team_id: number;
  vlr_id: string | null;
  name: string;
  tag: string | null;
  logo_url: string | null;
  matches_played: number;
  wins: number;
  losses: number;
  maps_won: number;
  maps_lost: number;
}

export interface GroupStandingItem {
  rank: number;
  team_id: number;
  team_vlr_id: string | null;
  team_name: string;
  team_tag: string | null;
  team_logo_url: string | null;
  matches_played: number;
  matches_won: number;
  matches_lost: number;
  matches_tied: number;
  maps_won: number;
  maps_lost: number;
  rounds_won: number;
  rounds_lost: number;
  round_differential: number;
  points: number;
  is_advanced: boolean;
  advancement_dest: string | null;
}

export interface TournamentGroupItem {
  id: number;
  stage_id: number;
  stage_name: string | null;
  name: string;
  sequence: number;
  standings: GroupStandingItem[];
}

export interface TournamentDetailResponse extends TournamentResponse {
  stages: MatchStage[];
  matches: MatchResponse[];
  participating_teams: TournamentTeamSummary[];
  groups?: TournamentGroupItem[];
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
  team?: TeamInfo | null;
  region?: string | null;
  primary_role?: string | null;
  top_agents?: AgentInfo[];
  maps_played: number;
  rounds_played: number;
  avg_rating: number | null;
  avg_rating_3?: number | null;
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
  rating_3?: string | null;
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
  clutches: number | null;
  clutches_1v1?: number;
  clutches_1v2?: number;
  clutches_1v3?: number;
  clutches_1v4?: number;
  clutches_1v5?: number;
  multi_kills_2k: number | null;
  multi_kills_3k: number | null;
  multi_kills_4k: number | null;
  multi_kills_5k?: number | null;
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
  clutches: number | null;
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
    id?: number;
    vlr_id?: string | null;
    name: string;
    tag: string;
    logo_url: string | null;
    region: string;
  } | null;
  role: string;
  top_agents?: AgentInfo[];
  rating: number;
  acs: number;
  kd: number;
  hs_percent: number;
  adr: number;
  maps_played: number;
}




