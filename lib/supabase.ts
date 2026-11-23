import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when Supabase env vars are set → cloud sync + login. Otherwise local (browser) mode. */
export const supabaseEnabled = Boolean(url && key);

let client: SupabaseClient | null = null;
export function getSupabase(): SupabaseClient {
  if (!supabaseEnabled) throw new Error("Supabase is not configured");
  if (!client) client = createBrowserClient(url!, key!);
  return client;
}
