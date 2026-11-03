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
  });
});
