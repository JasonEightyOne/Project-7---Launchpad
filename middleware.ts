import { NextResponse, type NextRequest } from "next/server";

/**
 * Always serve production from ONE address (e.g. project-7-launchpad.vercel.app).
 * Vercel also exposes every deployment at its own URL (project-7-launchpad-abc123-….vercel.app);
 * each of those is a separate site to the browser, so you'd be signed out there.
 */
export function middleware(req: NextRequest) {
  const canonical = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  const host = req.headers.get("host");
  if (process.env.VERCEL_ENV === "production" && canonical && host && host !== canonical) {
    const url = req.nextUrl.clone();
    url.protocol = "https:";
    url.host = canonical;
    url.port = "";
    return NextResponse.redirect(url, 308);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|icon.svg|manifest.webmanifest).*)"],
};
