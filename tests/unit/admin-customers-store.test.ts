/**
 * Unit Test Suite for Admin Customers & Institutional CRM Reactive Store
 * Wrangler Surgical Instruments · P6-13
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminCustomersStore,
  createInitialCustomers,
  loadCustomersFromStorage,
  saveCustomersToStorage,
  ADMIN_CUSTOMERS_STORAGE_KEY,
} from "../../src/features/admin/customers/admin-customers-store";

describe("Admin Customers Reactive Store Suite (P6-13)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with authentic institutional customers and aggregates KPI metrics", () => {
    const { result } = renderHook(() => useAdminCustomersStore());

    expect(result.current.customers.length).toBeGreaterThanOrEqual(7);

    const { metrics } = result.current;
    expect(metrics.totalCount).toBeGreaterThanOrEqual(7);
    expect(metrics.hospitalCount).toBeGreaterThan(0);
    expect(metrics.exportCount).toBeGreaterThan(0);
    expect(metrics.domesticCount).toBeGreaterThan(0);
    expect(metrics.verifiedCount).toBeGreaterThan(0);
    expect(metrics.totalLifetimeSpendPkr).toBeGreaterThan(0);
    expect(metrics.verifiedPercentage).toBeGreaterThan(0);
    expect(metrics.verifiedPercentage).toBeLessThanOrEqual(100);
  });

  it("adds a CRM note to an existing customer record", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const target = result.current.customers[0];
    const prevNotesCount = target.crmNotes.length;

    act(() => {
      result.current.addCrmNote(
        target.id,
        "Confirmed consignment dispatch for NHS theatre 4.",
        "Dr. Eleanor Vance",
        "Clinical Supply Liaison"
      );
    });

    const updated = result.current.customers.find((c) => c.id === target.id);
    expect(updated).toBeDefined();
    expect(updated!.crmNotes.length).toBe(prevNotesCount + 1);
    expect(updated!.crmNotes[0].comment).toBe("Confirmed consignment dispatch for NHS theatre 4.");
    expect(updated!.crmNotes[0].author).toBe("Dr. Eleanor Vance");
    expect(updated!.crmNotes[0].authorRole).toBe("Clinical Supply Liaison");
    expect(updated!.crmNotes[0].timestamp).toBeDefined();
  });

  it("ignores empty or whitespace-only CRM notes", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const target = result.current.customers[0];
    const prevNotesCount = target.crmNotes.length;

    act(() => {
      result.current.addCrmNote(target.id, "   ");
    });

    const updated = result.current.customers.find((c) => c.id === target.id);
    expect(updated!.crmNotes.length).toBe(prevNotesCount);
  });

  it("updates commercial terms for an institutional account", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const target = result.current.customers[0];

    act(() => {
      result.current.updateCustomerTerms(target.id, "Net 60 Days with Irrevocable LC");
    });

    const updated = result.current.customers.find((c) => c.id === target.id);
    expect(updated!.paymentTerms).toBe("Net 60 Days with Irrevocable LC");
  });

  it("toggles institutional verification status and updates verification metrics", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const verifiedTarget = result.current.customers.find((c) => c.isVerified);
    expect(verifiedTarget).toBeDefined();

    const initialVerifiedCount = result.current.metrics.verifiedCount;

    act(() => {
      result.current.toggleCustomerVerification(verifiedTarget!.id);
    });

    let updated = result.current.customers.find((c) => c.id === verifiedTarget!.id);
    expect(updated!.isVerified).toBe(false);
    expect(result.current.metrics.verifiedCount).toBe(initialVerifiedCount - 1);

    // Toggle back
    act(() => {
      result.current.toggleCustomerVerification(verifiedTarget!.id);
    });

    updated = result.current.customers.find((c) => c.id === verifiedTarget!.id);
    expect(updated!.isVerified).toBe(true);
    expect(result.current.metrics.verifiedCount).toBe(initialVerifiedCount);
  });

  it("updates generic customer details like contact name or tax identification", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const target = result.current.customers[0];

    act(() => {
      result.current.updateCustomer(target.id, {
        fullName: "Dame Sarah Linwood",
        taxId: "GB-VAT-999888777",
      });
    });

    const updated = result.current.customers.find((c) => c.id === target.id);
    expect(updated!.fullName).toBe("Dame Sarah Linwood");
    expect(updated!.taxId).toBe("GB-VAT-999888777");
  });

  it("resets customer state to authentic initial dataset", () => {
    const { result } = renderHook(() => useAdminCustomersStore());
    const target = result.current.customers[0];

    act(() => {
      result.current.updateCustomer(target.id, { fullName: "Modified Name" });
    });

    expect(result.current.customers.find((c) => c.id === target.id)!.fullName).toBe("Modified Name");

    act(() => {
      result.current.resetToInitialCustomers();
    });

    const fresh = result.current.customers.find((c) => c.id === target.id);
    expect(fresh!.fullName).not.toBe("Modified Name");
  });

  it("recovers safely from malformed JSON in localStorage", () => {
    localStorage.setItem(ADMIN_CUSTOMERS_STORAGE_KEY, "invalid-json-payload{{{");
    const state = loadCustomersFromStorage();
    expect(state.customers.length).toBeGreaterThanOrEqual(7);
  });

  it("saves and loads customer state properly in localStorage", () => {
    const initial = createInitialCustomers();
    saveCustomersToStorage({ customers: initial });

    const raw = localStorage.getItem(ADMIN_CUSTOMERS_STORAGE_KEY);
    expect(raw).toBeTruthy();

    const loaded = loadCustomersFromStorage();
    expect(loaded.customers.length).toBe(initial.length);
  });
});
