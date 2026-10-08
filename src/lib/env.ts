import { z } from "zod";

/**
 * Public Client-Safe Environment Schema
 * Only variables with PUBLIC_ prefix or non-sensitive configuration belong here.
 */
const publicEnvSchema = z.object({
  PUBLIC_SUPABASE_URL: z
    .string()
    .url("PUBLIC_SUPABASE_URL must be a valid HTTPS URL")
    .default("https://placeholder-project.supabase.co"),
  PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, "PUBLIC_SUPABASE_ANON_KEY is required")
    .default("placeholder-anon-key"),
  PUBLIC_SITE_URL: z
    .string()
    .url("PUBLIC_SITE_URL must be a valid URL")
    .default("http://localhost:3000"),
  PUBLIC_ENVIRONMENT: z
    .enum(["development", "staging", "production", "test"])
    .default("development"),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;

/**
 * Parses and validates public environment variables safely in the browser.
 */
export function getPublicEnv(): PublicEnv {
  const envSource = {
    PUBLIC_SUPABASE_URL: import.meta.env.VITE_PUBLIC_SUPABASE_URL || import.meta.env.PUBLIC_SUPABASE_URL,
    PUBLIC_SUPABASE_ANON_KEY: import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY || import.meta.env.PUBLIC_SUPABASE_ANON_KEY,
    PUBLIC_SITE_URL: import.meta.env.VITE_PUBLIC_SITE_URL || import.meta.env.PUBLIC_SITE_URL,
    PUBLIC_ENVIRONMENT: import.meta.env.MODE as "development" | "staging" | "production",
  };

  const result = publicEnvSchema.safeParse(envSource);

  if (!result.success) {
    console.error("❌ Invalid Public Environment Variables:", result.error.format());
    // Fall back to defaults in dev/testing
    return publicEnvSchema.parse({});
  }

  return result.data;
}

export const publicEnv = getPublicEnv();
