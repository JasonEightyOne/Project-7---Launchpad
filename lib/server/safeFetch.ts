/** Server-side helpers for fetching user-supplied URLs. */

const PRIVATE_HOST = /^(localhost|.*\.local|.*\.internal|0\.0\.0\.0|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|\[?::1\]?|\[?f[cd][0-9a-f]{2}:)/i;

export function parsePublicUrl(raw: string): URL | null {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    // Private/loopback hosts are refused in production unless explicitly allowed (handy for localhost apps in dev).
    const allowPrivate = process.env.ALLOW_PRIVATE_URLS === "1" || process.env.NODE_ENV !== "production";
    if (!allowPrivate && PRIVATE_HOST.test(u.hostname)) return null;
    return u;
  } catch {
    return null;
  }
}

export async function fetchWithTimeout(url: string, init: RequestInit = {}, ms = 8000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, {
      ...init,
      signal: ctrl.signal,
      redirect: "follow",
      cache: "no-store",
      headers: { "user-agent": "Mozilla/5.0 (compatible; AppLauncher/1.0)", ...(init.headers ?? {}) },
    });
  } finally {
    clearTimeout(t);
  }
}
