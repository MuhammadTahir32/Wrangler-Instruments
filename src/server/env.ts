import { z } from "zod";

export const DEV_DEFAULT_SESSION_SECRET = "dev-session-secret-at-least-16-chars";

/**
 * Server-Only Secrets Schema (Executed exclusively in Cloudflare Worker runtime)
 * NEVER expose this schema or its validated output to client bundles.
 */
export const serverEnvSchema = z
  .object({
    ENVIRONMENT: z.enum(["development", "staging", "production"]).default("development"),
    SITE_URL: z.string().max(500).url().default("http://localhost:3000"),

    // Supabase Credentials
    PUBLIC_SUPABASE_URL: z.string().max(500).url(),
    PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).max(2048),
    SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, "SUPABASE_SERVICE_ROLE_KEY is required on server").max(2048),

    // Security & Verification
    CLOUDFLARE_TURNSTILE_SECRET_KEY: z.string().max(500).optional(),
    SESSION_SECRET: z.string().min(16).max(500).default(DEV_DEFAULT_SESSION_SECRET),

    // Communications & Email
    RESEND_API_KEY: z.string().max(500).optional(),
    SUPPORT_NOTIFICATION_EMAIL: z.string().max(254).email().default("export@wranglersurgical.com"),
  })
  .superRefine((data, ctx) => {
    // AUDIT-10: Insecure Default Fallback for Server Secrets in Production (CWE-1188 / CWE-798)
    if (data.ENVIRONMENT === "production" || data.ENVIRONMENT === "staging") {
      if (
        !data.SESSION_SECRET ||
        data.SESSION_SECRET === DEV_DEFAULT_SESSION_SECRET ||
        data.SESSION_SECRET.includes("dev-session-secret")
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["SESSION_SECRET"],
          message:
            "Insecure default SESSION_SECRET cannot be used in production or staging environments. Please set a unique, cryptographically secure secret (at least 16 characters) via Wrangler Secrets.",
        });
      }
    }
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
