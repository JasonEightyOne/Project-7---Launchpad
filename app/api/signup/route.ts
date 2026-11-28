import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Creates an already-confirmed account server-side, so sign-up never sends an email
 * (and never hits Supabase's free email rate limit). Uses the service-role key, which
 * stays on the server. Optional SIGNUP_ALLOWED_EMAILS (comma-separated) restricts who can sign up.
 */
export async function POST(req: Request) {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL)?.trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY)?.trim();
  if (!url || !serviceKey) return NextResponse.json({ error: "unavailable" }, { status: 501 });

  const body = (await req.json().catch(() => ({}))) as { email?: unknown; password?: unknown };
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });

  const allowed = process.env.SIGNUP_ALLOWED_EMAILS?.split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
  if (allowed?.length && !allowed.includes(email)) return NextResponse.json({ error: "Sign-ups are closed for this Launchpad." }, { status: 403 });

  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) {
    const exists = /already|registered|exists/i.test(error.message);
    return NextResponse.json(
      { error: exists ? "This email already has an account. Use the Sign in tab." : error.message },
      { status: exists ? 409 : 400 },
    );
  }
  return NextResponse.json({ ok: true });
}
