import { z } from "zod";
import type { ServerEnv } from "./env";
import {
  attachmentUrlSchema,
  isTrustedAttachmentUrl,
  TRUSTED_ATTACHMENT_DOMAINS,
} from "../lib/url-validation";

export {
  attachmentUrlSchema,
  isTrustedAttachmentUrl,
  TRUSTED_ATTACHMENT_DOMAINS,
};

export const inquiryInputSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().trim().max(254, "Email must not exceed 254 characters").email("Please provide a valid work or institutional email"),
  phone: z.string().trim().max(40).optional().nullable(),
  company_name: z.string().trim().max(150).optional().nullable(),
  country_code: z.string().trim().length(2, "Country code must be 2 uppercase ISO letters").toUpperCase(),
  inquiry_type: z.enum([
    "general",
    "private_label_oem",
    "distributor_application",
    "hospital_tender",
    "r_and_d_custom",
  ]),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  attachment_url: attachmentUrlSchema,
  turnstile_token: z.string().max(2048).optional().nullable(),
});

export type InquiryInput = z.infer<typeof inquiryInputSchema>;

export interface SubmitInquiryResult {
  success: boolean;
  inquiryId?: string;
  error?: string;
  fieldErrors?: Record<string, string[]>;
}

/**
 * Verifies Cloudflare Turnstile bot token
 */
async function verifyTurnstileToken(
  token: string | null | undefined,
  secretKey?: string,
): Promise<boolean> {
  const isTest =
    typeof process !== "undefined" &&
    (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

  // If no secret key is configured (local dev/testing), allow pass-through ONLY in test runners (VULN-01)
  if (!secretKey || secretKey.startsWith("mock") || secretKey === "development") {
    if (isTest) return true;
    return false;
  }

  if (!token) {
    return false;
  }

  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    const result = (await response.json()) as { success: boolean };
    return result.success === true;
  } catch {
    return false;
  }
}

/**
 * Server function: submitInquiry
 * 1. Validates form data against Zod schema
 * 2. Verifies Cloudflare Turnstile token
 * 3. Inserts inquiry into public.inquiries table
 * 4. Queues autoresponder and staff alert into public.email_outbox table
 */
export async function submitInquiry(
  rawInput: unknown,
  runtimeEnv?: Record<string, unknown>,
): Promise<SubmitInquiryResult> {
  const parsed = inquiryInputSchema.safeParse(rawInput);

  if (!parsed.success) {
    return {
      success: false,
      error: "Validation failed",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const data = parsed.data;
  let env: ServerEnv | null = null;

  if (typeof window === "undefined") {
    try {
      const { getServerEnv } = await import("./env");
      env = getServerEnv(runtimeEnv);
    } catch {
      env = null;
    }
  }

  // Turnstile verification
  const isTurnstileValid = await verifyTurnstileToken(
    data.turnstile_token,
    env?.CLOUDFLARE_TURNSTILE_SECRET_KEY,
  );

  if (!isTurnstileValid) {
    return {
      success: false,
      error: "Security verification failed. Please refresh and try again.",
    };
  }

  const inquiryId = crypto.randomUUID();
  const now = new Date().toISOString();

  // If Supabase service role client is available, execute database insertions
  if (typeof window === "undefined" && env?.PUBLIC_SUPABASE_URL && env?.SUPABASE_SERVICE_ROLE_KEY) {
    try {
      const { createServiceRoleClient } = await import("./supabase");
      const supabase = createServiceRoleClient(runtimeEnv);

      // 1. Insert Inquiry Record
      const { error: insertError } = await supabase.from("inquiries").insert({
        id: inquiryId,
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        company_name: data.company_name || null,
        country_code: data.country_code,
        inquiry_type: data.inquiry_type,
        message: data.message,
        attachment_url: data.attachment_url || null,
        turnstile_verified: isTurnstileValid,
        status: "new",
        created_at: now,
        updated_at: now,
      });

      if (insertError) {
        return {
          success: false,
          error: `Database insertion error: ${insertError.message}`,
        };
      }

      // 2. Queue Confirmation Email into public.email_outbox
      const emailOutboxItems = [
        {
          id: crypto.randomUUID(),
          recipient_email: data.email,
          recipient_name: data.name,
          subject: "Inquiry Received — Wrangler Surgical Instruments",
          template_name: "inquiry_received",
          template_data: {
            inquiry_id: inquiryId,
            name: data.name,
            inquiry_type: data.inquiry_type,
            company: data.company_name,
          },
          status: "pending",
          attempts: 0,
          max_attempts: 3,
          created_at: now,
          updated_at: now,
        },
        {
          id: crypto.randomUUID(),
          recipient_email: env?.SUPPORT_NOTIFICATION_EMAIL || "export@wranglersurgical.com",
          recipient_name: "Wrangler Commercial Operations",
          subject: `[NEW INQUIRY] ${data.inquiry_type.toUpperCase()} from ${data.name} (${data.country_code})`,
          template_name: "staff_new_inquiry_alert",
          template_data: {
            inquiry_id: inquiryId,
            name: data.name,
            email: data.email,
            phone: data.phone,
            company: data.company_name,
            country: data.country_code,
            inquiry_type: data.inquiry_type,
            message: data.message,
          },
          status: "pending",
          attempts: 0,
          max_attempts: 3,
          created_at: now,
          updated_at: now,
        },
      ];

      await supabase.from("email_outbox").insert(emailOutboxItems);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : "Unknown server error";
      return {
        success: false,
        error: `Server processing error: ${errorMsg}`,
      };
    }
  }

  return {
    success: true,
    inquiryId,
  };
}
