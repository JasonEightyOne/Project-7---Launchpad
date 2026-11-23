import { NextResponse } from "next/server";
import { fetchWithTimeout, parsePublicUrl } from "@/lib/server/safeFetch";
import type { AppStatus } from "@/lib/types";

export const runtime = "nodejs";

async function check(raw: string): Promise<{ status: AppStatus; ms: number | null; code: number | null }> {
  const url = parsePublicUrl(raw);
  if (!url) return { status: "unknown", ms: null, code: null };
  const start = Date.now();
  try {
    let res = await fetchWithTimeout(url.toString(), { method: "HEAD" }, 8000);
    // Many hosts reject or mishandle HEAD; confirm any error with a real GET.
    if (res.status >= 400) {
      res = await fetchWithTimeout(url.toString(), { method: "GET" }, 8000);
      res.body?.cancel().catch(() => {});
    }
    const ms = Date.now() - start;
    const ok = res.status < 400 || res.status === 401; // 401 = up, just behind a login
    return { status: !ok ? "down" : ms > 2500 ? "slow" : "up", ms, code: res.status };
  } catch {
    return { status: "down", ms: null, code: null };
  }
}

/** POST /api/status { urls: string[] } → { results: { [url]: { status, ms, code } } } */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { urls?: unknown };
  const urls = Array.isArray(body.urls) ? body.urls.filter((u): u is string => typeof u === "string").slice(0, 60) : [];
  const unique = [...new Set(urls)];
  const entries = await Promise.all(unique.map(async (u) => [u, await check(u)] as const));
  return NextResponse.json({ results: Object.fromEntries(entries) });
}
