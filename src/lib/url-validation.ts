import { z } from "zod";

/**
 * URL Scheme & Domain Security Validation (SEC-10 / CWE-918 SSRF & Phishing Defense)
 * Wrangler Surgical Instruments
 *
 * Enforces:
 * 1. Strict HTTPS protocol requirement (rejects plaintext http, javascript:, data:, file:)
 * 2. Hostname restriction to approved trusted domains (*.supabase.co, *.wranglersurgical.com)
 * 3. Rejection of embedded credentials (username/password in URL)
 * 4. Protection against SSRF and phishing link injection in public inquiry attachments
 */

export const TRUSTED_ATTACHMENT_DOMAINS = [
  "supabase.co",
  "wranglersurgical.com",
] as const;

/**
 * Validates that a given URL string uses HTTPS and points strictly to an approved domain
 * (*.supabase.co or *.wranglersurgical.com).
 *
 * @param urlString - The URL string to validate
 * @returns boolean indicating whether the URL is safe and trusted
 */
export function isTrustedAttachmentUrl(urlString: string): boolean {
  if (!urlString || typeof urlString !== "string") {
    return false;
  }

  const trimmed = urlString.trim();
  if (trimmed === "") {
    return false;
  }

  try {
    const parsed = new URL(trimmed);

    // 1. Enforce HTTPS protocol strictly
    if (parsed.protocol !== "https:") {
      return false;
    }

    // 2. Reject credentials in URL (e.g. https://user:pass@domain)
    if (parsed.username || parsed.password) {
      return false;
    }

    // 3. Normalize hostname
    const hostname = parsed.hostname.toLowerCase();

    // Reject IP addresses or empty hostnames
    if (!hostname || /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname === "localhost") {
      return false;
    }

    // 4. Verify hostname matches trusted domains or their subdomains
    return TRUSTED_ATTACHMENT_DOMAINS.some((trustedDomain) => {
      return hostname === trustedDomain || hostname.endsWith(`.${trustedDomain}`);
    });
  } catch {
    return false;
  }
}

/**
 * Zod schema for validated attachment URLs.
 * Allows null, undefined, and empty string (transformed to null).
 * If provided, strictly validates HTTPS and trusted domains (*.supabase.co, *.wranglersurgical.com).
 */
export const attachmentUrlSchema = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional()
  .refine(
    (val) => {
      if (!val) return true; // Optional / nullable
      return isTrustedAttachmentUrl(val);
    },
    {
      message:
        "Attachment URL must use HTTPS and belong to a trusted domain (*.supabase.co, *.wranglersurgical.com)",
    },
  );

/**
 * Evaluates whether a redirect URL is a safe local relative path (SEC-AUDIT-04 / CWE-601 Open Redirect Defense).
 * Rejects absolute URLs (http://, https://), protocol-relative URLs (//), backslash escapes (/\, /\\),
 * JavaScript schemes (javascript:), and data URIs.
 */
export function isSafeRelativeRedirect(url?: string | null): boolean {
  if (!url || typeof url !== "string") {
    return false;
  }

  const trimmed = url.trim();

  // Must begin with a single forward slash and cannot start with // or contain backslashes
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return false;
  }

  // Reject ASCII control characters
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) {
    return false;
  }

  try {
    const dummyOrigin = "http://localhost";
    const resolved = new URL(trimmed, dummyOrigin);

    // Verify origin was not manipulated and path is strictly relative
    return (
      resolved.origin === dummyOrigin &&
      resolved.pathname.startsWith("/") &&
      !resolved.pathname.startsWith("//")
    );
  } catch {
    return false;
  }
}

/**
 * Sanitizes an untrusted redirect URL target, returning a safe relative path or defaulting to the fallback.
 */
export function sanitizeRedirectUrl(url?: string | null, fallback = "/account"): string {
  if (isSafeRelativeRedirect(url)) {
    return url!.trim();
  }
  return fallback;
}
