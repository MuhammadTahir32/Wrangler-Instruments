/**
 * Unit Test Suite for Admin Audit Trail Reactive Store
 * Wrangler Surgical Instruments · P6-15
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminAuditLogStore,
  createInitialAuditEntries,
  loadAuditStateFromStorage,
  saveAuditStateToStorage,
  ADMIN_AUDIT_STORAGE_KEY,
} from "../../src/features/admin/audit/admin-audit-store";

describe("Admin Audit Trail Reactive Store Suite (P6-15)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with authentic security and operational audit records and aggregates KPIs", () => {
    const { result } = renderHook(() => useAdminAuditLogStore());

    expect(result.current.entries.length).toBeGreaterThanOrEqual(12);

    const { metrics } = result.current;
    expect(metrics.totalCount).toBeGreaterThanOrEqual(12);
    expect(metrics.criticalCount).toBeGreaterThan(0);
    expect(metrics.distinctActors).toBeGreaterThanOrEqual(4);
    expect(metrics.recent24hCount).toBeGreaterThanOrEqual(1);
  });

  it("appends a new high-privilege audit record and prepends to the ledger", () => {
    const { result } = renderHook(() => useAdminAuditLogStore());
    const initialCount = result.current.entries.length;

    act(() => {
      result.current.appendAuditEntry({
        actorId: "usr-001",
        actorName: "Dr. Eleanor Vance",
        actorEmail: "e.vance@wranglersurgical.com",
        actorRole: "Managing Director",
        action: "security.ip_whitelist_update",
        actionCategory: "security",
        entityType: "settings",
        entityId: "whitelist.office_vpn",
        entitySummary: "Added static Sialkot Plant IP to corporate bypass whitelist",
        severity: "critical",
        oldData: { ips: ["182.185.142.10"] },
        newData: { ips: ["182.185.142.10", "182.185.142.11"] },
        ipAddress: "182.185.142.10",
        locationCountry: "Pakistan",
        userAgent: "Mozilla/5.0 Chrome/129.0",
      });
    });

    expect(result.current.entries.length).toBe(initialCount + 1);
    const first = result.current.entries[0];
    expect(first.action).toBe("security.ip_whitelist_update");
    expect(first.severity).toBe("critical");
    expect(first.id).toBeDefined();
    expect(first.createdAt).toBeDefined();
  });

  it("resets audit trail back to initial sample dataset", () => {
    const { result } = renderHook(() => useAdminAuditLogStore());

    act(() => {
      result.current.appendAuditEntry({
        actorId: "test-actor",
        actorName: "Temporary Tester",
        actorEmail: "test@wrangler.com",
        actorRole: "Tester",
        action: "test.action",
        actionCategory: "catalog",
        entityType: "test",
        entityId: "T-01",
        entitySummary: "Temporary event",
        severity: "low",
        ipAddress: "127.0.0.1",
        locationCountry: "Pakistan",
        userAgent: "TestAgent",
      });
    });

    expect(result.current.entries[0].action).toBe("test.action");

    act(() => {
      result.current.resetToInitialAuditLog();
    });

    expect(result.current.entries.length).toBeGreaterThanOrEqual(12);
    expect(result.current.entries[0].action).not.toBe("test.action");
  });

  it("recovers safely from malformed JSON in localStorage", () => {
    localStorage.setItem(ADMIN_AUDIT_STORAGE_KEY, "invalid-json{{}");
    const loaded = loadAuditStateFromStorage();
    expect(loaded.entries.length).toBeGreaterThanOrEqual(12);
  });

  it("saves and loads audit state faithfully in localStorage", () => {
    const initial = createInitialAuditEntries();
    saveAuditStateToStorage({ entries: initial });

    const raw = localStorage.getItem(ADMIN_AUDIT_STORAGE_KEY);
    expect(raw).toBeTruthy();

    const loaded = loadAuditStateFromStorage();
    expect(loaded.entries.length).toBe(initial.length);
  });
});
