import { describe, it, expect, vi, beforeEach } from "vitest";
import { handleApiRequest } from "@/server/api-handler";
import * as transactions from "@/server/transactions";
import * as outboxProcessor from "@/server/email/outbox-processor";
import {
  COD_CHECKOUT_RATE_LIMITER,
  RFQ_RATE_LIMITER,
  INQUIRY_RATE_LIMITER,
  type KVNamespaceLike,
} from "@/server/security";
import worker from "@/worker";

describe("Edge API Handler & Cloudflare Worker Gateway (AUDIT-02)", () => {
  beforeEach(() => {
    COD_CHECKOUT_RATE_LIMITER.reset();
    RFQ_RATE_LIMITER.reset();
    INQUIRY_RATE_LIMITER.reset();
  });
  describe("Routing & Dispatch Behavior", () => {
    it("returns null for non-API routes allowing static asset passthrough", async () => {
      const request = new Request("https://wranglersurgical.com/catalog/forceps");
      const response = await handleApiRequest(request);
      expect(response).toBeNull();
    });

    it("returns 204 with security headers on OPTIONS preflight requests", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "OPTIONS",
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(204);
      expect(response!.headers.get("Allow")).toBe("GET, POST, OPTIONS");
      expect(response!.headers.get("X-Content-Type-Options")).toBe("nosniff");
    });

    it("returns 404 with JSON error for unrecognized /api routes", async () => {
      const request = new Request("https://wranglersurgical.com/api/v1/nonexistent");
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(404);
      const json = await response!.json();
      expect(json.error).toBe("Not Found");
    });

    it("dispatches GET /api/health/live to health check handler", async () => {
      const request = new Request("https://wranglersurgical.com/api/health/live");
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      const json = await response!.json();
      expect(json.status).toBe("alive");
    });

    it("dispatches GET /api/health/ready to readiness probe", async () => {
      const request = new Request("https://wranglersurgical.com/api/health/ready");
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      const json = await response!.json();
      expect(typeof json.ready).toBe("boolean");
    });
  });

  describe("POST /api/checkout Endpoint", () => {
    it("rejects non-POST HTTP methods with 405 Method Not Allowed", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "GET",
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(405);
      const json = await response!.json();
      expect(json.error).toBe("Method Not Allowed");
    });

    it("rejects missing or empty payload with 400 Bad Request", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(400);
      const json = await response!.json();
      expect(json.error).toMatch(/Missing or invalid checkout payload/i);
    });

    it("rejects invalid JSON body with 400 Bad Request", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{ invalid json",
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(400);
    });

    it("rejects checkout when Turnstile token is missing or rejected", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [{ variant_id: "v-1", quantity: 2 }],
            shipping_address: { city: "Lahore" },
          },
          turnstileToken: null,
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(403);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Turnstile/i);
    });

    it("successfully places COD order with valid payload and token in test runtime", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [
              {
                variant_id: "v-1",
                sku: "WR-101",
                product_name: "Mayo Scissors",
                quantity: 2,
                unit_price_pkr: 2500,
              },
            ],
            shipping_address: {
              full_name: "Dr. Test User",
              phone: "0300-1234567",
              city: "Lahore",
              province: "Punjab",
              street_address: "Mall Road 10",
              postal_code: "54000",
            },
            guest_info: {
              full_name: "Dr. Test User",
              phone: "0300-1234567",
              email: "test@hospital.pk",
            },
            delivery_zone_code: "ZONE_MAJOR_URBAN",
          },
          idempotencyKey: "test-idem-key-checkout-01",
          turnstileToken: "mock-turnstile-checkout-token",
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      const json = await response!.json();
      expect(json.success).toBe(true);
      expect(json.turnstileVerified).toBe(true);
      expect(json.data.order_number).toBeDefined();
    });

    it("extracts client IP from cf-connecting-ip and forwards to placeCodOrderWithTurnstile (AUDIT-08)", async () => {
      const spy = vi.spyOn(transactions, "placeCodOrderWithTurnstile");
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "cf-connecting-ip": "203.0.113.195",
        },
        body: JSON.stringify({
          payload: {
            items: [{ variant_id: "v-1", quantity: 2 }],
            shipping_address: { city: "Lahore" },
          },
          turnstileToken: "mock-turnstile-checkout-token",
        }),
      });
      const runtimeEnv = { CLOUDFLARE_TURNSTILE_SECRET_KEY: "0x4AAAAAAASecretCheckout" };
      const response = await handleApiRequest(request, runtimeEnv);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ items: [{ variant_id: "v-1", quantity: 2 }] }),
        undefined,
        "mock-turnstile-checkout-token",
        runtimeEnv,
        "203.0.113.195",
      );
      spy.mockRestore();
    });

    it("attaches RFC rate limit headers to responses (AUDIT-09)", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.headers.get("X-RateLimit-Limit")).toBe("5");
      expect(response!.headers.get("X-RateLimit-Remaining")).toBe("4");
      expect(response!.headers.get("X-RateLimit-Reset")).toBeTruthy();
    });

    it("blocks checkout requests with HTTP 429 when rate limit is exceeded (AUDIT-09)", async () => {
      const clientIp = "192.0.2.77";
      const makeRequest = () =>
        new Request("https://wranglersurgical.com/api/checkout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "cf-connecting-ip": clientIp,
          },
          body: JSON.stringify({
            payload: {
              items: [{ variant_id: "v-1", quantity: 1 }],
              shipping_address: { city: "Lahore" },
            },
            turnstileToken: "mock-turnstile-checkout-token",
          }),
        });

      // Exhaust 5 allowed attempts
      for (let i = 0; i < 5; i++) {
        const res = await handleApiRequest(makeRequest());
        expect(res).not.toBeNull();
        expect(res!.status).toBe(200);
      }

      // 6th attempt must be rejected with 429 Too Many Requests
      const blockedRes = await handleApiRequest(makeRequest());
      expect(blockedRes).not.toBeNull();
      expect(blockedRes!.status).toBe(429);
      expect(blockedRes!.headers.get("X-RateLimit-Remaining")).toBe("0");
      expect(blockedRes!.headers.get("Retry-After")).toBeTruthy();
      const json = await blockedRes!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Too many checkout requests/i);
    });

    it("returns HTTP 503 when database transaction service is unavailable in live runtime (AUDIT-12)", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [{ variant_id: "var-1", quantity: 1 }],
            shipping_address: { city: "Lahore" },
          },
          turnstileToken: "mock-turnstile-checkout-token",
        }),
      });

      const response = await handleApiRequest(request, { ENVIRONMENT: "production" });
      expect(response).not.toBeNull();
      expect(response!.status).toBe(503);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Database transaction service unavailable/i);
    });

    it("rejects oversized request body with HTTP 413 Payload Too Large (AUDIT-15)", async () => {
      const request = new Request("https://wranglersurgical.com/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "2097152", // 2MB
        },
        body: JSON.stringify({ payload: { test: "oversized" } }),
      });

      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(413);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Payload Too Large.*1MB/i);
    });
  });

  describe("POST /api/quote Endpoint", () => {
    it("rejects non-POST HTTP methods with 405 Method Not Allowed", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "GET",
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(405);
    });

    it("rejects missing payload with 400 Bad Request", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(400);
      const json = await response!.json();
      expect(json.error).toMatch(/Missing or invalid quote payload/i);
    });

    it("rejects quote submission when Turnstile token is missing or rejected", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [{ sku: "WR-201", quantity: 50 }],
          },
          turnstileToken: null,
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(403);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Turnstile/i);
    });

    it("successfully submits RFQ quote with valid payload and token in test runtime", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [
              {
                sku: "WR-201-160",
                product_name: "Metzenbaum Scissors",
                requested_quantity: 100,
              },
            ],
            guest_info: {
              full_name: "Dr. Alexander Wright",
              email: "alex@nhs.co.uk",
              phone: "+44 7911 123456",
              company_name: "Wright Surgical Clinic",
              procurement_type: "hospital_direct",
            },
            destination_country: "United Kingdom",
            target_currency: "USD",
          },
          turnstileToken: "mock-turnstile-quote-token",
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      const json = await response!.json();
      expect(json.success).toBe(true);
      expect(json.turnstileVerified).toBe(true);
      expect(json.data.quote_number).toBeDefined();
    });

    it("extracts client IP from x-forwarded-for and forwards to submitQuoteWithTurnstile (AUDIT-08)", async () => {
      const spy = vi.spyOn(transactions, "submitQuoteWithTurnstile");
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.42, 10.0.0.1",
        },
        body: JSON.stringify({
          payload: {
            items: [{ sku: "WR-201-160", requested_quantity: 100 }],
            guest_info: { email: "dr@hospital.uk" },
          },
          turnstileToken: "mock-turnstile-quote-token",
        }),
      });
      const runtimeEnv = { CLOUDFLARE_TURNSTILE_SECRET_KEY: "0x4AAAAAAASecretQuote" };
      const response = await handleApiRequest(request, runtimeEnv);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ items: [{ sku: "WR-201-160", requested_quantity: 100 }] }),
        undefined,
        "mock-turnstile-quote-token",
        runtimeEnv,
        "198.51.100.42",
      );
      spy.mockRestore();
    });

    it("forwards idempotencyKey to submitQuoteWithTurnstile when provided in quote payload (AUDIT-16)", async () => {
      const spy = vi
        .spyOn(transactions, "submitQuoteWithTurnstile")
        .mockResolvedValueOnce({
          success: true,
          turnstileVerified: true,
          data: {
            quote_id: "quote-idem-123",
            quote_number: "WS-RFQ-IDEM",
            status: "submitted",
            idempotency_key: "idem-quote-unique-abc",
          },
        });

      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "cf-connecting-ip": "198.51.100.42",
        },
        body: JSON.stringify({
          payload: {
            items: [{ sku: "WR-201-160", requested_quantity: 100 }],
            guest_info: { email: "dr@hospital.uk" },
          },
          idempotencyKey: "idem-quote-unique-abc",
          turnstileToken: "mock-turnstile-quote-token",
        }),
      });
      const runtimeEnv = { CLOUDFLARE_TURNSTILE_SECRET_KEY: "0x4AAAAAAASecretQuote" };
      const response = await handleApiRequest(request, runtimeEnv);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      expect(spy).toHaveBeenCalledWith(
        expect.objectContaining({ items: [{ sku: "WR-201-160", requested_quantity: 100 }] }),
        "idem-quote-unique-abc",
        "mock-turnstile-quote-token",
        runtimeEnv,
        "198.51.100.42",
      );
      spy.mockRestore();
    });

    it("blocks quote requests with HTTP 429 when rate limit is exceeded (AUDIT-09)", async () => {
      const clientIp = "192.0.2.88";
      const makeRequest = () =>
        new Request("https://wranglersurgical.com/api/quote", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "cf-connecting-ip": clientIp,
          },
          body: JSON.stringify({
            payload: {
              items: [{ sku: "WR-201-160", requested_quantity: 10 }],
              guest_info: { email: "buyer@clinic.de" },
            },
            turnstileToken: "mock-turnstile-quote-token",
          }),
        });

      // Exhaust 5 allowed attempts
      for (let i = 0; i < 5; i++) {
        const res = await handleApiRequest(makeRequest());
        expect(res).not.toBeNull();
        expect(res!.status).toBe(200);
      }

      // 6th attempt must be rejected with 429 Too Many Requests
      const blockedRes = await handleApiRequest(makeRequest());
      expect(blockedRes).not.toBeNull();
      expect(blockedRes!.status).toBe(429);
      expect(blockedRes!.headers.get("X-RateLimit-Remaining")).toBe("0");
      expect(blockedRes!.headers.get("Retry-After")).toBeTruthy();
      const json = await blockedRes!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Too many quote requests/i);
    });

    it("returns HTTP 503 when database transaction service is unavailable in live runtime (AUDIT-12)", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payload: {
            items: [{ product_id: "prod-1", quantity: 10 }],
            guest_info: { email: "buyer@clinic.de" },
          },
          turnstileToken: "mock-turnstile-quote-token",
        }),
      });

      const response = await handleApiRequest(request, { ENVIRONMENT: "production" });
      expect(response).not.toBeNull();
      expect(response!.status).toBe(503);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Database transaction service unavailable/i);
    });

    it("rejects oversized request body with HTTP 413 Payload Too Large (AUDIT-15)", async () => {
      const request = new Request("https://wranglersurgical.com/api/quote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "2097152", // 2MB
        },
        body: JSON.stringify({ payload: { test: "oversized" } }),
      });

      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(413);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Payload Too Large.*1MB/i);
    });
  });

  describe("POST /api/inquiries Endpoint", () => {
    it("rejects non-POST HTTP methods with 405 Method Not Allowed", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "GET",
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(405);
    });

    it("rejects invalid inquiry payload with 400 Bad Request", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "" }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(400);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toBe("Validation failed");
    });

    it("rejects inquiry with untrusted attachment URL", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Dr. Evil",
          email: "evil@attacker.com",
          country_code: "US",
          inquiry_type: "general",
          message: "Malicious payload inquiry test with phishing attachment",
          turnstile_token: "mock-turnstile-token",
          attachment_url: "https://evil-phishing.com/exploit.pdf",
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(400);
      const json = await response!.json();
      expect(json.fieldErrors?.attachment_url).toBeDefined();
    });

    it("successfully accepts valid inquiry with trusted attachment and token", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Dr. Safe User",
          email: "safe@hospital.de",
          country_code: "DE",
          inquiry_type: "r_and_d_custom",
          message: "Inquiry about tungsten carbide scissors specification",
          turnstile_token: "mock-turnstile-token",
          attachment_url: "https://wranglersurgical.com/uploads/spec.pdf",
        }),
      });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      const json = await response!.json();
      expect(json.success).toBe(true);
      expect(json.inquiryId).toBeDefined();
    });

    it("blocks inquiry requests with HTTP 429 when rate limit is exceeded (AUDIT-09)", async () => {
      const clientIp = "192.0.2.99";
      const makeRequest = () =>
        new Request("https://wranglersurgical.com/api/inquiries", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "cf-connecting-ip": clientIp,
          },
          body: JSON.stringify({
            name: "Dr. Repeat User",
            email: "repeat@hospital.de",
            country_code: "DE",
            inquiry_type: "general",
            message: "Testing inquiry rate limiting threshold",
            turnstile_token: "mock-turnstile-token",
          }),
        });

      // Exhaust 5 allowed attempts
      for (let i = 0; i < 5; i++) {
        const res = await handleApiRequest(makeRequest());
        expect(res).not.toBeNull();
        expect(res!.status).toBe(200);
      }

      // 6th attempt must be rejected with 429 Too Many Requests
      const blockedRes = await handleApiRequest(makeRequest());
      expect(blockedRes).not.toBeNull();
      expect(blockedRes!.status).toBe(429);
      expect(blockedRes!.headers.get("X-RateLimit-Remaining")).toBe("0");
      expect(blockedRes!.headers.get("Retry-After")).toBeTruthy();
      const json = await blockedRes!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Too many inquiries/i);
    });

    it("returns HTTP 503 when database service is unavailable in live runtime (AUDIT-12)", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Dr. Production User",
          email: "user@hospital.de",
          country_code: "DE",
          inquiry_type: "general",
          message: "Testing 503 database service failure",
          turnstile_token: "mock-turnstile-token",
        }),
      });

      const response = await handleApiRequest(request, { ENVIRONMENT: "production" });
      expect(response).not.toBeNull();
      expect(response!.status).toBe(503);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Database service unavailable/i);
    });

    it("supports distributed Cloudflare KV storage adapter for rate limiting (AUDIT-09)", async () => {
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

      const runtimeEnv = { RATE_LIMIT_KV: mockKv };
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "cf-connecting-ip": "203.0.113.88",
        },
        body: JSON.stringify({
          name: "Dr. KV Test",
          email: "kv@hospital.de",
          country_code: "DE",
          inquiry_type: "general",
          message: "Testing KV distributed rate limiting",
          turnstile_token: "mock-turnstile-token",
        }),
      });

      const response = await handleApiRequest(request, runtimeEnv);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(200);
      // Verify key was written to mockKv
      expect(kvStore.has("rl:contact_inquiry:203.0.113.88")).toBe(true);
    });

    it("rejects oversized request body with HTTP 413 Payload Too Large (AUDIT-15)", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": "3145728", // 3MB
        },
        body: JSON.stringify({ name: "Dr. Spammer" }),
      });

      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(413);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Payload Too Large.*1MB/i);
    });

    it("rejects oversized stream body when Content-Length header is omitted (AUDIT-15)", async () => {
      // Create a payload string that exceeds 1MB (1,048,577 chars)
      const oversizedPayload = JSON.stringify({
        name: "Dr. Large Payload",
        email: "large@hospital.de",
        country_code: "DE",
        inquiry_type: "general",
        message: "X".repeat(1024 * 1024 + 10),
      });

      const request = new Request("https://wranglersurgical.com/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: oversizedPayload,
      });

      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.status).toBe(413);
      const json = await response!.json();
      expect(json.success).toBe(false);
      expect(json.error).toMatch(/Payload Too Large.*1MB/i);
    });
  });

  describe("Cloudflare Worker Entry Point (src/worker.ts)", () => {
    it("delegates /api/* routes directly to handleApiRequest", async () => {
      const request = new Request("https://wranglersurgical.com/api/health/live");
      const env = {};
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(200);
      const json = await response.json();
      expect(json.status).toBe("alive");
    });

    it("serves static assets via env.ASSETS and injects canonical security headers and CSP (AUDIT-11)", async () => {
      const request = new Request("https://wranglersurgical.com/catalog");
      const mockAssetFetch = vi.fn().mockResolvedValue(
        new Response("<html><body>Wrangler Surgical</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      );
      const env = { ASSETS: { fetch: mockAssetFetch } };

      const response = await worker.fetch(request, env);
      expect(mockAssetFetch).toHaveBeenCalledWith(request);
      expect(response.status).toBe(200);
      expect(response.headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect(response.headers.get("X-Frame-Options")).toBe("DENY");
      expect(response.headers.get("Strict-Transport-Security")).toContain("max-age=63072000");

      // AUDIT-11: Content-Security-Policy assertion on static assets
      const csp = response.headers.get("Content-Security-Policy");
      expect(csp).toBeTruthy();
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("base-uri 'self'");
      expect(csp).toContain("form-action 'self'");
      expect(csp).toContain("https://challenges.cloudflare.com");
      expect(csp).toContain("upgrade-insecure-requests");
    });

    it("synthesizes development CSP and omits HSTS when ENVIRONMENT is development (AUDIT-11)", async () => {
      const request = new Request("https://localhost:3000/catalog");
      const mockAssetFetch = vi.fn().mockResolvedValue(
        new Response("<html><body>Dev View</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      );
      const env = {
        ASSETS: { fetch: mockAssetFetch },
        ENVIRONMENT: "development",
      };

      const response = await worker.fetch(request, env);
      expect(response.status).toBe(200);
      // HSTS must be omitted in dev
      expect(response.headers.get("Strict-Transport-Security")).toBeNull();
      // CSP must allow dev WebSocket & localhost
      const csp = response.headers.get("Content-Security-Policy");
      expect(csp).toBeTruthy();
      expect(csp).toContain("'unsafe-eval'");
      expect(csp).toContain("ws://localhost:*");
    });

    it("returns 404 when env.ASSETS is unavailable and route is non-API", async () => {
      const request = new Request("https://wranglersurgical.com/some/unknown/asset");
      const env = {};
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(404);
    });

    it("attaches private no-cache headers to /admin and /account SPA routes (AUDIT-17)", async () => {
      const mockAssetFetch = vi.fn().mockImplementation((req: Request) =>
        Promise.resolve(
          new Response("<html><body>Private Area</body></html>", {
            status: 200,
            headers: { "Content-Type": "text/html" },
          }),
        ),
      );
      const env = { ASSETS: { fetch: mockAssetFetch } };

      // Test /admin
      const adminReq = new Request("https://wranglersurgical.com/admin/orders");
      const adminRes = await worker.fetch(adminReq, env);
      expect(adminRes.headers.get("Cache-Control")).toBe("private, no-cache, no-store, must-revalidate");
      expect(adminRes.headers.get("CDN-Cache-Control")).toBe("no-store");
      expect(adminRes.headers.get("Pragma")).toBe("no-cache");
      expect(adminRes.headers.get("Expires")).toBe("0");

      // Test /account
      const accountReq = new Request("https://wranglersurgical.com/account/settings");
      const accountRes = await worker.fetch(accountReq, env);
      expect(accountRes.headers.get("Cache-Control")).toBe("private, no-cache, no-store, must-revalidate");
      expect(accountRes.headers.get("CDN-Cache-Control")).toBe("no-store");

      // Test /checkout and /quote
      const checkoutReq = new Request("https://wranglersurgical.com/checkout");
      const checkoutRes = await worker.fetch(checkoutReq, env);
      expect(checkoutRes.headers.get("Cache-Control")).toBe("private, no-cache, no-store, must-revalidate");
      expect(checkoutRes.headers.get("CDN-Cache-Control")).toBe("no-store");
    });

    it("attaches 1-year immutable cache headers to /assets/* hashed resources (AUDIT-17)", async () => {
      const mockAssetFetch = vi.fn().mockResolvedValue(
        new Response("console.log('bundle');", {
          status: 200,
          headers: { "Content-Type": "application/javascript" },
        }),
      );
      const env = { ASSETS: { fetch: mockAssetFetch } };

      const request = new Request("https://wranglersurgical.com/assets/index.4f1b2c3d.js");
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toBe("public, max-age=31536000, immutable");
      expect(response.headers.get("CDN-Cache-Control")).toBe("public, max-age=31536000");
    });

    it("attaches public stale-while-revalidate and Cache-Tag headers to catalog routes (AUDIT-17)", async () => {
      const mockAssetFetch = vi.fn().mockResolvedValue(
        new Response("<html><body>Products</body></html>", {
          status: 200,
          headers: { "Content-Type": "text/html" },
        }),
      );
      const env = { ASSETS: { fetch: mockAssetFetch } };

      const request = new Request("https://wranglersurgical.com/products");
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(200);
      expect(response.headers.get("Cache-Control")).toContain("public");
      expect(response.headers.get("Cache-Control")).toContain("s-maxage=3600");
      expect(response.headers.get("Cache-Control")).toContain("stale-while-revalidate=86400");
      expect(response.headers.get("Cache-Tag")).toContain("catalog");
    });

    it("ensures API endpoints carry private no-cache headers (AUDIT-17)", async () => {
      const request = new Request("https://wranglersurgical.com/api/inquiries", { method: "GET" });
      const response = await handleApiRequest(request);
      expect(response).not.toBeNull();
      expect(response!.headers.get("Cache-Control")).toBe("private, no-cache, no-store, must-revalidate");
      expect(response!.headers.get("CDN-Cache-Control")).toBe("no-store");
      expect(response!.headers.get("Pragma")).toBe("no-cache");
      expect(response!.headers.get("Expires")).toBe("0");
    });

    it("gracefully skips scheduled outbox execution when Supabase credentials are not configured (AUDIT-14)", async () => {
      const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const controller = { scheduledTime: Date.now(), cron: "* * * * *" };
      const env = {}; // Unconfigured

      await expect(worker.scheduled(controller, env)).resolves.not.toThrow();
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining("Skipping scheduled outbox run"),
      );
      warnSpy.mockRestore();
    });

    it("dispatches outbox batch processing when invoked via scheduled cron trigger (AUDIT-14)", async () => {
      const mockResult = {
        totalProcessed: 2,
        sent: 2,
        failed: 0,
        retried: 0,
        errors: [],
      };
      const processSpy = vi.spyOn(outboxProcessor, "processEmailOutboxBatch").mockResolvedValue({
        result: mockResult,
        updatedItems: [],
      });

      const controller = { scheduledTime: Date.now(), cron: "* * * * *" };
      const env = {
        PUBLIC_SUPABASE_URL: "https://test.supabase.co",
        PUBLIC_SUPABASE_ANON_KEY: "test-anon-key",
        SUPABASE_SERVICE_ROLE_KEY: "test-service-role-key",
      };

      const result = await worker.scheduled(controller, env);
      expect(processSpy).toHaveBeenCalled();
      expect(result).toEqual(mockResult);

      processSpy.mockRestore();
    });

    it("wires ctx.waitUntil to keep Worker isolate alive during scheduled cron execution (AUDIT-14)", async () => {
      const controller = { scheduledTime: Date.now(), cron: "* * * * *" };
      const waitUntilMock = vi.fn();
      const ctx = { waitUntil: waitUntilMock };
      const env = {};

      await worker.scheduled(controller, env, ctx);
      expect(waitUntilMock).toHaveBeenCalledWith(expect.any(Promise));
    });
  });
});
