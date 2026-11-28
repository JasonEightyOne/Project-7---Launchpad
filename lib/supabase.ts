import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

// Trim stray spaces/newlines that often sneak in when pasting keys into a dashboard.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const urlValid = !!url && /^https?:\/\/[^\s/]+/.test(url);

if (url && !urlValid && typeof window !== "undefined") {
  console.error(`[Launchpad] NEXT_PUBLIC_SUPABASE_URL should look like https://xxxx.supabase.co (got "${url}"). Using local mode.`);
}

/** True when Supabase env vars are set → cloud sync + login. Otherwise local (browser) mode. */
export const supabaseEnabled = Boolean(urlValid && key);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient {
  if (!supabaseEnabled) throw new Error("Supabase is not configured");
  if (!client) client = createBrowserClient(url!, key!);
  return client;
}
