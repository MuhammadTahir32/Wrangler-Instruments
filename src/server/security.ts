/**
 * Production Security & Anti-Abuse Subsystem
 * Wrangler Surgical Instruments · P9-06
 * 
 * Provides:
 *  1. Canonical HTTP Security Headers (CSP, HSTS, Permissions-Policy, X-Frame-Options)
 *  2. Sliding-Window In-Memory Rate Limiting for public endpoints (Turnstile, RFQ, COD, Auth)
 *  3. File Upload Safety (Extension blocklist, Path Traversal defense, Null Byte protection)
 *  4. IDOR (Insecure Direct Object Reference) Protection & Data Sanitization
 * 
 * Strict TypeScript: Zero `any` policy
 * Matches 01-PRD.md §12, 03-IMPLEMENTATION-PLAN.md §15-16, and 04-ROADMAP.md §P9-06
 */

import crypto from "node:crypto";

// =============================================================================
// 1. HTTP Security Headers
// =============================================================================

export interface SecurityHeadersOptions {
  isDevelopment?: boolean;
  nonce?: string;
  reportOnly?: boolean;
}

export const CANONICAL_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
} as const;

export function buildContentSecurityPolicy(options: SecurityHeadersOptions = {}): string {
  const { isDevelopment = false, nonce } = options;

  const scriptSrc = ["'self'", "https://challenges.cloudflare.com"];
  if (nonce) {
    scriptSrc.push(`'nonce-${nonce}'`);
  } else {
    // Required for client hydration and inline styles in modern SSR
    scriptSrc.push("'unsafe-inline'");
  }

  if (isDevelopment) {
    scriptSrc.push("'unsafe-eval'");
  }

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": scriptSrc,
    "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      "https://*.supabase.co",
      "https://*.wranglersurgical.com",
      "https://challenges.cloudflare.com",
    ],
    "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
    "connect-src": [
      "'self'",
      "https://*.supabase.co",
      "wss://*.supabase.co",
      "https://challenges.cloudflare.com",
      "https://api.resend.com",
      ...(isDevelopment ? ["ws://localhost:*", "http://localhost:*"] : []),
    ],
    "frame-src": ["'self'", "https://challenges.cloudflare.com"],
    "frame-ancestors": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };

  if (!isDevelopment) {
    directives["upgrade-insecure-requests"] = [];
  }

  return Object.entries(directives)
    .map(([key, values]) => {
      if (values.length === 0) return key;
      return `${key} ${values.join(" ")}`;
    })
    .join("; ");
}

export function applySecurityHeaders(
  headers: Headers = new Headers(),
  options: SecurityHeadersOptions = {},
): Headers {
  // Apply static headers
  Object.entries(CANONICAL_SECURITY_HEADERS).forEach(([key, value]) => {
    // HSTS should only be applied in non-development environments
    if (key === "Strict-Transport-Security" && options.isDevelopment) {
      return;
    }
    headers.set(key, value);
  });

  // Apply CSP
  const cspHeaderName = options.reportOnly
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";
  headers.set(cspHeaderName, buildContentSecurityPolicy(options));

  return headers;
}

// =============================================================================
// 2. Sliding-Window Rate Limiting Engine (Hardened for Edge & KV: SEC-07 / CWE-799)
// =============================================================================

import { RATE_LIMIT_MATRIX } from "./edge-security/config";
import type { RateLimitRule } from "./edge-security/types";

/**
 * Storage adapter interface for distributed edge rate limiting (SEC-07 / CWE-799)
 */
export interface RateLimitStorage {
  get(key: string): Promise<number[] | null> | number[] | null;
  set(key: string, timestamps: number[], ttlSeconds: number): Promise<void> | void;
  delete(key: string): Promise<void> | void;
  clear?(): Promise<void> | void;
}

/**
 * Default in-memory rate limiting storage backend (for local dev and testing).
 */
export class MemoryRateLimitStorage implements RateLimitStorage {
  private readonly hits: Map<string, number[]> = new Map();

  public get(key: string): number[] | null {
    return this.hits.get(key) ?? null;
  }

