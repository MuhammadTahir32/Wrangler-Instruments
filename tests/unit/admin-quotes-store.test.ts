/**
 * Admin Quotes & RFQ Pipeline Reactive Store Unit Tests
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminQuotesStore,
  createInitialAdminQuotes,
  computeSlaRemaining,
  formatQuotePrice,
  ADMIN_QUOTES_STORAGE_KEY,
} from "@/features/admin/quotes/admin-quotes-store";

describe("Admin Quotes Pipeline Store & SLA Engine Suite (P6-07)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("SLA Calculation & Price Formatting", () => {
    it("formats multi-currency values correctly", () => {
      expect(formatQuotePrice(5810, "GBP")).toBe("£5,810.00");
      expect(formatQuotePrice(4630, "EUR")).toBe("€4,630.00");
      expect(formatQuotePrice(8550, "USD")).toBe("$8,550.00");
    });

    it("computes 24h SLA remaining correctly", () => {
      // 2 hours ago -> ~22h remaining
      const twoHoursAgo = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
      const slaNormal = computeSlaRemaining(twoHoursAgo, 24);
      expect(slaNormal.isOverdue).toBe(false);
      expect(slaNormal.hoursRemaining).toBeGreaterThanOrEqual(21);
      expect(slaNormal.statusText).toContain("SLA window");

      // 22 hours ago -> ~2h remaining (urgent)
      const twentyTwoHoursAgo = new Date(
        Date.now() - 22 * 3600 * 1000
      ).toISOString();
      const slaUrgent = computeSlaRemaining(twentyTwoHoursAgo, 24);
      expect(slaUrgent.isOverdue).toBe(false);
      expect(slaUrgent.statusText).toContain("Urgent");

      // 30 hours ago -> overdue
      const thirtyHoursAgo = new Date(
        Date.now() - 30 * 3600 * 1000
      ).toISOString();
      const slaOverdue = computeSlaRemaining(thirtyHoursAgo, 24);
      expect(slaOverdue.isOverdue).toBe(true);
      expect(slaOverdue.statusText).toContain("SLA Overdue");
    });

    it("seeds authentic initial international hospital RFQs", () => {
      const initial = createInitialAdminQuotes();
      expect(initial.length).toBeGreaterThanOrEqual(4);

      const rfqLondon = initial[0];
      expect(rfqLondon.quoteNumber).toBe("WR-RFQ-2026-891");
      expect(rfqLondon.buyer.organizationName).toContain("Royal London Hospital");
      expect(rfqLondon.commercialTerms.currency).toBe("GBP");
      expect(rfqLondon.items.length).toBeGreaterThan(0);
    });
  });

  describe("useAdminQuotesStore React Hook", () => {
    it("loads initial quotes from localStorage or default seed", () => {
      const { result } = renderHook(() => useAdminQuotesStore());
      expect(result.current.quotes.length).toBe(4);
      expect(result.current.quotes[0].quoteNumber).toBe("WR-RFQ-2026-891");
    });

    it("finds quote by id or quoteNumber case-insensitively", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      const byId = result.current.getQuoteById("rfq-2026-891");
      expect(byId).toBeDefined();
      expect(byId?.buyer.organizationName).toContain("Royal London");

      const byNumber = result.current.getQuoteById("wr-rfq-2026-891");
      expect(byNumber).toBeDefined();
      expect(byNumber?.id).toBe("rfq-2026-891");

      const notFound = result.current.getQuoteById("invalid-rfq-999");
      expect(notFound).toBeUndefined();
    });

    it("transitions quote stage and logs internal audit note", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.transitionQuoteStage(
          "rfq-2026-891",
          "metallurgy_review",
          "Metallurgy testing approved for heat treatment lot #490",
          "Tariq Bashir"
        );
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.stage).toBe("metallurgy_review");
      const note = updated?.internalNotes[0];
      expect(note?.author).toBe("Tariq Bashir");
      expect(note?.comment).toBe("Metallurgy testing approved for heat treatment lot #490");
    });

    it("auto-generates proforma invoice number when transitioning to proforma_issued", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.transitionQuoteStage(
          "rfq-2026-891",
          "proforma_issued"
        );
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.stage).toBe("proforma_issued");
      expect(updated?.proformaInvoiceNumber).toMatch(/^PI-\d{4}-\d+/);
      expect(updated?.proformaIssuedAt).toBeDefined();
    });

    it("updates line-item pricing and recalculates FOB totals", () => {
      const { result } = renderHook(() => useAdminQuotesStore());
      const quote = result.current.getQuoteById("rfq-2026-891");
      expect(quote).toBeDefined();

      const newItems = quote!.items.map((it) => ({
        ...it,
        quotedUnitPrice: 10.0,
        lineTotal: it.quantity * 10.0,
      }));

      act(() => {
        result.current.updateQuotePricing("rfq-2026-891", {
          items: newItems,
          freightAndInsurance: 500,
          currency: "EUR",
        });
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.commercialTerms.currency).toBe("EUR");
      expect(updated?.freightAndInsurance).toBe(500);
      expect(updated?.subtotalFob).toBe(10000); // (600 + 400) * 10
      expect(updated?.totalQuotedValue).toBe(10500);
    });

    it("assigns staff specialist to quote", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.assignStaff(
          "rfq-2026-891",
          "staff-2",
          "Tariq Bashir (Metallurgical Lead)"
        );
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.assignedStaffId).toBe("staff-2");
      expect(updated?.assignedStaffName).toBe("Tariq Bashir (Metallurgical Lead)");
    });

    it("sends message to buyer communications thread", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.sendQuoteMessage(
          "rfq-2026-891",
          "Sample specimens dispatched via DHL express airway bill #902182910.",
          "Hamza Farooq",
          "export_director"
        );
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      const lastMsg = updated?.messages.at(-1);
      expect(lastMsg?.content).toBe(
        "Sample specimens dispatched via DHL express airway bill #902182910."
      );
      expect(lastMsg?.sender).toBe("export_director");
    });

    it("adds internal engineering note", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.addInternalNote(
          "rfq-2026-891",
          "Die tooling tolerance calibrated on CNC wire EDM.",
          "Tooling Engineer"
        );
      });

      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.internalNotes[0].comment).toBe(
        "Die tooling tolerance calibrated on CNC wire EDM."
      );
    });

    it("generates proforma invoice with helper", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      let pNum = "";
      act(() => {
        pNum = result.current.generateProformaInvoice("rfq-2026-891");
      });

      expect(pNum).toMatch(/^PI-\d{4}-\d+/);
      const updated = result.current.getQuoteById("rfq-2026-891");
      expect(updated?.stage).toBe("proforma_issued");
    });

    it("resets quotes to initial records", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.transitionQuoteStage("rfq-2026-891", "declined");
      });
      expect(result.current.getQuoteById("rfq-2026-891")?.stage).toBe("declined");

      act(() => {
        result.current.resetQuotes();
      });
      expect(result.current.getQuoteById("rfq-2026-891")?.stage).toBe("new_submission");
    });

    it("persists updates to localStorage", () => {
      const { result } = renderHook(() => useAdminQuotesStore());

      act(() => {
        result.current.transitionQuoteStage("rfq-2026-892", "in_production");
      });

      const raw = localStorage.getItem(ADMIN_QUOTES_STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(raw).toContain("in_production");
    });
  });
});
