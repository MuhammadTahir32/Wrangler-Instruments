import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  addItemToBasket,
  clearBasket,
  computeBasketSummary,
  loadBasketFromStorage,
  removeItemFromBasket,
  saveBasketToStorage,
  updateItemQuantity,
  BASKET_STORAGE_KEY,
  COD_MIN_THRESHOLD_PKR,
  COD_FREE_SHIPPING_THRESHOLD_PKR,
  COD_MAX_THRESHOLD_PKR,
} from "@/features/basket/basket-store";
import type { BasketItem } from "@/features/basket/types";

const mockItem1: BasketItem = {
  id: "item-1",
  sku: "WR-101-120",
  slug: "adson-tissue-forceps-120mm-1x2",
  name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
  category_name: "Forceps",
  category_slug: "forceps",
  clinical_grade: "operating_room",
  primary_image_url: "/products/wr-101-120.webp",
  length_mm: 120,
  quantity: 5,
  moq: 5,
  pack_size: 1,
  price_pkr: 1450,
  price_usd: 8.5,
  is_cod_eligible: true,
  is_quote_only: false,
};

const mockItem2: BasketItem = {
  id: "item-2",
  sku: "WR-204-145",
  slug: "metzenbaum-scissors-145mm-curved",
  name: "Metzenbaum Dissecting Scissors 145mm Curved",
  category_name: "Scissors",
  category_slug: "scissors",
  clinical_grade: "operating_room",
  primary_image_url: "/products/wr-204-145.webp",
  length_mm: 145,
  quantity: 10,
  moq: 10,
  pack_size: 5,
  price_pkr: null,
  price_usd: null,
  is_cod_eligible: false,
  is_quote_only: true,
};

describe("Basket Store Functional Engine (P5-07)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  describe("Storage Persistence", () => {
    it("returns empty array when storage is empty", () => {
      expect(loadBasketFromStorage()).toEqual([]);
    });

    it("saves and reloads valid items from localStorage", () => {
      saveBasketToStorage([mockItem1]);
      const stored = loadBasketFromStorage();
      expect(stored).toHaveLength(1);
      expect(stored[0]?.sku).toBe("WR-101-120");
      expect(stored[0]?.quantity).toBe(5);
    });

    it("recovers gracefully from corrupted storage JSON", () => {
      window.localStorage.setItem(BASKET_STORAGE_KEY, "invalid-json{{}");
      expect(loadBasketFromStorage()).toEqual([]);
    });

    it("filters out invalid object structures in storage", () => {
      window.localStorage.setItem(
        BASKET_STORAGE_KEY,
        JSON.stringify([{ invalid: true }, mockItem1]),
      );
      const items = loadBasketFromStorage();
      expect(items).toHaveLength(1);
      expect(items[0]?.sku).toBe("WR-101-120");
    });
  });

  describe("Item Manipulation & MOQ Rules", () => {
    it("adds a new item and enforces MOQ minimum", () => {
      // Add with quantity 2 when MOQ is 5
      const result = addItemToBasket([], { ...mockItem1, quantity: 2, moq: 5 });
      expect(result).toHaveLength(1);
      expect(result[0]?.quantity).toBe(5); // Clamped to MOQ
    });

    it("adds a new item with quantity above MOQ", () => {
      const result = addItemToBasket([], { ...mockItem1, quantity: 15, moq: 5 });
      expect(result).toHaveLength(1);
      expect(result[0]?.quantity).toBe(15);
    });

    it("merges duplicate items by SKU and increments quantity", () => {
      const initial = addItemToBasket([], mockItem1);
      const merged = addItemToBasket(initial, { ...mockItem1, quantity: 3 });
      expect(merged).toHaveLength(1);
      expect(merged[0]?.quantity).toBe(8); // 5 + 3
    });

    it("updates quantity for a specific item", () => {
      const updated = updateItemQuantity([mockItem1], "item-1", 20);
      expect(updated[0]?.quantity).toBe(20);
    });

    it("removes item when quantity is set to 0 or negative", () => {
      const removedZero = updateItemQuantity([mockItem1], "item-1", 0);
      expect(removedZero).toHaveLength(0);

      const removedNegative = updateItemQuantity([mockItem1], "item-1", -5);
      expect(removedNegative).toHaveLength(0);
    });

    it("removes an item by ID via removeItemFromBasket", () => {
      const result = removeItemFromBasket([mockItem1, mockItem2], "item-1");
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe("item-2");
    });

    it("clears all items via clearBasket", () => {
      expect(clearBasket()).toEqual([]);
    });
  });

  describe("Procurement Lane Calculation & Summary", () => {
    it("evaluates empty basket as rfq_only with 0 totals", () => {
      const summary = computeBasketSummary([]);
      expect(summary.totalItems).toBe(0);
      expect(summary.totalUnits).toBe(0);
      expect(summary.codSubtotalPkr).toBe(0);
      expect(summary.laneEligibility).toBe("rfq_only");
    });

    it("evaluates pure COD eligible basket", () => {
      const summary = computeBasketSummary([mockItem1]); // 5 * 1450 = 7,250 PKR
      expect(summary.totalItems).toBe(1);
      expect(summary.totalUnits).toBe(5);
      expect(summary.codSubtotalPkr).toBe(7250);
      expect(summary.hasCodItems).toBe(true);
      expect(summary.hasRfqItems).toBe(false);
      expect(summary.laneEligibility).toBe("cod_eligible");
      expect(summary.codThresholdMet).toBe(true); // > 1,000 PKR
      expect(summary.freeShippingEligible).toBe(false); // < 10,000 PKR
      expect(summary.codMaxThresholdExceeded).toBe(false);
    });

    it("evaluates pure RFQ wholesale basket", () => {
      const summary = computeBasketSummary([mockItem2]);
      expect(summary.totalItems).toBe(1);
      expect(summary.totalUnits).toBe(10);
      expect(summary.codSubtotalPkr).toBe(0);
      expect(summary.hasCodItems).toBe(false);
      expect(summary.hasRfqItems).toBe(true);
      expect(summary.laneEligibility).toBe("rfq_only");
    });

    it("evaluates mixed basket containing both COD and RFQ items", () => {
      const summary = computeBasketSummary([mockItem1, mockItem2]);
      expect(summary.totalItems).toBe(2);
      expect(summary.totalUnits).toBe(15);
      expect(summary.hasCodItems).toBe(true);
      expect(summary.hasRfqItems).toBe(true);
      expect(summary.laneEligibility).toBe("mixed");
    });

    it("detects free shipping eligibility when subtotal >= PKR 10,000", () => {
      const highValueItem: BasketItem = {
        ...mockItem1,
        quantity: 10, // 10 * 1450 = 14,500 PKR >= 10,000 PKR
      };
      const summary = computeBasketSummary([highValueItem]);
      expect(summary.codSubtotalPkr).toBe(14500);
      expect(summary.freeShippingEligible).toBe(true);
    });

    it("detects when COD maximum threshold of PKR 50,000 is exceeded", () => {
      const hugeValueItem: BasketItem = {
        ...mockItem1,
        quantity: 40, // 40 * 1450 = 58,000 PKR > 50,000 PKR
      };
      const summary = computeBasketSummary([hugeValueItem]);
      expect(summary.codSubtotalPkr).toBe(58000);
      expect(summary.codMaxThresholdExceeded).toBe(true);
    });
  });
});