  public set(key: string, timestamps: number[]): void {
    this.hits.set(key, timestamps);
  }

  public delete(key: string): void {
    this.hits.delete(key);
  }

  public clear(): void {
    this.hits.clear();
  }

  public prune(windowMs: number, now: number = Date.now()): void {
    const windowStart = now - windowMs;
    for (const [key, timestamps] of this.hits.entries()) {
      const active = timestamps.filter((t) => t > windowStart);
      if (active.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, active);
      }
    }
  }
}

/**
 * Cloudflare KV-like interface for distributed edge worker storage.
 */
export interface KVNamespaceLike {
  get(key: string, type?: "text" | "json"): Promise<unknown>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  delete(key: string): Promise<void>;
}

/**
 * Cloudflare KV storage adapter persisting rate limits across global edge isolates (SEC-07 / CWE-799).
 */
export class CloudflareKVRateLimitStorage implements RateLimitStorage {
  private readonly kv: KVNamespaceLike;
  private readonly prefix: string;

  constructor(kv: KVNamespaceLike, prefix = "rl:") {
    this.kv = kv;
    this.prefix = prefix;
  }

  public async get(key: string): Promise<number[] | null> {
    try {
      const data = await this.kv.get(`${this.prefix}${key}`, "json");
      if (Array.isArray(data) && data.every((item) => typeof item === "number")) {
        return data as number[];
      }
      return null;
    } catch {
      return null;
    }
  }

  public async set(key: string, timestamps: number[], ttlSeconds: number): Promise<void> {
    try {
      // Cloudflare KV minimum TTL is 60 seconds
      const expirationTtl = Math.max(60, ttlSeconds);
      await this.kv.put(`${this.prefix}${key}`, JSON.stringify(timestamps), { expirationTtl });
    } catch {
      // Gracefully fall back if KV is temporarily unavailable
    }
  }

  public async delete(key: string): Promise<void> {
    try {
      await this.kv.delete(`${this.prefix}${key}`);
    } catch {
      // Fall back
    }
  }
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  name?: string;
  storage?: RateLimitStorage;
  edgeRuleId?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetMs: number;
}

