import { NextResponse, type NextRequest } from "next/server";
import { proxyToBackend } from "@/lib/bff-proxy";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };

function isDirectBrowserNavigation(request: NextRequest, path: string[]): boolean {
  // OAuth start/callback precisa navegar diretamente no browser
  if (path[0] === "v1" && path[1] === "auth" && path[2] === "oauth") {
    return false;
  }
  const fetchMode = request.headers.get("sec-fetch-mode");
  const fetchDest = request.headers.get("sec-fetch-dest");
  const accept = request.headers.get("accept") || "";
  return (
    fetchMode === "navigate" ||
    fetchDest === "document" ||
    accept.includes("text/html")
  );
}

async function handler(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  if (isDirectBrowserNavigation(request, path)) {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }
  return proxyToBackend(request, "/api", path);
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
