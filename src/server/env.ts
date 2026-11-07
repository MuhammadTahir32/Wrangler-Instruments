import { z } from "zod";

/**
 * Server-Only Secrets Schema (Executed exclusively in Cloudflare Worker runtime)
 * NEVER expose this schema or its validated output to client bundles.
 */
const serverEnvSchema = z.object({
  ENVIRONMENT: z.enum(["development", "staging", "production"]).default("development"),
  SITE_URL: z.string().max(500).url().default("http://localhost:3000"),

  // Supabase Credentials
  PUBLIC_SUPABASE_URL: z.string().max(500).url(),
  PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).max(2048),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY is required on server").max(2048),

  // Security & Verification
  CLOUDFLARE_TURNSTILE_SECRET_KEY: z.string().max(500).optional(),
  SESSION_SECRET: z.string().min(16).max(500).default("dev-session-secret-at-least-16-chars"),

  // Communications & Email
  RESEND_API_KEY: z.string().max(500).optional(),
  SUPPORT_NOTIFICATION_EMAIL: z.string().max(254).email().default("export@wranglersurgical.com"),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

/**
 * Validates and retrieves server-only secrets from Worker runtime process/context.
 * Fails fast with descriptive diagnostic error if critical credentials are missing.
 */
export function getServerEnv(runtimeEnv?: Record<string, unknown>): ServerEnv {
  const envSource = {
    ...process.env,
    ...runtimeEnv,
  };

  const parsed = serverEnvSchema.safeParse(envSource);

  if (!parsed.success) {
    const errorDetails = JSON.stringify(parsed.error.format(), null, 2);
    throw new Error(
      `[FATAL CONFIG ERROR] Invalid or missing Server Environment Secrets:\n${errorDetails}\nCheck your .dev.vars (local) or Wrangler Secrets (staging/prod).`,
    );
  }

  return parsed.data;
}
