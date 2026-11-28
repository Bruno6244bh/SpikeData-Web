import { MOCK_PLAYERS_RANKING } from "@/api/mockPlayersData";
export interface ResilientFantasyResponse extends FantasyPoolResponse {
  return useQuery<ResilientFantasyResponse>({
        players: MOCK_PLAYERS_RANKING.map((p) => ({
import { queryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
  PickemLeaderboardResponse,
  PickemMatchesResponse,
  PickemMyLeagueResponse,
  PickemMyPicksResponse,
  PickemPickSaveRequest,
  PickemTournamentDetailResponse,
  PickemTournamentsResponse,
  PickemUserPick,
export interface ResilientPickemResponse extends PickemMatchesResponse {
  const queryClient = useQueryClient();
  return useMutation({
  const queryClient = useQueryClient();
  return useMutation({
  const queryClient = useQueryClient();
  return useMutation({
  const queryClient = useQueryClient();
  return useMutation({
  const queryClient = useQueryClient();
  return useMutation({
  const queryClient = useQueryClient();
  return useMutation({
export function usePickemTournaments() {
  return useQuery<PickemTournamentsResponse>({
    queryKey: ["arena", "pickem", "tournaments"],
      const res = await api.get<PickemTournamentsResponse>("/api/v1/arena/pickem/tournaments");
export function usePickemTournamentDetail(tournamentId: number | null) {
  return useQuery<PickemTournamentDetailResponse>({
    queryKey: ["arena", "pickem", "tournament", tournamentId],
      const res = await api.get<PickemTournamentDetailResponse>(
        `/api/v1/arena/pickem/tournaments/${tournamentId}`
export function usePickemMyPicks(tournamentId: number | null, enabled: boolean) {
  return useQuery<PickemMyPicksResponse>({
    queryKey: ["arena", "pickem", "my-picks", tournamentId],
      const res = await api.get<PickemMyPicksResponse>(
        `/api/v1/arena/pickem/tournaments/${tournamentId}/my-picks`
export function useSavePickemPick(tournamentId: number | null) {
  const queryClient = useQueryClient();
  return useMutation({
      payload: PickemPickSaveRequest;
      const res = await api.put<PickemUserPick>(
        `/api/v1/arena/pickem/matches/${matchId}/pick`,
        queryKey: ["arena", "pickem", "my-picks", tournamentId],
        queryKey: ["arena", "pickem", "leaderboard"],
export function usePickemLeaderboard(tournamentId: number | null) {
  return useQuery<PickemLeaderboardResponse>({
    queryKey: ["arena", "pickem", "leaderboard", tournamentId],
      const res = await api.get<PickemLeaderboardResponse>("/api/v1/arena/pickem/leaderboard", {
export function usePickemMyLeague(enabled: boolean, tournamentId: number | null) {
  return useQuery<PickemMyLeagueResponse>({
    queryKey: ["arena", "pickem", "my-league", tournamentId],
      const res = await api.get<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/me", {
export function useCreatePickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
      const res = await api.post<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues", { name });
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
export function useJoinPickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
      const res = await api.post<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/join", {
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
export function useLeavePickemLeague() {
  const queryClient = useQueryClient();
  return useMutation({
      const res = await api.delete<PickemMyLeagueResponse>("/api/v1/arena/pickem/leagues/me");
      void queryClient.invalidateQueries({ queryKey: ["arena", "pickem", "my-league"] });
export function usePickemMatches() {
  return useQuery<ResilientPickemResponse>({
    queryKey: ["arena", "pickem", "matches"],
        const res = await api.get<PickemMatchesResponse>("/api/v1/arena/pickem/matches", {
