import api from "./client";

export interface AuthUser {
  id: string;
  email: string;
  nickname: string | null;
  avatarUrl?: string | null;
  provider: string;
  needsNickname: boolean;
}

export interface AuthMeResponse {
  authenticated: boolean;
  user: AuthUser | null;
}

export interface RegisterResponse {
  authenticated: boolean;
  requiresEmailVerification: boolean;
  message: string;
  user: AuthUser | null;
}

export interface NicknameCheckResponse {
  nickname: string;
  available: boolean;
  reason?: string | null;
}

export async function fetchAuthMe(): Promise<AuthMeResponse> {
  const { data } = await api.get<AuthMeResponse>("/api/v1/auth/me");
  return data;
}

export async function loginWithPassword(payload: {
  email: string;
  password: string;
}): Promise<AuthMeResponse> {
  const { data } = await api.post<AuthMeResponse>("/api/v1/auth/login", payload);
  return data;
}

export async function registerWithPassword(payload: {
  email: string;
  nickname: string;
  password: string;
}): Promise<RegisterResponse> {
  const { data } = await api.post<RegisterResponse>("/api/v1/auth/register", payload);
  return data;
}

export async function logoutUser(): Promise<AuthMeResponse> {
  const { data } = await api.post<AuthMeResponse>("/api/v1/auth/logout");
  return data;
}

export async function submitNickname(nickname: string): Promise<AuthUser> {
  const { data } = await api.post<AuthUser>("/api/v1/auth/nickname", { nickname });
  return data;
}

export async function checkNicknameAvailability(nickname: string): Promise<NicknameCheckResponse> {
  const { data } = await api.get<NicknameCheckResponse>("/api/v1/auth/check-nickname", {
    params: { nickname },
  });
  return data;
}

export function getGoogleOAuthUrl(): string {
  const apiBase = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  return `${apiBase}/api/v1/auth/oauth/google/start`;
}
