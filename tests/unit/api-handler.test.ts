import { describe, it, expect, vi } from "vitest";
import { handleApiRequest } from "@/server/api-handler";
import worker from "@/worker";

describe("Edge API Handler & Cloudflare Worker Gateway (AUDIT-02)", () => {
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

    it("serves static assets via env.ASSETS and injects canonical security headers", async () => {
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
    });

    it("returns 404 when env.ASSETS is unavailable and route is non-API", async () => {
      const request = new Request("https://wranglersurgical.com/some/unknown/asset");
      const env = {};
      const response = await worker.fetch(request, env);
      expect(response.status).toBe(404);
    });
  });
});
