/**
 * Unit Test Suite for Admin Inventory & Movement Ledger Reactive Store
 * Wrangler Surgical Instruments · P6-12
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminInventoryStore,
  computeStockHealth,
  createInitialInventoryState,
  ADMIN_INVENTORY_STORAGE_KEY,
} from "../../src/features/admin/inventory/admin-inventory-store";

describe("Admin Inventory Reactive Store Suite (P6-12)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with authentic surgical items, movements ledger, and aggregated KPIs", () => {
    const { result } = renderHook(() => useAdminInventoryStore());

    expect(result.current.items.length).toBeGreaterThanOrEqual(8);
    expect(result.current.movements.length).toBeGreaterThanOrEqual(4);

    const { metrics } = result.current;
    expect(metrics.totalItemsCount).toBeGreaterThanOrEqual(8);
    expect(metrics.totalValuationPkr).toBeGreaterThan(0);
    expect(metrics.healthyCount).toBeGreaterThan(0);
    expect(metrics.lowStockCount).toBeGreaterThan(0);
    expect(metrics.outOfStockCount).toBeGreaterThan(0);
    expect(metrics.healthyPercentage).toBeGreaterThan(0);
  });

  it("accurately computes stock health status based on reorder thresholds", () => {
    expect(computeStockHealth(100, 25)).toBe("healthy");
    expect(computeStockHealth(25, 25)).toBe("low_stock");
    expect(computeStockHealth(10, 25)).toBe("low_stock");
    expect(computeStockHealth(0, 25)).toBe("out_of_stock");
    expect(computeStockHealth(-5, 25)).toBe("out_of_stock");
  });

  it("applies inbound stock adjustment (+ delta) and prepends to movements ledger", () => {
    const { result } = renderHook(() => useAdminInventoryStore());

    const targetItem = result.current.items.find((i) => i.sku === "WR-101-120");
    expect(targetItem).toBeDefined();
    const prevOnHand = targetItem!.onHand;
    const prevMovementsCount = result.current.movements.length;

    act(() => {
      const ok = result.current.adjustStock({
        itemId: targetItem!.id,
        delta: 50,
        reason: "batch_receipt",
        referenceId: "BATCH-2026-999",
        notes: "Passed QC autoclave verification",
        actorName: "Engr. Tariq Mehmood",
        actorRole: "Metallurgist",
      });
      expect(ok).toBe(true);
    });

    const updatedItem = result.current.items.find((i) => i.sku === "WR-101-120");
    expect(updatedItem?.onHand).toBe(prevOnHand + 50);
    expect(updatedItem?.available).toBe(prevOnHand + 50 - updatedItem!.allocated);
    expect(result.current.movements.length).toBe(prevMovementsCount + 1);

    const latestMovement = result.current.movements[0];
    expect(latestMovement?.sku).toBe("WR-101-120");
    expect(latestMovement?.delta).toBe(50);
    expect(latestMovement?.reason).toBe("batch_receipt");
    expect(latestMovement?.referenceId).toBe("BATCH-2026-999");
    expect(latestMovement?.actorName).toBe("Engr. Tariq Mehmood");
  });

  it("applies outbound stock deduction (- delta) and updates stock health to low_stock or out_of_stock", () => {
    const { result } = renderHook(() => useAdminInventoryStore());

    const targetItem = result.current.items.find((i) => i.sku === "WR-305-180");
    expect(targetItem).toBeDefined();

    act(() => {
      const ok = result.current.adjustStock({
        itemId: targetItem!.id,
        delta: -12, // Exhaust all remaining 12 units
        reason: "dispatch",
        referenceId: "ORD-2026-0099",
        notes: "Hospital urgent order dispatched",
      });
      expect(ok).toBe(true);
    });

    const updatedItem = result.current.items.find((i) => i.sku === "WR-305-180");
    expect(updatedItem?.onHand).toBe(0);
    expect(updatedItem?.healthStatus).toBe("out_of_stock");
  });

  it("updates reorder threshold and recalculates health status dynamically", () => {
    const { result } = renderHook(() => useAdminInventoryStore());

    // Take a healthy item (e.g. WR-101-120 has 450 on-hand, threshold 50)
    const targetItem = result.current.items.find((i) => i.sku === "WR-101-120");
    expect(targetItem?.healthStatus).toBe("healthy");

    // Raise threshold above on-hand to 500
    act(() => {
      const ok = result.current.updateReorderThreshold(targetItem!.id, 500);
      expect(ok).toBe(true);
    });

    const updatedItem = result.current.items.find((i) => i.sku === "WR-101-120");
    expect(updatedItem?.reorderThreshold).toBe(500);
    expect(updatedItem?.healthStatus).toBe("low_stock");
  });

  it("resets inventory back to factory default dataset", () => {
    const { result } = renderHook(() => useAdminInventoryStore());

    act(() => {
      result.current.adjustStock({
        itemId: result.current.items[0]!.id,
        delta: 500,
        reason: "batch_receipt",
        referenceId: "TEST-RESET",
      });
    });

    act(() => {
      result.current.resetToInitialInventory();
    });

    const initial = createInitialInventoryState();
    expect(result.current.items.length).toBe(initial.items.length);
    expect(result.current.movements.length).toBe(initial.movements.length);
  });

  it("recovers gracefully from corrupted storage JSON", () => {
    localStorage.setItem(ADMIN_INVENTORY_STORAGE_KEY, "invalid-json{{}");

    const { result } = renderHook(() => useAdminInventoryStore());
    expect(result.current.items.length).toBeGreaterThan(0);
  });
});
