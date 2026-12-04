import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { getBackendApiKey, getBackendBaseUrl } from "./server-api";

const STRIPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "content-encoding",
  "content-length",
  "server",
  "x-powered-by",
  "via",
]);

const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "content-type",
  "cookie",
  "origin",
  "referer",
  "sec-fetch-site",
  "user-agent",
  "x-csrf-token",
  "x-forwarded-for",
  "x-real-ip",
  "x-requested-with",
];

export async function proxyToBackend(
  request: NextRequest,
  prefix: "/api" | "/media",
  segments: string[],
): Promise<Response> {
  const baseUrl = getBackendBaseUrl();
  const apiKey = getBackendApiKey();

  const safeSegments = segments.map((s) => encodeURIComponent(s)).join("/");
  const search = request.nextUrl.search || "";
  const targetUrl = `${baseUrl}${prefix}/${safeSegments}${search}`;

  const outgoingHeaders = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const val = request.headers.get(name);
    if (val) outgoingHeaders.set(name, val);
  }
  if (apiKey) {
    outgoingHeaders.set("X-API-Key", apiKey);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: outgoingHeaders,
      body: hasBody ? request.body : undefined,
      // @ts-expect-error Node fetch requires duplex for streamed request bodies
      duplex: hasBody ? "half" : undefined,
      redirect: "manual",
      cache: "no-store",
    });

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (STRIPPED_RESPONSE_HEADERS.has(lower)) return;
      if (lower.startsWith("x-railway-") || lower.startsWith("x-supabase-")) return;
      if (lower === "set-cookie") return;
      responseHeaders.set(key, value);
    });

    const setCookies = upstream.headers.getSetCookie?.() ?? [];
    for (const cookie of setCookies) {
      responseHeaders.append("set-cookie", cookie);
    }

    if (prefix === "/media" && upstream.ok && !responseHeaders.has("cache-control")) {
      responseHeaders.set("cache-control", "public, max-age=86400, s-maxage=604800");
    }

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch {
    return NextResponse.json(
      { detail: "Service temporarily unavailable." },
      { status: 502 },
    );
  }
}
