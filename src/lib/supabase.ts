import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { publicEnv } from "./env";

let browserClient: SupabaseClient | null = null;

/**
 * Returns a singleton browser Supabase client configured with
 * public URL and public anon key. Safe for client components.
 */
export function getBrowserSupabase(): SupabaseClient {
  if (typeof window === "undefined") {
    return createClient(publicEnv.PUBLIC_SUPABASE_URL, publicEnv.PUBLIC_SUPABASE_ANON_KEY);
  }

  if (!browserClient) {
    browserClient = createClient(
      publicEnv.PUBLIC_SUPABASE_URL,
      publicEnv.PUBLIC_SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      },
    );
  }

  return browserClient;
}

export const supabase = getBrowserSupabase();

/**
 * Checks whether Supabase is configured with real credentials rather than placeholders.
 */
export function isSupabaseConfigured(): boolean {
  const url = publicEnv.PUBLIC_SUPABASE_URL;
  const key = publicEnv.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  if (url.includes("placeholder-project.supabase.co") || key === "placeholder-anon-key") {
    return false;
  }
  return true;
}
