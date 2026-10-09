/**
 * Admin Domestic COD Orders Store & Reconciliation Engine Unit Tests
 * Wrangler Surgical Instruments · P6-06
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminOrdersStore,
  createInitialAdminOrders,
  generateCourierTrackingUrl,
  formatPkr,
  ADMIN_ORDERS_STORAGE_KEY,
} from "@/features/admin/orders/admin-orders-store";

describe("Admin Orders Store & COD Reconciliation Engine Suite (P6-06)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Utility & Generator Functions", () => {
    it("generates correct tracking URLs for Pakistani couriers", () => {
      expect(
        generateCourierTrackingUrl("leopard", "LEOP-849201948PK")
      ).toContain("leopardscourier.com");
      expect(
        generateCourierTrackingUrl("tcs", "TCS-901827364PK")
      ).toContain("tcsexpress.com");
      expect(
        generateCourierTrackingUrl("trax", "TRAX-551928374PK")
      ).toContain("sonic.trax.pk");
      expect(
        generateCourierTrackingUrl("mnp", "MNP-382910475PK")
      ).toContain("mulphilog.com");
      expect(generateCourierTrackingUrl("leopard", "")).toBe("");
    });

    it("formats Pakistani Rupee amounts properly", () => {
      expect(formatPkr(5000)).toMatch(/PKR\s*5,?000/);
      expect(formatPkr(14200)).toMatch(/PKR\s*14,?200/);
    });

    it("seeds authentic initial orders with required fields", () => {
      const initial = createInitialAdminOrders();
      expect(initial.length).toBeGreaterThanOrEqual(4);

      const first = initial[0];
      expect(first.orderNumber).toBe("WR-2026-1142");
      expect(first.currency).toBe("PKR");
      expect(first.customer.fullName).toBe("Dr. Tariq Mahmood");
      expect(first.customer.city).toBe("Lahore");
      expect(first.items.length).toBeGreaterThan(0);
      expect(first.courier.partner).toBe("leopard");
    });
  });

  describe("useAdminOrdersStore React Hook", () => {
    it("loads initial orders from localStorage or falls back to defaults", () => {
      const { result } = renderHook(() => useAdminOrdersStore());
      expect(result.current.orders.length).toBe(4);
      expect(result.current.orders[0].orderNumber).toBe("WR-2026-1142");
    });

    it("finds order by id or orderNumber case-insensitively", () => {
      const { result } = renderHook(() => useAdminOrdersStore());
      const byId = result.current.getOrderById("ord-2026-1142");
      expect(byId).toBeDefined();
      expect(byId?.orderNumber).toBe("WR-2026-1142");

      const byNumber = result.current.getOrderById("wr-2026-1142");
      expect(byNumber).toBeDefined();
      expect(byNumber?.id).toBe("ord-2026-1142");

      const notFound = result.current.getOrderById("invalid-id-xyz");
      expect(notFound).toBeUndefined();
    });

    it("transitions order status and logs history entry", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.transitionOrderStatus(
          "ord-2026-1143",
          "confirmed",
          "Clinic reception confirmed via telephone call",
          "Dr. Farhan"
        );
      });

      const updated = result.current.getOrderById("ord-2026-1143");
      expect(updated?.status).toBe("confirmed");
      const lastHistory = updated?.statusHistory.at(-1);
      expect(lastHistory?.status).toBe("confirmed");
      expect(lastHistory?.actor).toBe("Dr. Farhan");
      expect(lastHistory?.comment).toBe("Clinic reception confirmed via telephone call");
    });

    it("automatically sets cash collection timestamp when transitioned to delivered", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      // ord-2026-1143 has cod status "pending"
      act(() => {
        result.current.transitionOrderStatus(
          "ord-2026-1143",
          "delivered",
          "Parcel delivered to hospital reception"
        );
      });

      const updated = result.current.getOrderById("ord-2026-1143");
      expect(updated?.status).toBe("delivered");
      expect(updated?.codReconciliation.status).toBe("collected");
      expect(updated?.codReconciliation.collectedAt).toBeDefined();
    });

    it("updates courier details and regenerates tracking url", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.updateCourierDetails("ord-2026-1143", {
          partner: "trax",
          trackingNumber: "TRAX-NEW-998877PK",
          expectedDeliveryDate: "2026-10-15",
        });
      });

      const updated = result.current.getOrderById("ord-2026-1143");
      expect(updated?.courier.partner).toBe("trax");
      expect(updated?.courier.trackingNumber).toBe("TRAX-NEW-998877PK");
      expect(updated?.courier.trackingUrl).toContain("sonic.trax.pk");
      expect(updated?.courier.expectedDeliveryDate).toBe("2026-10-15");
    });

    it("reconciles cash payment to collected and remitted to Habib Metro Bank", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.reconcileCashPayment("ord-2026-1142", {
          status: "remitted",
          bankRemittanceRef: "HMB-BATCH-2026-4491",
          settledBankName: "Habib Metropolitan Bank",
        });
      });

      const updated = result.current.getOrderById("ord-2026-1142");
      expect(updated?.codReconciliation.status).toBe("remitted");
      expect(updated?.codReconciliation.bankRemittanceRef).toBe("HMB-BATCH-2026-4491");
      expect(updated?.codReconciliation.remittedAt).toBeDefined();
    });

    it("adds staff audit notes to the order ledger", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.addStaffNote(
          "ord-2026-1142",
          "Spoke to OT staff; requested emergency dispatch before 11 AM.",
          "Sister Maryam"
        );
      });

      const updated = result.current.getOrderById("ord-2026-1142");
      expect(updated?.staffNotes.length).toBeGreaterThan(1);
      const topNote = updated?.staffNotes[0];
      expect(topNote?.author).toBe("Sister Maryam");
      expect(topNote?.comment).toBe("Spoke to OT staff; requested emergency dispatch before 11 AM.");
    });

    it("performs bulk status transition across multiple orders", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.bulkUpdateStatus(
          ["ord-2026-1143", "ord-2026-1145"],
          "dispatched"
        );
      });

      const o1 = result.current.getOrderById("ord-2026-1143");
      const o2 = result.current.getOrderById("ord-2026-1145");
      expect(o1?.status).toBe("dispatched");
      expect(o2?.status).toBe("dispatched");
    });

    it("resets orders to fresh initial demo set", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.transitionOrderStatus("ord-2026-1142", "cancelled");
      });
      expect(result.current.getOrderById("ord-2026-1142")?.status).toBe("cancelled");

      act(() => {
        result.current.resetOrders();
      });
      expect(result.current.getOrderById("ord-2026-1142")?.status).toBe("dispatched");
    });

    it("persists changes to localStorage", () => {
      const { result } = renderHook(() => useAdminOrdersStore());

      act(() => {
        result.current.transitionOrderStatus("ord-2026-1145", "processing");
      });

      const stored = localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
      expect(stored).toBeTruthy();
      expect(stored).toContain("processing");
    });
  });
});