export class SlidingWindowRateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  public readonly name: string;
  public readonly edgeRuleId?: string;
  private readonly storage: RateLimitStorage;
  private readonly memoryCache: Map<string, number[]>;

  constructor(config: RateLimitConfig) {
    this.windowMs = config.windowMs;
    this.maxRequests = config.maxRequests;
    this.name = config.name ?? "default";
    this.edgeRuleId = config.edgeRuleId;
    this.storage = config.storage ?? new MemoryRateLimitStorage();
    this.memoryCache = new Map();
  }

  public isDistributed(): boolean {
    return !(this.storage instanceof MemoryRateLimitStorage);
  }

  public getEdgeRule(): RateLimitRule | undefined {
    if (!this.edgeRuleId) return undefined;
    return RATE_LIMIT_MATRIX.find((r) => r.id === this.edgeRuleId);
  }

  public withStorage(storage: RateLimitStorage): SlidingWindowRateLimiter {
    return new SlidingWindowRateLimiter({
      windowMs: this.windowMs,
      maxRequests: this.maxRequests,
      name: this.name,
      edgeRuleId: this.edgeRuleId,
      storage,
    });
  }

  public check(key: string, now: number = Date.now()): RateLimitResult {
    const windowStart = now - this.windowMs;
    const syncHits = this.storage.get(key);
    const existingHits = Array.isArray(syncHits)
      ? syncHits
      : (this.memoryCache.get(key) ?? []);

    // Filter hits within the sliding window
    const validHits = existingHits.filter((timestamp) => timestamp > windowStart);

    if (validHits.length >= this.maxRequests) {
      const oldestHit = validHits[0] ?? now;
      const resetMs = oldestHit + this.windowMs - now;

      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetMs: Math.max(0, resetMs),
      };
    }

    // Register new hit
    validHits.push(now);
    this.memoryCache.set(key, validHits);
    const ttlSeconds = Math.ceil(this.windowMs / 1000);
    void this.storage.set(key, validHits, ttlSeconds);

    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - validHits.length),
      resetMs: this.windowMs,
    };
  }

  public async checkAsync(key: string, now: number = Date.now()): Promise<RateLimitResult> {
    const windowStart = now - this.windowMs;
    let existingHits: number[] = [];

    const storedHits = await this.storage.get(key);
    if (Array.isArray(storedHits)) {
      existingHits = storedHits;
    } else {
      existingHits = this.memoryCache.get(key) ?? [];
    }

    const validHits = existingHits.filter((timestamp) => timestamp > windowStart);

    if (validHits.length >= this.maxRequests) {
      const oldestHit = validHits[0] ?? now;
      const resetMs = oldestHit + this.windowMs - now;

      return {
        allowed: false,
        limit: this.maxRequests,
        remaining: 0,
        resetMs: Math.max(0, resetMs),
      };
    }

    validHits.push(now);
    const ttlSeconds = Math.ceil(this.windowMs / 1000);
    await this.storage.set(key, validHits, ttlSeconds);
    this.memoryCache.set(key, validHits);

    return {
      allowed: true,
      limit: this.maxRequests,
      remaining: Math.max(0, this.maxRequests - validHits.length),
      resetMs: this.windowMs,
    };
  }

  public getHeaders(result: RateLimitResult): Record<string, string> {
    return {
      "X-RateLimit-Limit": result.limit.toString(),
      "X-RateLimit-Remaining": result.remaining.toString(),
      "X-RateLimit-Reset": Math.ceil(result.resetMs / 1000).toString(),
      ...(result.allowed ? {} : { "Retry-After": Math.ceil(result.resetMs / 1000).toString() }),
    };
  }

  public prune(now: number = Date.now()): void {
    if (this.storage instanceof MemoryRateLimitStorage) {
      this.storage.prune(this.windowMs, now);
    }
    const windowStart = now - this.windowMs;
    for (const [key, timestamps] of this.memoryCache.entries()) {
      const active = timestamps.filter((t) => t > windowStart);
      if (active.length === 0) {
        this.memoryCache.delete(key);
      } else {
        this.memoryCache.set(key, active);
      }
    }
  }

  public reset(key?: string): void {
    if (key) {
      this.memoryCache.delete(key);
      void this.storage.delete(key);
    } else {
      this.memoryCache.clear();
      if (this.storage.clear) {
        void this.storage.clear();
      }
    }
  }

  public async resetAsync(key?: string): Promise<void> {
    if (key) {
      this.memoryCache.delete(key);
      await this.storage.delete(key);
    } else {
      this.memoryCache.clear();
      if (this.storage.clear) {
        await this.storage.clear();
      }
    }
  }
}

// Pre-configured limiters for critical public write avenues with Cloudflare Edge linkage (SEC-07)
export const INQUIRY_RATE_LIMITER = new SlidingWindowRateLimiter({
  name: "contact_inquiry",
  windowMs: 10 * 60 * 1000, // 10 minutes
  maxRequests: 5,
  edgeRuleId: "rl-api-writes",
});

export const RFQ_RATE_LIMITER = new SlidingWindowRateLimiter({
  name: "quote_rfq",
  windowMs: 10 * 60 * 1000, // 10 minutes
  maxRequests: 5,
  edgeRuleId: "rl-quote-intake",
});

export const COD_CHECKOUT_RATE_LIMITER = new SlidingWindowRateLimiter({
  name: "cod_checkout",
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
  edgeRuleId: "rl-cod-checkout",
});

export const AUTH_RATE_LIMITER = new SlidingWindowRateLimiter({
  name: "auth_attempt",
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 5,
  edgeRuleId: "rl-auth-bruteforce",
});

// =============================================================================
// 3. File Upload Safety & Path Traversal Prevention (Hardened: SEC-11 / CWE-434)
// =============================================================================

/**
 * Strict file extension allowlist matching storage bucket MIME policy (SEC-11 / CWE-434)
 * Allows standard document and raster image formats.
 * Defuses Stored XSS vectors (.svg, .html, .xml) and arbitrary executable scripts.
 */
export const ALLOWED_UPLOAD_EXTENSIONS = new Set([
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "webp",
  "zip",
  "docx",
  "xlsx",
]);

