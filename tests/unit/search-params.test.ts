import { describe, it, expect } from "vitest";
import {
  catalogSearchSchema,
  quoteSearchSchema,
  adminTableSearchSchema,
} from "@/lib/search-params";

describe("Search Parameter Schemas", () => {
  describe("catalogSearchSchema", () => {
    it("provides safe defaults when given empty search params", () => {
      const parsed = catalogSearchSchema.parse({});
      expect(parsed.sort).toBe("relevance");
      expect(parsed.view).toBe("grid");
      expect(parsed.page).toBe(1);
      expect(parsed.pageSize).toBe(24);
      expect(parsed.q).toBeUndefined();
    });

    it("parses valid filters and coerces string numbers", () => {
      const parsed = catalogSearchSchema.parse({
        q: "forceps",
        category: "hemostatic",
        page: "3",
        pageSize: "48",
        view: "table",
        sort: "sku_asc",
      });
      expect(parsed.q).toBe("forceps");
      expect(parsed.category).toBe("hemostatic");
      expect(parsed.page).toBe(3);
      expect(parsed.pageSize).toBe(48);
      expect(parsed.view).toBe("table");
      expect(parsed.sort).toBe("sku_asc");
    });

    it("gracefully catches and resets malformed values", () => {
      const parsed = catalogSearchSchema.parse({
        page: "-5",
        view: "invalid_view",
        sort: "dangerous_sql_injection",
      });
      expect(parsed.page).toBe(1);
      expect(parsed.view).toBe("grid");
      expect(parsed.sort).toBe("relevance");
    });
  });

  describe("quoteSearchSchema", () => {
    it("validates step range between 1 and 3", () => {
      expect(quoteSearchSchema.parse({ step: "2" }).step).toBe(2);
      expect(quoteSearchSchema.parse({ step: "10" }).step).toBe(1);
      expect(quoteSearchSchema.parse({ step: "-1" }).step).toBe(1);
    });
  });

  describe("adminTableSearchSchema", () => {
    it("defaults pagination and sorting for admin tables", () => {
      const parsed = adminTableSearchSchema.parse({});
      expect(parsed.page).toBe(1);
      expect(parsed.pageSize).toBe(25);
      expect(parsed.sort).toBe("created_at_desc");
    });
  });

  describe("SEC-AUDIT-02: String Length Constraints & DoS / ReDoS Prevention", () => {
    it("resets oversized catalog query strings exceeding 200 characters", () => {
      const giantQuery = "a".repeat(500);
      const parsed = catalogSearchSchema.parse({ q: giantQuery });
      expect(parsed.q).toBeUndefined();
    });

    it("resets oversized category filters exceeding 100 characters", () => {
      const giantCat = "c".repeat(250);
      const parsed = catalogSearchSchema.parse({ category: giantCat });
      expect(parsed.category).toBeUndefined();
    });

    it("resets oversized quote draftId exceeding 100 characters", () => {
      const giantDraft = "d".repeat(150);
      const parsed = quoteSearchSchema.parse({ draftId: giantDraft });
      expect(parsed.draftId).toBeUndefined();
    });

    it("resets oversized admin table search queries exceeding 200 characters", () => {
      const giantAdminQ = "admin-search-".repeat(30);
      const parsed = adminTableSearchSchema.parse({ q: giantAdminQ });
      expect(parsed.q).toBeUndefined();
    });
  });
});
