/**
 * Edge Security, WAF & Zero Trust Access Unit Test Suite (P11-03)
 * Wrangler Surgical Instruments · Cloudflare Perimeter Defense Verification
 */

import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import {
  WAF_RULES_MATRIX,
  RATE_LIMIT_MATRIX,
  ZERO_TRUST_ACCESS_POLICY,
  TURNSTILE_CONFIG,
  CANONICAL_SECURITY_HEADERS,
  EDGE_SECURITY_MATRIX,
} from "@/server/edge-security/config";
import {
  verifyTurnstileToken,
  validateCloudflareAccessHeaders,
  verifyCloudflareAccessJwtSignature,
  validateCloudflareAccessHeadersAsync,
  buildEdgeContentSecurityPolicy,
  synthesizeEdgeSecurityHeaders,
} from "@/server/edge-security/verifier";
import type { CloudflareJwks } from "@/server/edge-security/types";
import { runEdgeSecurityAudit } from "../../scripts/verify-edge-security.js";

describe("Edge Security, WAF & Zero Trust Access Suite (P11-03)", () => {
  describe("Cloudflare WAF Rules Matrix", () => {
    it("configures all 4 required edge perimeter WAF rules", () => {
      expect(WAF_RULES_MATRIX).toHaveLength(4);

      const probeRule = WAF_RULES_MATRIX.find((r) => r.id === "waf-block-prohibited-probes");
      expect(probeRule).toBeDefined();
      expect(probeRule?.action).toBe("block");
      expect(probeRule?.expression).toContain("/.env");
      expect(probeRule?.expression).toContain("/wp-admin");
      expect(probeRule?.expression).toContain("/.git");

      const owaspRule = WAF_RULES_MATRIX.find((r) => r.id === "waf-owasp-sqli-xss-mitigation");
      expect(owaspRule).toBeDefined();
      expect(owaspRule?.action).toBe("managed_challenge");
      expect(owaspRule?.expression).toContain("cf.threat_score >= 15");

      const botRule = WAF_RULES_MATRIX.find((r) => r.id === "waf-bot-fight-forms");
      expect(botRule).toBeDefined();
      expect(botRule?.action).toBe("managed_challenge");
      expect(botRule?.expression).toContain("/quote");
      expect(botRule?.expression).toContain("/checkout");

      const adminRule = WAF_RULES_MATRIX.find((r) => r.id === "waf-admin-threat-isolation");
      expect(adminRule).toBeDefined();
      expect(adminRule?.action).toBe("managed_challenge");
      expect(adminRule?.expression).toContain("/admin");
    });
  });

  describe("Cloudflare Edge Rate Limiting Matrix", () => {
    it("enforces strict 5-request brute-force rate limit on authentication", () => {
      const authRule = RATE_LIMIT_MATRIX.find((r) => r.id === "rl-auth-bruteforce");
      expect(authRule).toBeDefined();
      expect(authRule?.pathPattern).toBe("/auth/*");
      expect(authRule?.maxRequests).toBe(5);
      expect(authRule?.windowSeconds).toBe(60);
      expect(authRule?.action).toBe("block_429");
      expect(authRule?.mitigationTimeoutSeconds).toBe(900); // 15 min
    });

    it("protects write endpoints, quote intake, and COD checkout against spam", () => {
      const apiRule = RATE_LIMIT_MATRIX.find((r) => r.id === "rl-api-writes");
      expect(apiRule).toBeDefined();
      expect(apiRule?.maxRequests).toBe(30);

      const quoteRule = RATE_LIMIT_MATRIX.find((r) => r.id === "rl-quote-intake");
      expect(quoteRule).toBeDefined();
      expect(quoteRule?.maxRequests).toBe(10);
      expect(quoteRule?.windowSeconds).toBe(300);

      const codRule = RATE_LIMIT_MATRIX.find((r) => r.id === "rl-cod-checkout");
      expect(codRule).toBeDefined();
      expect(codRule?.maxRequests).toBe(10);
      expect(codRule?.windowSeconds).toBe(300);
    });

    it("throttles catalog scraping and search requests", () => {
      const catalogRule = RATE_LIMIT_MATRIX.find((r) => r.id === "rl-catalog-search");
      expect(catalogRule).toBeDefined();
      expect(catalogRule?.pathPattern).toBe("/products");
      expect(catalogRule?.maxRequests).toBe(60);
      expect(catalogRule?.action).toBe("js_challenge");
    });
  });

  describe("Cloudflare Access (Zero Trust) Policy Specification", () => {
    it("enforces corporate @wranglersurgical.com domain and MFA on /admin*", () => {
      expect(ZERO_TRUST_ACCESS_POLICY.path).toBe("/admin*");
      expect(ZERO_TRUST_ACCESS_POLICY.allowedCorporateDomains).toContain("wranglersurgical.com");
      expect(ZERO_TRUST_ACCESS_POLICY.enforceMfa).toBe(true);
      expect(ZERO_TRUST_ACCESS_POLICY.sessionDuration).toBe("8h");
      expect(ZERO_TRUST_ACCESS_POLICY.serviceTokenAuthSupported).toBe(true);
    });

    it("validates Service Token headers for automated CI/CD runners", () => {
      const validServiceHeaders = {
        "CF-Access-Client-Id": "12345678901234567890",
        "CF-Access-Client-Secret": "abcdefghijklmnopqrstuvwxyz12345678901234",
      };

      const result = validateCloudflareAccessHeaders(validServiceHeaders);
      expect(result.isValid).toBe(true);
      expect(result.identityEmail).toContain("@wranglersurgical.com");
      expect(result.roles).toContain("service_runner");
    });

    it("validates Service Token when matching expected credentials are provided (AUD-001)", () => {
      const headers = {
        "CF-Access-Client-Id": "ci-runner-client-id-001",
        "CF-Access-Client-Secret": "super-secret-service-token-secret-at-least-32-chars",
      };

      const result = validateCloudflareAccessHeaders(headers, {
        expectedClientId: "ci-runner-client-id-001",
        expectedClientSecret: "super-secret-service-token-secret-at-least-32-chars",
      });

      expect(result.isValid).toBe(true);
      expect(result.identityEmail).toContain("ci-runne");
      expect(result.roles).toContain("service_runner");
    });

    it("rejects Service Token when credentials do not match expected credentials (AUD-001)", () => {
      const headers = {
        "CF-Access-Client-Id": "ci-runner-client-id-001",
        "CF-Access-Client-Secret": "wrong-secret-client-token-secret-at-least-32-chars",
      };

      const result = validateCloudflareAccessHeaders(headers, {
        expectedClientId: "ci-runner-client-id-001",
        expectedClientSecret: "super-secret-service-token-secret-at-least-32-chars",
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Invalid Cloudflare Access Service Token credentials");
    });

    it("strictly rejects Service Token in production runtime when credentials are not configured on server (AUD-001)", () => {
      const headers = {
        "CF-Access-Client-Id": "12345678901234567890",
        "CF-Access-Client-Secret": "abcdefghijklmnopqrstuvwxyz12345678901234",
      };

      // In production mode with unconfigured server secrets (isTestEnvironment: false)
      const result = validateCloudflareAccessHeaders(headers, {
        isDevelopment: false,
        isTestEnvironment: false,
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("not configured on this server");
    });

    it("rejects missing headers in production mode", () => {
      const result = validateCloudflareAccessHeaders({}, { isDevelopment: false });
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Missing Cf-Access-Jwt-Assertion");
    });

    it("validates valid corporate staff Access JWT and rejects unauthorized external emails", () => {
      // Create a test JWT payload for staff
      const validPayload = {
        email: "sarah.jenkins@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        iss: "https://wrangler.cloudflareaccess.com",
        roles: ["administrator"],
      };

      const base64Valid = Buffer.from(JSON.stringify(validPayload)).toString("base64url");
      const validJwt = `mockHeader.${base64Valid}.mockSignature`;

      const validResult = validateCloudflareAccessHeaders({
        "Cf-Access-Jwt-Assertion": validJwt,
      });

      expect(validResult.isValid).toBe(true);
      expect(validResult.identityEmail).toBe("sarah.jenkins@wranglersurgical.com");
      expect(validResult.roles).toContain("administrator");

      // External intruder attempt
      const intruderPayload = {
        email: "hacker@evil-corp.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      };
      const base64Intruder = Buffer.from(JSON.stringify(intruderPayload)).toString("base64url");
      const intruderJwt = `mockHeader.${base64Intruder}.mockSignature`;

      const intruderResult = validateCloudflareAccessHeaders({
        "Cf-Access-Jwt-Assertion": intruderJwt,
      });

      expect(intruderResult.isValid).toBe(false);
      expect(intruderResult.error).toContain("is not authorized");
    });

    it("rejects expired Access JWTs", () => {
      const expiredPayload = {
        email: "staff@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) - 100, // expired 100s ago
      };
      const base64Expired = Buffer.from(JSON.stringify(expiredPayload)).toString("base64url");
      const expiredJwt = `mockHeader.${base64Expired}.mockSignature`;

      const result = validateCloudflareAccessHeaders({
        "Cf-Access-Jwt-Assertion": expiredJwt,
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("expired");
    });
  });

  describe("Cloudflare Turnstile Verification Engine", () => {
    it("rejects empty, null, or whitespace tokens", async () => {
      const emptyResult = await verifyTurnstileToken("");
      expect(emptyResult.success).toBe(false);
      expect(emptyResult.errorCodes).toContain("missing-input-response");

      const nullResult = await verifyTurnstileToken(null);
      expect(nullResult.success).toBe(false);
    });

    it("accepts Cloudflare standard test tokens for seamless CI testing", async () => {
      const result = await verifyTurnstileToken("mock-test-token");
      expect(result.success).toBe(true);
      expect(result.isMockBypass).toBe(true);

      const standardPassResult = await verifyTurnstileToken("1x00000000000000000000AA");
      expect(standardPassResult.success).toBe(true);
    });

    it("strictly blocks test and mock Turnstile bypass tokens in production mode (VULN-01)", async () => {
      // 1. mock-test-token must be rejected in production
      const mockResult = await verifyTurnstileToken("mock-test-token", {
        isTestEnvironment: false,
      });
      expect(mockResult.success).toBe(false);
      expect(mockResult.errorCodes).toContain("test-token-rejected-in-production");

      // 2. Cloudflare dummy test token 1x00000000000000000000AA must be rejected in production
      const standardResult = await verifyTurnstileToken("1x00000000000000000000AA", {
        isTestEnvironment: false,
      });
      expect(standardResult.success).toBe(false);
      expect(standardResult.errorCodes).toContain("test-token-rejected-in-production");

      // 3. Any mock-turnstile-* token must be rejected in production
      const prefixResult = await verifyTurnstileToken("mock-turnstile-pass-token", {
        isTestEnvironment: false,
      });
      expect(prefixResult.success).toBe(false);
      expect(prefixResult.errorCodes).toContain("test-token-rejected-in-production");
    });
  });

  describe("Canonical Security Headers & CSP Synthesis", () => {
    it("synthesizes canonical security headers with HSTS 2-year preload", () => {
      const headers = synthesizeEdgeSecurityHeaders({ isDevelopment: false });

      expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(headers.get("X-Frame-Options")).toBe("DENY");
      expect(headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
      expect(headers.get("Strict-Transport-Security")).toContain("max-age=63072000");
      expect(headers.get("Strict-Transport-Security")).toContain("preload");
    });

    it("builds strict Content-Security-Policy permitting Cloudflare Turnstile and Supabase", () => {
      const csp = buildEdgeContentSecurityPolicy({ isDevelopment: false });

      expect(csp).toContain("https://challenges.cloudflare.com");
      expect(csp).toContain("https://*.supabase.co");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("upgrade-insecure-requests");
    });

    it("omits HSTS in local development mode", () => {
      const devHeaders = synthesizeEdgeSecurityHeaders({ isDevelopment: true });
      expect(devHeaders.get("Strict-Transport-Security")).toBeNull();
    });
  });

  describe("VULN-06: Cryptographic Signature Verification of Cloudflare Access JWTs", () => {
    async function createSignedTestJwt(payload: Record<string, unknown>, alg = "RS256", kid = "test-cf-kid") {
      const keyPair = await crypto.subtle.generateKey(
        {
          name: "RSASSA-PKCS1-v1_5",
          modulusLength: 2048,
          publicExponent: new Uint8Array([1, 0, 1]),
          hash: "SHA-256",
        },
        true,
        ["sign", "verify"],
      );

      const exportedJwk = await crypto.subtle.exportKey("jwk", keyPair.publicKey);
      exportedJwk.kid = kid;
      exportedJwk.alg = alg;

      const jwks: CloudflareJwks = {
        keys: [exportedJwk as unknown as CloudflareJwks["keys"][0]],
      };

      const header = Buffer.from(JSON.stringify({ alg, kid, typ: "JWT" })).toString("base64url");
      const payloadB64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
      const dataToSign = new TextEncoder().encode(`${header}.${payloadB64}`);

      const signatureBuffer = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, dataToSign);
      const signatureB64 = Buffer.from(signatureBuffer).toString("base64url");

      const jwt = `${header}.${payloadB64}.${signatureB64}`;
      return { jwt, jwks, header, payloadB64, signatureB64 };
    }

    it("cryptographically verifies an authentic RS256 Cloudflare Access JWT against JWKS", async () => {
      const { jwt, jwks } = await createSignedTestJwt({
        email: "sarah.jenkins@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
        iss: "https://wrangler.cloudflareaccess.com",
        roles: ["administrator"],
      });

      const result = await verifyCloudflareAccessJwtSignature(jwt, { jwks });
      expect(result.isValid).toBe(true);
      expect(result.identityEmail).toBe("sarah.jenkins@wranglersurgical.com");
      expect(result.roles).toContain("administrator");
    });

    it("strictly rejects JWT when signature is tampered with (CWE-347)", async () => {
      const { jwt, jwks } = await createSignedTestJwt({
        email: "sarah.jenkins@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // Tamper signature by replacing trailing characters
      const tamperedJwt = jwt.slice(0, -8) + "tampered";
      const result = await verifyCloudflareAccessJwtSignature(tamperedJwt, { jwks });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Cryptographic signature verification failed");
    });

    it("strictly rejects JWT when payload is tampered with after signing", async () => {
      const { jwks, header, signatureB64 } = await createSignedTestJwt({
        email: "sarah.jenkins@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      // Tamper payload to another corporate user without recalculating signature
      const tamperedPayloadB64 = Buffer.from(
        JSON.stringify({
          email: "director@wranglersurgical.com",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString("base64url");

      const forgedJwt = `${header}.${tamperedPayloadB64}.${signatureB64}`;
      const result = await verifyCloudflareAccessJwtSignature(forgedJwt, { jwks });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Cryptographic signature verification failed");
    });

    it("strictly rejects unsecured JWTs with algorithm 'none' (CWE-347)", async () => {
      const header = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          email: "sarah.jenkins@wranglersurgical.com",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString("base64url");

      const unsecuredJwt = `${header}.${payload}.fakesig`;
      const result = await verifyCloudflareAccessJwtSignature(unsecuredJwt);

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Unsecured JWT algorithm 'none' is strictly forbidden");
    });

    it("strictly rejects JWT when signature part is missing or empty in validateCloudflareAccessHeaders", () => {
      const header = Buffer.from(JSON.stringify({ alg: "RS256" })).toString("base64url");
      const payload = Buffer.from(
        JSON.stringify({
          email: "sarah.jenkins@wranglersurgical.com",
          exp: Math.floor(Date.now() / 1000) + 3600,
        }),
      ).toString("base64url");

      const missingSigJwt = `${header}.${payload}.`;
      const result = validateCloudflareAccessHeaders({
        "Cf-Access-Jwt-Assertion": missingSigJwt,
      });

      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Missing cryptographic signature");
    });

    it("asynchronously validates full headers with validateCloudflareAccessHeadersAsync", async () => {
      const { jwt, jwks } = await createSignedTestJwt({
        email: "sarah.jenkins@wranglersurgical.com",
        exp: Math.floor(Date.now() / 1000) + 3600,
      });

      const result = await validateCloudflareAccessHeadersAsync(
        { "Cf-Access-Jwt-Assertion": jwt },
        { jwks },
      );

      expect(result.isValid).toBe(true);
      expect(result.identityEmail).toBe("sarah.jenkins@wranglersurgical.com");
    });
  });

  describe("Automated Edge Security CLI & Report Generator", () => {
    it("executes CLI audit cleanly and writes report artifact", () => {
      const result = runEdgeSecurityAudit();

      expect(result.status).toBe("PASS");
      expect(result.violations).toHaveLength(0);
      expect(result.wafAudit.rulesCount).toBe(4);
      expect(result.rateLimitingAudit.rulesCount).toBe(5);
      expect(result.zeroTrustAccessAudit.spec.enforceMfa).toBe(true);

      const reportPath = path.resolve(process.cwd(), "data/edge-security-audit-report.json");
      expect(fs.existsSync(reportPath)).toBe(true);

      const savedReport = JSON.parse(fs.readFileSync(reportPath, "utf-8"));
      expect(savedReport.status).toBe("PASS");
    });
  });
});