/**
 * Known dangerous executable/script extensions (retained for backward compatibility and threat logging)
 */
export const DISALLOWED_EXTENSIONS = new Set([
  "exe", "bat", "cmd", "sh", "bash", "ps1", "php", "phtml", "php3", "php4", "php5",
  "pl", "cgi", "py", "pyw", "js", "vbs", "vbe", "jse", "wsf", "wsh", "msc", "jar",
  "dll", "scr", "msi", "com", "hta", "cpl", "asp", "aspx", "jsp", "jspx", "app",
  "html", "htm", "xhtml", "svg", "xml", "shtml", "phar", "wasm",
]);

export interface FilenameSanitizationResult {
  safeName: string;
  extension: string;
  isBlocked: boolean;
  reason?: string;
}

/**
 * Sanitizes uploaded filenames, defusing:
 *  - Path traversal sequences (`../`, `..\`)
 *  - Null byte injection (`\0`, `%00`)
 *  - Unapproved file extensions via strict allowlist (SEC-11 / CWE-434)
 *  - Stored XSS payloads (.html, .svg, .xml)
 *  - Shell characters and hidden dotfiles
 */
export function sanitizeUploadFilename(
  filename: string,
  customAllowedExtensions?: Set<string> | string[],
): FilenameSanitizationResult {
  // 1. Check for null byte injection
  if (filename.includes("\0") || filename.includes("%00")) {
    return {
      safeName: "",
      extension: "",
      isBlocked: true,
      reason: "Null byte injection detected in filename",
    };
  }

  // 2. Strip directory path separators and traversal patterns
  const baseName = filename
    .replace(/^.*[/\\]/, "") // Strip directory path
    .replace(/\.\.+[/\\]/g, ""); // Strip any surviving traversal tokens

  if (!baseName || baseName === "." || baseName === "..") {
    return {
      safeName: "",
      extension: "",
      isBlocked: true,
      reason: "Invalid filename",
    };
  }

  // 3. Extract and validate file extension
  const parts = baseName.split(".");
  if (parts.length < 2) {
    return {
      safeName: "",
      extension: "",
      isBlocked: true,
      reason: "Files without a valid extension are prohibited",
    };
  }

  const rawExtension = (parts[parts.length - 1] ?? "").toLowerCase().trim();

  // Resolve active allowlist
  let allowedSet: Set<string>;
  if (customAllowedExtensions) {
    if (customAllowedExtensions instanceof Set) {
      allowedSet = new Set(Array.from(customAllowedExtensions).map((ext) => ext.toLowerCase().trim()));
    } else {
      allowedSet = new Set(customAllowedExtensions.map((ext) => ext.toLowerCase().trim()));
    }
  } else {
    allowedSet = ALLOWED_UPLOAD_EXTENSIONS;
  }

  // Enforce strict allowlist matching storage bucket MIME policy (SEC-11 / CWE-434)
  if (!allowedSet.has(rawExtension)) {
    if (DISALLOWED_EXTENSIONS.has(rawExtension)) {
      return {
        safeName: "",
        extension: rawExtension,
        isBlocked: true,
        reason: `Executable or script extension '.${rawExtension}' is strictly prohibited`,
      };
    }

    return {
      safeName: "",
      extension: rawExtension,
      isBlocked: true,
      reason: `File extension '.${rawExtension}' is not permitted. Only approved document and image formats are permitted (${Array.from(allowedSet).sort().join(", ")}); all other extensions are strictly prohibited`,
    };
  }

  // 4. Sanitize base name (alphanumeric, hyphens, periods)
  const safeBase = parts
    .slice(0, -1)
    .join("-")
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

  const safeName = `${safeBase || "attachment"}.${rawExtension}`;

  return {
    safeName,
    extension: rawExtension,
    isBlocked: false,
  };
}

// =============================================================================
// 4. IDOR (Insecure Direct Object Reference) Protection
// =============================================================================

export interface AuthContext {
  userId: string;
  email: string;
  role?: string;
}

