/**
 * Turnstile-Gated Transactions Unit Tests
 * Wrangler Surgical Instruments · SEC-08 / CWE-306
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi } from "vitest";
import {
  placeCodOrderWithTurnstile,
  submitQuoteWithTurnstile,
} from "@/server/transactions";
import * as edgeVerifier from "@/server/edge-security/verifier";
import { placeCodOrder } from "@/features/checkout/checkout-client";
import { submitQuote } from "@/features/quote/quote-client";
import type { CodOrderPayload } from "@/features/checkout/types";
import type { QuoteSubmissionPayload } from "@/features/quote/types";

describe("SEC-08: Turnstile-Gated Transaction Gateway", () => {
  describe("placeCodOrderWithTurnstile", () => {
    it("rejects order submission when Turnstile token is null or missing", async () => {
      const payload = {
        items: [{ variant_id: "var-1", quantity: 2 }],
        shipping_address: { city: "Lahore" },
      };

      const result = await placeCodOrderWithTurnstile(payload, "idem-1", null);
      expect(result.success).toBe(false);
      expect(result.turnstileVerified).toBe(false);
      expect(result.error).toContain("Turnstile");
    });

    it("rejects order submission when Turnstile token is empty string", async () => {
      const payload = {
        items: [{ variant_id: "var-1", quantity: 2 }],
        shipping_address: { city: "Lahore" },
      };

      const result = await placeCodOrderWithTurnstile(payload, "idem-2", "   ");
      expect(result.success).toBe(false);
      expect(result.turnstileVerified).toBe(false);
      expect(result.error).toContain("Turnstile");
    });

    it("accepts valid test Turnstile token in offline/test environment", async () => {
      const payload = {
        items: [{ variant_id: "var-1", quantity: 2 }],
        shipping_address: { city: "Lahore" },
      };

      const result = await placeCodOrderWithTurnstile(
        payload,
        "idem-3",
        "mock-turnstile-pass-token",
      );
      expect(result.turnstileVerified).toBe(true);
      expect(result.success).toBe(true);
    });

    it("forwards runtime secret key override and remote IP to verifier (AUDIT-08)", async () => {
      const spy = vi.spyOn(edgeVerifier, "verifyTurnstileToken");
      const payload = {
        items: [{ variant_id: "var-1", quantity: 2 }],
        shipping_address: { city: "Lahore" },
      };
      const runtimeEnv = {
        CLOUDFLARE_TURNSTILE_SECRET_KEY: "0x4AAAAAAARuntimeSecret123",
      };

      const result = await placeCodOrderWithTurnstile(
        payload,
        "idem-audit08-1",
        "mock-turnstile-checkout-token",
        runtimeEnv,
        "192.0.2.45",
      );

      expect(spy).toHaveBeenCalledWith(
        "mock-turnstile-checkout-token",
        {
          secretKeyOverride: "0x4AAAAAAARuntimeSecret123",
          remoteIp: "192.0.2.45",
        },
      );
      expect(result.turnstileVerified).toBe(true);
      spy.mockRestore();
    });

    it("fails fast when database credentials are not configured in non-test runtime (AUDIT-12)", async () => {
      const payload = {
        items: [{ variant_id: "var-1", quantity: 2 }],
        shipping_address: { city: "Lahore" },
      };

      const result = await placeCodOrderWithTurnstile(
        payload,
        "idem-prod-fail",
        "mock-turnstile-checkout-token",
        undefined, // no credentials
        "192.0.2.55",
        false, // isTestEnvironment = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Database transaction service unavailable/i);
    });
  });

  describe("submitQuoteWithTurnstile", () => {
    it("rejects quote submission when Turnstile token is null or missing", async () => {
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };

      const result = await submitQuoteWithTurnstile(payload, null);
      expect(result.success).toBe(false);
      expect(result.turnstileVerified).toBe(false);
      expect(result.error).toContain("Turnstile");
    });

    it("rejects quote submission when Turnstile token is invalid", async () => {
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };

      const result = await submitQuoteWithTurnstile(payload, "   ");
      expect(result.success).toBe(false);
      expect(result.turnstileVerified).toBe(false);
    });

    it("accepts valid test Turnstile token in offline/test environment", async () => {
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };

      const result = await submitQuoteWithTurnstile(
        payload,
        "mock-turnstile-quote-token",
      );
      expect(result.turnstileVerified).toBe(true);
      expect(result.success).toBe(true);
    });

    it("forwards runtime secret key override and remote IP to verifier (AUDIT-08)", async () => {
      const spy = vi.spyOn(edgeVerifier, "verifyTurnstileToken");
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };
      const runtimeEnv = {
        CLOUDFLARE_TURNSTILE_SECRET_KEY: "0x4AAAAAAARuntimeSecretQuote",
      };

      const result = await submitQuoteWithTurnstile(
        payload,
        "mock-turnstile-quote-token",
        runtimeEnv,
        "198.51.100.99",
      );

      expect(spy).toHaveBeenCalledWith(
        "mock-turnstile-quote-token",
        {
          secretKeyOverride: "0x4AAAAAAARuntimeSecretQuote",
          remoteIp: "198.51.100.99",
        },
      );
      expect(result.turnstileVerified).toBe(true);
      spy.mockRestore();
    });

    it("fails fast when database credentials are not configured in non-test runtime (AUDIT-12)", async () => {
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };

      const result = await submitQuoteWithTurnstile(
        payload,
        "mock-turnstile-quote-token",
        undefined, // no credentials
        "198.51.100.99",
        false, // isTestEnvironment = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Database transaction service unavailable/i);
    });

    it("accepts and forwards idempotencyKey in quote data (AUDIT-16)", async () => {
      const payload = {
        items: [{ product_id: "prod-1", quantity: 50 }],
        guest_info: { email: "buyer@hospital.de" },
      };

      const result = await submitQuoteWithTurnstile(
        payload,
        "custom-idem-quote-key-777",
        "mock-turnstile-quote-token",
      );
      expect(result.turnstileVerified).toBe(true);
      expect(result.success).toBe(true);
      expect(result.data?.idempotency_key).toBe("custom-idem-quote-key-777");
    });
  });

  describe("BUG-01: Client Checkout & Quote Wiring to Turnstile Server Gateway", () => {
    const sampleCodPayload: CodOrderPayload = {
      items: [
        {
          variant_id: "var-mayo-1",
          sku: "WR-101-140",
          product_name: "Mayo Dissecting Scissors",
          quantity: 2,
          unit_price_pkr: 2500,
        },
      ],
      shipping_address: {
        full_name: "Dr. Ayesha Malik",
        phone: "0300-1234567",
        city: "Lahore",
        province: "Punjab",
        street_address: "Jail Road Clinic 4",
        postal_code: "54000",
      },
      guest_info: {
        full_name: "Dr. Ayesha Malik",
        phone: "0300-1234567",
        email: "ayesha@clinic.pk",
      },
      delivery_zone_code: "ZONE_MAJOR_URBAN",
    };

    const sampleBasketItems = [
      {
        id: "var-mayo-1",
        productId: "prod-mayo",
        sku: "WR-101-140",
        name: "Mayo Dissecting Scissors",
        category: "Scissors",
        price_pkr: 2500,
        quantity: 2,
        moq: 1,
        inStock: true,
      },
    ];

    const sampleQuotePayload: QuoteSubmissionPayload = {
      guest_info: {
        full_name: "Dr. Jonathan Smith",
        email: "jonathan@hospital.org.uk",
        phone: "+44 7911 123456",
        company_name: "NHS Trust General Hospital",
        procurement_type: "hospital_direct",
      },
      destination_country: "United Kingdom",
      destination_port_city: "London LHR",
      incoterm: "CIF (Cost, Insurance & Freight)",
      target_currency: "USD",
      items: [
        {
          sku: "WR-201-160",
          product_name: "Metzenbaum Scissors",
          requested_quantity: 100,
        },
      ],
    };

    const sampleQuoteItems = [
      {
        id: "item-1",
        productId: "prod-metz",
        sku: "WR-201-160",
        name: "Metzenbaum Scissors",
        category: "Scissors",
        quantity: 100,
        moq: 10,
        finish: "Satin Matte" as const,
        packaging: "Sterile Pouch" as const,
      },
    ];

    it("enforces BUG-01: placeCodOrder rejects submission when Turnstile verification fails (missing token)", async () => {
      await expect(
        placeCodOrder(sampleCodPayload, "idem-test-null", sampleBasketItems, {
          forceGateway: true,
          turnstileToken: null,
        }),
      ).rejects.toThrow(/Turnstile/i);
    });

    it("enforces BUG-01: placeCodOrder rejects submission when Turnstile verification fails (invalid token)", async () => {
      await expect(
        placeCodOrder(sampleCodPayload, "idem-test-inv", sampleBasketItems, {
          forceGateway: true,
          turnstileToken: "   ",
        }),
      ).rejects.toThrow(/Turnstile/i);
    });

    it("enforces BUG-01: placeCodOrder executes successfully via gateway when valid Turnstile token is supplied", async () => {
      const result = await placeCodOrder(
        sampleCodPayload,
        "idem-test-valid",
        sampleBasketItems,
        {
          forceGateway: true,
          turnstileToken: "mock-turnstile-checkout-token",
        },
      );

      expect(result.orderId).toBeDefined();
      expect(result.orderNumber).toBeDefined();
      expect(result.currency).toBe("PKR");
      expect(result.trackingUrl).toContain("/order/confirmation/");
    });

    it("enforces BUG-01: submitQuote rejects submission when Turnstile verification fails (missing token)", async () => {
      await expect(
        submitQuote(sampleQuotePayload, sampleQuoteItems, {
          forceGateway: true,
          turnstileToken: null,
        }),
      ).rejects.toThrow(/Turnstile/i);
    });

    it("enforces BUG-01: submitQuote rejects submission when Turnstile verification fails (invalid token)", async () => {
      await expect(
        submitQuote(sampleQuotePayload, sampleQuoteItems, {
          forceGateway: true,
          turnstileToken: "   ",
        }),
      ).rejects.toThrow(/Turnstile/i);
    });

    it("enforces BUG-01: submitQuote executes successfully via gateway when valid Turnstile token is supplied", async () => {
      const result = await submitQuote(
        sampleQuotePayload,
        sampleQuoteItems,
        {
          forceGateway: true,
          turnstileToken: "mock-turnstile-quote-token",
        },
      );

      expect(result.quoteId).toBeDefined();
      expect(result.referenceId).toBeDefined();
      expect(result.magicLinkUrl).toContain("/quote/status/");
      expect(result.data.email).toBe("jonathan@hospital.org.uk");
    });

    it("enforces AUDIT-16: submitQuote accepts and forwards idempotencyKey to result", async () => {
      const result = await submitQuote(
        sampleQuotePayload,
        sampleQuoteItems,
        {
          forceGateway: true,
          turnstileToken: "mock-turnstile-quote-token",
          idempotencyKey: "client-idem-key-999",
        },
      );

      expect(result.quoteId).toBeDefined();
      expect(result.referenceId).toBeDefined();
      expect(result.idempotencyKey).toBe("client-idem-key-999");
    });
  });
});
