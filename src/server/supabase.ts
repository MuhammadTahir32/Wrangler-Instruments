import { createServerClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getServerEnv } from "./env";

interface CookieToSet {
  name: string;
  value: string;
  options?: Parameters<typeof serializeCookieHeader>[2];
}

/**
 * Creates a user-scoped SSR Supabase client that reads and sets cookies
 * on Web Standard Request / Response objects for session tracking and RLS.
 */
export function createServerSupabase(
  request: Request,
  responseHeaders: Headers = new Headers(),
  runtimeEnv?: Record<string, unknown>,
): { supabase: SupabaseClient; headers: Headers } {
  const env = getServerEnv(runtimeEnv);

  const supabase = createServerClient(env.PUBLIC_SUPABASE_URL, env.PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get("Cookie") ?? "") as {
          name: string;
          value: string;
        }[];
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value, options }) => {
          responseHeaders.append(
            "Set-Cookie",
            serializeCookieHeader(name, value, {
              ...options,
              sameSite: "lax",
              secure: env.ENVIRONMENT !== "development",
              httpOnly: true,
              path: "/",
            }),
          );
        });
      },
    },
  });

  return { supabase, headers: responseHeaders };
}

/**
 * Creates an elevated, server-only Supabase client using SUPABASE_SERVICE_ROLE_KEY.
 * Use STRICTLY for background workers, Turnstile-gated RPC calls, or email outbox processors.
 * NEVER expose the client or its results directly to untrusted public callers.
 */
export function createServiceRoleClient(runtimeEnv?: Record<string, unknown>): SupabaseClient {
  const env = getServerEnv(runtimeEnv);

  return createClient(env.PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
