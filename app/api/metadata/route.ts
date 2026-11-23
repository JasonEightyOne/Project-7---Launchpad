import { NextResponse } from "next/server";
import { fetchWithTimeout, parsePublicUrl } from "@/lib/server/safeFetch";

export const runtime = "nodejs";

function decode(s: string) {
  return s
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ").trim();
}

function meta(html: string, ...names: string[]) {
  for (const name of names) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${name}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${name}["']`,
      "i",
    );
    const m = html.match(re);
    if (m) return decode(m[1] ?? m[2] ?? "");
  }
  return "";
}

/** "my-cool-app.vercel.app" → "My Cool App"; IPs are kept whole. */
function prettyHost(host: string) {
  if (/^[\d.]+$|:/.test(host)) return host;
  return host
    .replace(/^www\./, "")
    .split(".")[0]
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/** GET /api/metadata?url=… → { title, description, siteName } scraped from the page head. */
export async function GET(req: Request) {
  const target = parsePublicUrl(new URL(req.url).searchParams.get("url") ?? "");
  if (!target) return NextResponse.json({ error: "Invalid URL" }, { status: 400 });

  const fallbackName = prettyHost(target.hostname);
  try {
    const res = await fetchWithTimeout(target.toString(), { headers: { accept: "text/html" } }, 7000);
    const html = (await res.text()).slice(0, 200_000);
    const titleTag = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "";
    const title = meta(html, "og:title", "twitter:title") || decode(titleTag);
    return NextResponse.json({
      title: title || fallbackName,
      description: meta(html, "description", "og:description", "twitter:description").slice(0, 240),
      siteName: meta(html, "og:site_name"),
    });
  } catch {
    return NextResponse.json({ title: fallbackName, description: "", siteName: "" });
  }
}
