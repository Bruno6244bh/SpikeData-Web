import "server-only";
import { cookies } from "next/headers";

export function getBackendBaseUrl(): string {
  const raw = process.env.BACKEND_INTERNAL_URL || "http://localhost:8000";
  return raw.replace(/\/$/, "");
}

export function getBackendApiKey(): string {
  return process.env.BACKEND_API_KEY || "";
}

export interface ServerFetchOptions {
  revalidate?: number | false;
  forwardCookies?: boolean;
  timeoutMs?: number;
}

/**
 * Busca dados diretamente da API interna (Railway) no servidor da Vercel.
 * Nunca expõe URL interna nem X-API-Key ao navegador.
 */
export async function serverApiGet<T>(
  path: string,
  options: ServerFetchOptions = {},
): Promise<T | null> {
  const { revalidate = 60, forwardCookies = false, timeoutMs = 8000 } = options;
  const baseUrl = getBackendBaseUrl();
  const apiKey = getBackendApiKey();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (apiKey) {
    headers["X-API-Key"] = apiKey;
  }
  if (forwardCookies) {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.toString();
    if (cookieHeader) {
      headers["Cookie"] = cookieHeader;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${baseUrl}${normalizedPath}`, {
      method: "GET",
      headers,
      signal: controller.signal,
      ...(forwardCookies || revalidate === false
        ? { cache: "no-store" as const }
        : { next: { revalidate } }),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