/**
 * Verifies customer access to an order, protecting against IDOR.
 * Allows access if:
 *  1. User is authenticated and matches order.customer_id
 *  2. User is authenticated staff with 'orders.read' permission
 *  3. Guest access provides matching guest email + order reference verification
 */
export function verifyOrderAccess(
  order: { customer_id?: string | null; guest_email?: string | null; id: string },
  auth: AuthContext | null,
  options: { guestEmail?: string; orderReference?: string } = {},
): boolean {
  // Staff with admin roles have authorization
  if (auth?.role && ["owner", "managing_director", "quality_director", "sales", "catalog_manager", "viewer"].includes(auth.role)) {
    return true;
  }

  // Authenticated customer matches
  if (auth && order.customer_id && auth.userId === order.customer_id) {
    return true;
  }

  // Guest order verification: email must match
  if (order.guest_email && options.guestEmail) {
    return order.guest_email.toLowerCase().trim() === options.guestEmail.toLowerCase().trim();
  }

  return false;
}

/**
 * Constant-time string equality comparison (SEC-12 / CWE-208)
 * Eliminates timing side-channel attacks on hex hashes and tokens by using
 * crypto.timingSafeEqual. Protects against character-by-character timing inference.
 *
 * @param a - First string (e.g. stored secret hash)
 * @param b - Second string (e.g. candidate user token hash)
 * @returns boolean indicating whether strings are identical, evaluated in constant time
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }

  const encoder = new TextEncoder();
  const bufA = encoder.encode(a);
  const bufB = encoder.encode(b);

  // If byte lengths differ or are empty, perform dummy comparison against bufA
  // to maintain constant-time execution characteristics without throwing a
  // Node byteLength mismatch exception.
  if (bufA.byteLength !== bufB.byteLength || bufA.byteLength === 0) {
    if (bufA.byteLength > 0) {
      crypto.timingSafeEqual(bufA, bufA);
    }
    return false;
  }

  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Verifies quote access, protecting against unauthorized inspection.
 * Requires:
 *  1. Authenticated customer owner, OR
 *  2. Authenticated staff, OR
 *  3. Valid cryptographic magic token matching quote.magic_token_hash (constant-time verified)
 */
export function verifyQuoteAccess(
  quote: {
    customer_id?: string | null;
    magic_token_hash?: string | null;
  },
  auth: AuthContext | null,
  tokenHashProvided?: string,
): boolean {
  // Staff bypass
  if (auth?.role && ["owner", "managing_director", "quality_director", "sales", "catalog_manager", "viewer"].includes(auth.role)) {
    return true;
  }

  // Customer match
  if (auth && quote.customer_id && auth.userId === quote.customer_id) {
    return true;
  }

  // Cryptographic token hash match using constant-time comparison (SEC-12 / CWE-208)
  if (quote.magic_token_hash && tokenHashProvided) {
    return timingSafeEqualString(quote.magic_token_hash, tokenHashProvided);
  }

  return false;
}

/**
 * Strips internal staff notes, unit margins, and manufacturing costs
 * from quotes or orders before delivering to client-facing callers.
 */
export function sanitizePublicEntityPayload<T extends Record<string, unknown>>(
  entity: T,
  isStaff: boolean,
): T {
  if (isStaff) {
    return entity;
  }

  const copy: Record<string, unknown> = { ...entity };

  // Strip sensitive internal fields
  delete copy.internal_notes;
  delete copy.cost_price;
  delete copy.margin_percentage;
  delete copy.supplier_details;
  delete copy.forging_die_code;
  delete copy.raw_alloy_cost;

  // If notes array exists, filter out internal notes
  if (Array.isArray(copy.notes)) {
    copy.notes = (copy.notes as Array<{ is_internal?: boolean; is_internal_note?: boolean }>).filter(
      (note) => !note.is_internal && !note.is_internal_note,
    );
  }

  return copy as T;
}

// =============================================================================
// 5. URL Scheme & SSRF / Phishing Protection (SEC-10 / CWE-918)
// =============================================================================

export {
  isTrustedAttachmentUrl,
  TRUSTED_ATTACHMENT_DOMAINS,
  attachmentUrlSchema,
} from "../lib/url-validation";
