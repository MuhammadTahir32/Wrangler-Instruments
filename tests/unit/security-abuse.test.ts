import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
  CANONICAL_SECURITY_HEADERS,
  SlidingWindowRateLimiter,
  MemoryRateLimitStorage,
  CloudflareKVRateLimitStorage,
  INQUIRY_RATE_LIMITER,
  RFQ_RATE_LIMITER,
  COD_CHECKOUT_RATE_LIMITER,
  AUTH_RATE_LIMITER,
  type KVNamespaceLike,
  sanitizeUploadFilename,
  ALLOWED_UPLOAD_EXTENSIONS,
  DISALLOWED_EXTENSIONS,
  verifyOrderAccess,
  verifyQuoteAccess,
  timingSafeEqualString,
  sanitizePublicEntityPayload,
} from "@/server/security";
import {
  validateStorageFile,
  STORAGE_BUCKETS,
  STORAGE_LIMITS,
} from "@/lib/storage";

describe("Security, Abuse Prevention & RLS Verification Suite (P9-06)", () => {
  // ===========================================================================
  // 1. HTTP Security Headers & CSP
  // ===========================================================================
  describe("1. HTTP Security Headers & Content-Security-Policy", () => {
    it("generates strict Content-Security-Policy blocking dangerous sinks", () => {
      const csp = buildContentSecurityPolicy();

      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'self'");
      expect(csp).toContain("form-action 'self'");
      expect(csp).toContain("https://challenges.cloudflare.com");
      expect(csp).toContain("upgrade-insecure-requests");
    });

    it("applies complete canonical security headers in production mode", () => {
      const headers = applySecurityHeaders(new Headers(), { isDevelopment: false });

      expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(headers.get("X-Frame-Options")).toBe("DENY");
      expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
      expect(headers.get("Permissions-Policy")).toContain("camera=()");
      expect(headers.get("Permissions-Policy")).toContain("microphone=()");
      expect(headers.get("Permissions-Policy")).toContain("geolocation=()");
      expect(headers.get("Cross-Origin-Opener-Policy")).toBe("same-origin");
      expect(headers.get("Cross-Origin-Resource-Policy")).toBe("same-origin");
      expect(headers.get("Strict-Transport-Security")).toBe(
        "max-age=63072000; includeSubDomains; preload",
      );
      expect(headers.get("Content-Security-Policy")).toBeTruthy();
    });

    it("omits HSTS in development to prevent localhost caching issues", () => {
      const headers = applySecurityHeaders(new Headers(), { isDevelopment: true });
      expect(headers.get("Strict-Transport-Security")).toBeNull();
      expect(headers.get("X-Frame-Options")).toBe("DENY");
    });
  });

  // ===========================================================================
  // 2. Sliding-Window Rate Limiting Engine
  // ===========================================================================
  describe("2. Sliding-Window Rate Limiting & Anti-Abuse", () => {
    let limiter: SlidingWindowRateLimiter;

    beforeEach(() => {
      limiter = new SlidingWindowRateLimiter({
        windowMs: 60000, // 1 minute
        maxRequests: 3,
        name: "test_limiter",
      });
    });

    it("permits requests under the threshold and tracks remaining budget", () => {
      const now = 100000;
      const res1 = limiter.check("ip-127.0.0.1", now);
      expect(res1.allowed).toBe(true);
      expect(res1.remaining).toBe(2);

      const res2 = limiter.check("ip-127.0.0.1", now + 100);
      expect(res2.allowed).toBe(true);
      expect(res2.remaining).toBe(1);

      const res3 = limiter.check("ip-127.0.0.1", now + 200);
      expect(res3.allowed).toBe(true);
      expect(res3.remaining).toBe(0);
    });

    it("blocks the 4th request when threshold is 3 and calculates resetMs", () => {
      const now = 100000;
      limiter.check("ip-127.0.0.1", now);
      limiter.check("ip-127.0.0.1", now + 100);
      limiter.check("ip-127.0.0.1", now + 200);

      const blockedRes = limiter.check("ip-127.0.0.1", now + 300);
      expect(blockedRes.allowed).toBe(false);
      expect(blockedRes.remaining).toBe(0);
      expect(blockedRes.resetMs).toBeGreaterThan(0);

      const headers = limiter.getHeaders(blockedRes);
      expect(headers["X-RateLimit-Limit"]).toBe("3");
      expect(headers["X-RateLimit-Remaining"]).toBe("0");
      expect(headers["Retry-After"]).toBeTruthy();
    });

    it("isolates rate limit buckets between different client IP identifiers", () => {
      const now = 100000;
      // Exhaust IP A
      limiter.check("client-a", now);
      limiter.check("client-a", now + 10);
      limiter.check("client-a", now + 20);
      expect(limiter.check("client-a", now + 30).allowed).toBe(false);

      // Client B has clean separate budget
      const clientBRes = limiter.check("client-b", now + 40);
      expect(clientBRes.allowed).toBe(true);
      expect(clientBRes.remaining).toBe(2);
    });

    it("restores request allowance after the sliding window expires", () => {
      const startTime = 1000000;
      limiter.check("client-c", startTime);
      limiter.check("client-c", startTime + 1000);
      limiter.check("client-c", startTime + 2000);
      expect(limiter.check("client-c", startTime + 3000).allowed).toBe(false);

      // Advance clock past the 60s window
      const futureTime = startTime + 65000;
      const renewedRes = limiter.check("client-c", futureTime);
      expect(renewedRes.allowed).toBe(true);
      expect(renewedRes.remaining).toBe(2);
    });

    it("links pre-configured limiters to Cloudflare Edge RATE_LIMIT_MATRIX rules (SEC-07)", () => {
      expect(INQUIRY_RATE_LIMITER.edgeRuleId).toBe("rl-api-writes");
      expect(INQUIRY_RATE_LIMITER.getEdgeRule()?.id).toBe("rl-api-writes");
      expect(INQUIRY_RATE_LIMITER.getEdgeRule()?.action).toBe("managed_challenge");

      expect(RFQ_RATE_LIMITER.edgeRuleId).toBe("rl-quote-intake");
      expect(RFQ_RATE_LIMITER.getEdgeRule()?.id).toBe("rl-quote-intake");
      expect(RFQ_RATE_LIMITER.getEdgeRule()?.action).toBe("managed_challenge");

      expect(COD_CHECKOUT_RATE_LIMITER.edgeRuleId).toBe("rl-cod-checkout");
      expect(COD_CHECKOUT_RATE_LIMITER.getEdgeRule()?.id).toBe("rl-cod-checkout");

      expect(AUTH_RATE_LIMITER.edgeRuleId).toBe("rl-auth-bruteforce");
      expect(AUTH_RATE_LIMITER.getEdgeRule()?.id).toBe("rl-auth-bruteforce");
      expect(AUTH_RATE_LIMITER.getEdgeRule()?.action).toBe("block_429");
    });

    it("persists distributed rate limits across simulated edge isolates via CloudflareKVRateLimitStorage (SEC-07 / CWE-799)", async () => {
      const kvStore = new Map<string, string>();
      const mockKv: KVNamespaceLike = {
        async get(key: string, type?: "text" | "json") {
          const val = kvStore.get(key);
          if (!val) return null;
          return type === "json" ? JSON.parse(val) : val;
        },
        async put(key: string, value: string) {
          kvStore.set(key, value);
        },
        async delete(key: string) {
          kvStore.delete(key);
        },
      };

      const kvStorage = new CloudflareKVRateLimitStorage(mockKv, "test-rl:");

      // Simulate Isolate A (e.g. Frankfurt edge) and Isolate B (e.g. Dubai edge)
      const isolateA = new SlidingWindowRateLimiter({
        name: "distributed_test",
        windowMs: 60000,
        maxRequests: 3,
        storage: kvStorage,
      });

      const isolateB = new SlidingWindowRateLimiter({
        name: "distributed_test",
        windowMs: 60000,
        maxRequests: 3,
        storage: kvStorage,
      });

      expect(isolateA.isDistributed()).toBe(true);
      expect(isolateB.isDistributed()).toBe(true);

      const now = 2000000;
      // Request 1 arrives at Isolate A
      const res1 = await isolateA.checkAsync("client-global-ip", now);
      expect(res1.allowed).toBe(true);
      expect(res1.remaining).toBe(2);

      // Request 2 arrives at Isolate B (different worker isolate, shared KV)
      const res2 = await isolateB.checkAsync("client-global-ip", now + 50);
      expect(res2.allowed).toBe(true);
      expect(res2.remaining).toBe(1);

      // Request 3 arrives at Isolate A
      const res3 = await isolateA.checkAsync("client-global-ip", now + 100);
      expect(res3.allowed).toBe(true);
      expect(res3.remaining).toBe(0);

      // Request 4 arrives at Isolate B — must be BLOCKED across distributed edge
      const res4 = await isolateB.checkAsync("client-global-ip", now + 150);
      expect(res4.allowed).toBe(false);
      expect(res4.remaining).toBe(0);
      expect(res4.resetMs).toBeGreaterThan(0);
    });

    it("handles KV network faults gracefully without throwing", async () => {
      const brokenKv: KVNamespaceLike = {
        async get() {
          throw new Error("Cloudflare KV connection timeout");
        },
        async put() {
          throw new Error("Cloudflare KV write failure");
        },
        async delete() {
          throw new Error("Cloudflare KV delete failure");
        },
      };

      const resilientLimiter = new SlidingWindowRateLimiter({
        name: "faulty_kv_test",
        windowMs: 60000,
        maxRequests: 5,
        storage: new CloudflareKVRateLimitStorage(brokenKv),
      });

      // Must fall back to local memory without crashing
      const result = await resilientLimiter.checkAsync("ip-test-fault");
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4);
    });
  });

  // ===========================================================================
  // 3. File Upload Safety & Path Traversal Prevention
  // ===========================================================================
  describe("3. File Upload Safety & Path Traversal Prevention", () => {
    it("strictly blocks executable and script extensions", () => {
      const dangerousFiles = [
        "payload.exe",
        "shell.sh",
        "backdoor.php",
        "malware.bat",
        "trojan.dll",
        "script.vbs",
        "exploit.py",
        "worm.js",
        "app.jar",
        "attack.jsp",
        "rootkit.msi",
      ];

      dangerousFiles.forEach((filename) => {
        const result = sanitizeUploadFilename(filename);
        expect(result.isBlocked, `Expected ${filename} to be blocked`).toBe(true);
        expect(result.reason).toContain("strictly prohibited");
      });
    });

    it("blocks null byte injection attacks", () => {
      const nullByteAttacks = [
        "specifications.pdf\0.exe",
        "blueprint.dwg%00.php",
        "contract.pdf\u0000.bat",
      ];

      nullByteAttacks.forEach((filename) => {
        const result = sanitizeUploadFilename(filename);
        expect(result.isBlocked).toBe(true);
        expect(result.reason).toContain("Null byte injection detected");
      });
    });

    it("neutralizes directory path traversal sequences", () => {
      const traversalAttempts = [
        "../../../../etc/passwd.pdf",
        "..\\..\\windows\\system32\\calc.png",
        "uploads/sub/../../tender-specs.xlsx",
        "....//....//blueprint.zip",
      ];

      traversalAttempts.forEach((filename) => {
        const result = sanitizeUploadFilename(filename);
        expect(result.isBlocked).toBe(false);
        expect(result.safeName).not.toContain("/");
        expect(result.safeName).not.toContain("\\");
        expect(result.safeName).not.toContain("..");
      });
    });

    it("strictly blocks unapproved file extensions and Stored XSS vectors (SEC-11 / CWE-434)", () => {
      const xssAndDisallowedFiles = [
        "vector-badge.svg",
        "malicious.html",
        "phishing.htm",
        "exploit.xhtml",
        "payload.xml",
        "server.shtml",
        "drawing.dwg",
        "cad.step",
        "data.csv",
        "unknown.xyz",
      ];

      xssAndDisallowedFiles.forEach((filename) => {
        const result = sanitizeUploadFilename(filename);
        expect(result.isBlocked, `Expected ${filename} to be blocked`).toBe(true);
        expect(result.reason).toContain("strictly prohibited");
      });
    });

    it("strictly allows only approved document and image formats matching storage bucket policy (SEC-11)", () => {
      const approvedFiles = [
        "catalogue-specification.pdf",
        "specimen-photo.jpg",
        "macro-detail.jpeg",
        "clamp-profile.png",
        "surface-finish.webp",
        "complete-dossier.zip",
        "boq-requirements.docx",
        "order-breakdown.xlsx",
      ];

      approvedFiles.forEach((filename) => {
        const result = sanitizeUploadFilename(filename);
        expect(result.isBlocked, `Expected ${filename} to be allowed`).toBe(false);
        expect(result.safeName).toBeDefined();
      });

      expect(ALLOWED_UPLOAD_EXTENSIONS.has("pdf")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("jpg")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("jpeg")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("png")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("webp")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("zip")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("docx")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("xlsx")).toBe(true);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("svg")).toBe(false);
      expect(ALLOWED_UPLOAD_EXTENSIONS.has("html")).toBe(false);
    });

    it("supports customizable allowlist option parameter", () => {
      const customAllow = new Set(["custom", "step"]);
      const customResult = sanitizeUploadFilename("blueprint.step", customAllow);
      expect(customResult.isBlocked).toBe(false);
      expect(customResult.safeName).toBe("blueprint.step");

      const blockedResult = sanitizeUploadFilename("document.pdf", customAllow);
      expect(blockedResult.isBlocked).toBe(true);
    });

    it("sanitizes spaces, special symbols, and creates safe canonical filenames", () => {
      const messyFilename = "Tender Spec (Version #2) [FINAL]!.PDF";
      const result = sanitizeUploadFilename(messyFilename);

      expect(result.isBlocked).toBe(false);
      expect(result.extension).toBe("pdf");
      expect(result.safeName).toBe("tender-spec-version-2-final.pdf");
    });

    it("enforces bucket storage byte limits via validateStorageFile", () => {
      // Quote attachments limit: 50 MB
      const quoteLimitBytes = STORAGE_LIMITS[STORAGE_BUCKETS.quoteAttachments];
      expect(
        validateStorageFile(STORAGE_BUCKETS.quoteAttachments, {
          size: quoteLimitBytes - 1024,
          type: "application/pdf",
        }).valid,
      ).toBe(true);

      expect(
        validateStorageFile(STORAGE_BUCKETS.quoteAttachments, {
          size: quoteLimitBytes + 1024,
          type: "application/pdf",
        }).valid,
      ).toBe(false);

      // Product media limit: 10 MB
      const mediaLimitBytes = STORAGE_LIMITS[STORAGE_BUCKETS.productMedia];
      expect(
        validateStorageFile(STORAGE_BUCKETS.productMedia, {
          size: mediaLimitBytes + 1,
          type: "image/webp",
        }).valid,
      ).toBe(false);

      // Rejects disallowed MIME types
      expect(
        validateStorageFile(STORAGE_BUCKETS.documents, {
          size: 1024,
          type: "application/x-msdownload",
        }).valid,
      ).toBe(false);
    });
  });

  // ===========================================================================
  // 4. IDOR (Insecure Direct Object Reference) Protection
  // ===========================================================================
  describe("4. IDOR Protection & Boundary Isolation", () => {
    const mockOrder = {
      id: "ord-1111",
      customer_id: "user-alpha-123",
      guest_email: "guest.alpha@hospital.org",
    };

    it("allows the authenticated order owner to access their order", () => {
      const auth = { userId: "user-alpha-123", email: "alpha@hospital.org" };
      expect(verifyOrderAccess(mockOrder, auth)).toBe(true);
    });

    it("rejects unauthorized authenticated customer attempting IDOR across orders", () => {
      const attackerAuth = { userId: "user-beta-999", email: "attacker@bad.org" };
      expect(verifyOrderAccess(mockOrder, attackerAuth)).toBe(false);
    });

    it("allows staff role to inspect customer orders for operational fulfillment", () => {
      const staffAuth = { userId: "staff-001", email: "sales@wrangler.com", role: "sales" };
      expect(verifyOrderAccess(mockOrder, staffAuth)).toBe(true);
    });

    it("protects guest orders by requiring matching verified guest email", () => {
      expect(
        verifyOrderAccess(mockOrder, null, { guestEmail: "guest.alpha@hospital.org" }),
      ).toBe(true);

      expect(
        verifyOrderAccess(mockOrder, null, { guestEmail: "other.intruder@domain.com" }),
      ).toBe(false);
    });

    it("enforces cryptographic magic token verification for RFQ quote status", () => {
      const mockQuote = {
        customer_id: null,
        magic_token_hash: "sha256-verified-token-hash-789xyz",
      };

      // Correct token hash allows access
      expect(verifyQuoteAccess(mockQuote, null, "sha256-verified-token-hash-789xyz")).toBe(true);

      // Guessing sequential IDs or incorrect tokens fails
      expect(verifyQuoteAccess(mockQuote, null, "guessed-token-hash")).toBe(false);
      expect(verifyQuoteAccess(mockQuote, null, undefined)).toBe(false);
    });

    it("eliminates timing side-channels with constant-time comparison (SEC-12 / CWE-208)", () => {
      const validHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
      const matchingHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
      const lastByteDiff = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b856";
      const firstByteDiff = "f3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
      const shortHash = "e3b0c44298fc1c14";

      // Constant-time utility verification
      expect(timingSafeEqualString(validHash, matchingHash)).toBe(true);
      expect(timingSafeEqualString(validHash, lastByteDiff)).toBe(false);
      expect(timingSafeEqualString(validHash, firstByteDiff)).toBe(false);
      expect(timingSafeEqualString(validHash, shortHash)).toBe(false);
      expect(timingSafeEqualString(validHash, "")).toBe(false);
      expect(timingSafeEqualString("", "")).toBe(false);
      expect(timingSafeEqualString(null as unknown as string, validHash)).toBe(false);
      expect(timingSafeEqualString(validHash, undefined as unknown as string)).toBe(false);

      // verifyQuoteAccess integration with 64-character SHA-256 tokens
      const realQuote = {
        customer_id: null,
        magic_token_hash: validHash,
      };

      expect(verifyQuoteAccess(realQuote, null, matchingHash)).toBe(true);
      expect(verifyQuoteAccess(realQuote, null, lastByteDiff)).toBe(false);
      expect(verifyQuoteAccess(realQuote, null, firstByteDiff)).toBe(false);
      expect(verifyQuoteAccess(realQuote, null, shortHash)).toBe(false);
      expect(verifyQuoteAccess(realQuote, null, "")).toBe(false);
    });

    it("sanitizes public entity payloads by stripping internal staff margins and notes", () => {
      const rawOrderPayload = {
        id: "ord-777",
        total_pkr: 45000,
        cost_price: 28000,
        margin_percentage: 37.7,
        raw_alloy_cost: 15000,
        internal_notes: "Hospital requested 5% discount, approved by Director.",
        notes: [
          { text: "Courier dispatch scheduled via TCS", is_internal: false },
          { text: "Batch metallurgical hardness re-tested 54 HRC", is_internal: true },
        ],
      };

      // Customer view
      const sanitized = sanitizePublicEntityPayload(rawOrderPayload, false);
      expect(sanitized.total_pkr).toBe(45000);
      expect(sanitized).not.toHaveProperty("cost_price");
      expect(sanitized).not.toHaveProperty("margin_percentage");
      expect(sanitized).not.toHaveProperty("raw_alloy_cost");
      expect(sanitized).not.toHaveProperty("internal_notes");
      expect(sanitized.notes).toHaveLength(1);
      expect(sanitized.notes[0].text).toContain("Courier dispatch");

      // Staff view retains full audit trail
      const staffView = sanitizePublicEntityPayload(rawOrderPayload, true);
      expect(staffView).toHaveProperty("cost_price", 28000);
      expect(staffView).toHaveProperty("margin_percentage", 37.7);
      expect(staffView.notes).toHaveLength(2);
    });
  });

  // ===========================================================================
  // 5. Secrets Scanning & Zero Service-Role Leak Audit
  // ===========================================================================
  describe("5. Secrets Scanning & Zero-Leak Audit", () => {
    it("verifies SUPABASE_SERVICE_ROLE_KEY is absent from client-side bundles", () => {
      const clientDirs = [
        path.resolve(process.cwd(), "src/features"),
        path.resolve(process.cwd(), "src/components"),
        path.resolve(process.cwd(), "src/routes"),
        path.resolve(process.cwd(), "src/lib"),
      ];

      const forbiddenPattern = /SUPABASE_SERVICE_ROLE_KEY/g;

      function scanDir(dirPath: string): string[] {
        let violations: string[] = [];
        if (!fs.existsSync(dirPath)) return violations;

        const entries = fs.readdirSync(dirPath, { withFileTypes: true });
        for (const entry of entries) {
          const fullPath = path.join(dirPath, entry.name);
          if (entry.isDirectory()) {
            violations = violations.concat(scanDir(fullPath));
          } else if (entry.isFile() && /\.(tsx?|jsx?)$/.test(entry.name)) {
            const content = fs.readFileSync(fullPath, "utf-8");
            if (forbiddenPattern.test(content)) {
              violations.push(fullPath);
            }
          }
        }
        return violations;
      }

      const leaks: string[] = [];
      clientDirs.forEach((dir) => {
        leaks.push(...scanDir(dir));
      });

      expect(
        leaks,
        `Found service role key references in client code: ${leaks.join(", ")}`,
      ).toHaveLength(0);
    });

    it("verifies .gitignore properly ignores sensitive environment files", () => {
      const gitignorePath = path.resolve(process.cwd(), ".gitignore");
      expect(fs.existsSync(gitignorePath)).toBe(true);

      const content = fs.readFileSync(gitignorePath, "utf-8");
      expect(content).toMatch(/^\.env$/m);
      expect(content).toMatch(/^\.dev\.vars$/m);
    });

    it("verifies .env.example contains only placeholder credentials", () => {
      const envExamplePath = path.resolve(process.cwd(), ".env.example");
      expect(fs.existsSync(envExamplePath)).toBe(true);

      const content = fs.readFileSync(envExamplePath, "utf-8");
      // Must not contain production secrets
      expect(content).not.toMatch(/re_[a-zA-Z0-9]{20,}/); // Resend prod key format
      expect(content).not.toMatch(/eyJh[a-zA-Z0-9_-]{50,}/); // Real JWT secret
      expect(content).toMatch(/(your-project|placeholder)/);
    });
  });
});
