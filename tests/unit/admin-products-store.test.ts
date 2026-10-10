/**
 * Admin Product Catalog Store Unit Tests
 * Wrangler Surgical Instruments · P6-03
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  createInitialAdminProducts,
  loadAdminProducts,
  saveAdminProducts,
  ADMIN_PRODUCTS_STORAGE_KEY,
  type AdminProduct,
} from "@/features/admin/products/admin-products-store";

describe("Admin Products Store Unit Tests (P6-03)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  describe("createInitialAdminProducts()", () => {
    it("seeds all 183 authentic instruments from sample catalog", () => {
      const initial = createInitialAdminProducts();
      expect(initial.length).toBe(183);

      // Verify structure of first item
      const first = initial[0];
      expect(first).toBeDefined();
      expect(first?.sku).toBeDefined();
      expect(first?.name).toBeDefined();
      expect(first?.category_name).toBeDefined();
      expect(first?.variants.length).toBeGreaterThan(0);
      expect(first?.images.length).toBeGreaterThan(0);
      expect(first?.certifications).toContain("ISO 13485:2016");
    });

    it("assigns appropriate status distributions (active, draft, archived)", () => {
      const initial = createInitialAdminProducts();
      const activeCount = initial.filter((p) => p.status === "active").length;
      const draftCount = initial.filter((p) => p.status === "draft").length;
      const archivedCount = initial.filter((p) => p.status === "archived").length;

      expect(activeCount).toBe(120);
      expect(draftCount).toBe(15);
      expect(archivedCount).toBe(48);
    });
  });

  describe("Storage Persistence", () => {
    it("persists and reloads products from localStorage", () => {
      const customProducts: AdminProduct[] = [
        {
          id: "prod-test-01",
          sku: "WR-TEST-001",
          name: "Test Micro Forceps",
          slug: "test-micro-forceps",
          category_slug: "forceps",
          category_name: "Forceps",
          status: "active",
          description: "Test description",
          clinical_grade: "Operating Room (OR)",
          price_mode: "public_pkr",
          price_pkr: 2500,
          moq: 1,
          pack_size: 1,
          lead_time_days: 7,
          material: "German AISI 420 Martensitic",
          hardness_hrc: "HRC 50–54",
          length_mm: 120,
          length_inch: 4.75,
          jaw_length_mm: 20,
          tip_profile: "1x2 Teeth",
          joint_type: "Box Joint Precision Milled",
          autoclave_cycles: "500+ Cycles at 134°C",
          stock_on_hand: 50,
          reserved_stock: 5,
          reorder_point: 10,
          variants: [],
          images: [],
          certifications: ["ISO 13485:2016"],
          mdr_class: "Class Ir (Reusable Surgical)",
          ifu_document_url: "/docs/ifu/test.pdf",
          meta_title: "Test Micro Forceps | Wrangler",
          meta_description: "Test meta",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ];

      saveAdminProducts(customProducts);
      const loaded = loadAdminProducts();

      expect(loaded.length).toBe(1);
      const item = loaded[0];
      expect(item).toBeDefined();
      expect(item?.sku).toBe("WR-TEST-001");
      expect(item?.name).toBe("Test Micro Forceps");
    });

    it("generates initial catalog when localStorage is empty", () => {
      expect(window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY)).toBeNull();
      const loaded = loadAdminProducts();
      expect(loaded.length).toBe(183);
      expect(window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY)).not.toBeNull();
    });
  });
});
