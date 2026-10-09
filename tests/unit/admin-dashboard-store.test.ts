/**
 * Unit Test Suite for Admin Executive Dashboard Reactive Store
 * Wrangler Surgical Instruments · P6-11
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminDashboardStore,
  generateTrendSeries,
  ADMIN_DASHBOARD_STORAGE_KEY,
} from "../../src/features/admin/dashboard/admin-dashboard-store";

describe("Admin Dashboard Reactive Store Suite (P6-11)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with default 30-day window and comparison enabled", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    expect(result.current.dateRange).toBe("30d");
    expect(result.current.compareWithPrevious).toBe(true);
    expect(result.current.kpis).toHaveLength(4);
    expect(result.current.trendPoints.length).toBeGreaterThan(0);
    expect(result.current.destinationHubs).toHaveLength(4);
    expect(result.current.topInstruments).toHaveLength(5);
  });

  it("updates date range and recalculates KPI metrics dynamically", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    const revenue30d = result.current.kpis[0]?.numericValue;

    act(() => {
      result.current.setDateRange("7d");
    });

    expect(result.current.dateRange).toBe("7d");
    const revenue7d = result.current.kpis[0]?.numericValue;
    expect(revenue7d).toBeDefined();
    expect(revenue30d).toBeDefined();
    expect(revenue7d).toBeLessThan(revenue30d!);

    // Check stored state
    const stored = JSON.parse(localStorage.getItem(ADMIN_DASHBOARD_STORAGE_KEY) || "{}");
    expect(stored.dateRange).toBe("7d");
  });

  it("toggles previous period comparison", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    expect(result.current.compareWithPrevious).toBe(true);

    act(() => {
      result.current.toggleCompare();
    });

    expect(result.current.compareWithPrevious).toBe(false);

    // Period label should change
    expect(result.current.kpis[0]?.periodLabel).toBe("overall pace");
  });

  it("allows dismissing an operational alert and persists dismissed state", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    const initialAlerts = result.current.operationalAlerts;
    if (initialAlerts.length > 0) {
      const alertIdToDismiss = initialAlerts[0]?.id;
      expect(alertIdToDismiss).toBeDefined();

      act(() => {
        result.current.dismissAlert(alertIdToDismiss!);
      });

      expect(
        result.current.operationalAlerts.some((a) => a.id === alertIdToDismiss)
      ).toBe(false);

      const stored = JSON.parse(localStorage.getItem(ADMIN_DASHBOARD_STORAGE_KEY) || "{}");
      expect(stored.dismissedAlertIds).toContain(alertIdToDismiss);
    }
  });

  it("resets dashboard state to default values", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    act(() => {
      result.current.setDateRange("90d");
      result.current.toggleCompare();
    });

    expect(result.current.dateRange).toBe("90d");
    expect(result.current.compareWithPrevious).toBe(false);

    act(() => {
      result.current.resetDashboard();
    });

    expect(result.current.dateRange).toBe("30d");
    expect(result.current.compareWithPrevious).toBe(true);
  });

  it("generates correct number of time-series trend points for various ranges", () => {
    const series7d = generateTrendSeries("7d");
    expect(series7d).toHaveLength(7);
    expect(series7d[0]).toHaveProperty("shortLabel");
    expect(series7d[0]).toHaveProperty("rfqs");
    expect(series7d[0]).toHaveProperty("orders");
    expect(series7d[0]).toHaveProperty("revenuePkr");

    const series30d = generateTrendSeries("30d");
    expect(series30d).toHaveLength(15);

    const series90d = generateTrendSeries("90d");
    expect(series90d).toHaveLength(12);

    const seriesYtd = generateTrendSeries("ytd");
    expect(seriesYtd).toHaveLength(12);
  });

  it("includes all 4 required KPI metric cards with sparkline curves", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    const [kpiRevenue, kpiOrders, kpiQuotes, kpiConversion] = result.current.kpis;

    expect(kpiRevenue?.id).toBe("kpi-cod-revenue");
    expect(kpiRevenue?.value).toContain("PKR");
    expect(kpiRevenue?.sparkline.length).toBeGreaterThan(0);
    expect(kpiRevenue?.deltaPercentage).toBe(18.2);

    expect(kpiOrders?.id).toBe("kpi-active-orders");
    expect(kpiOrders?.value).toContain("Orders");

    expect(kpiQuotes?.id).toBe("kpi-open-rfqs");
    expect(kpiQuotes?.value).toContain("Quotes");

    expect(kpiConversion?.id).toBe("kpi-rfq-conversion");
    expect(kpiConversion?.value).toContain("%");
    expect(kpiConversion?.isPositive).toBe(false);
  });

  it("calculates destination hubs with percentage rankings", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    const hubs = result.current.destinationHubs;
    expect(hubs).toHaveLength(4);

    const uk = hubs.find((h) => h.countryCode === "GB");
    expect(uk).toBeDefined();
    expect(uk?.percentage).toBe(38);
    expect(uk?.quotesCount).toBe(14);
  });

  it("ranks top requested instruments with SKU and stock statuses", () => {
    const { result } = renderHook(() => useAdminDashboardStore());

    const instruments = result.current.topInstruments;
    expect(instruments).toHaveLength(5);
    expect(instruments[0]?.sku).toBe("WR-101-120");
    expect(instruments[0]?.requestsCount).toBe(48);
    expect(["in_stock", "low_stock", "out_of_stock"]).toContain(instruments[0]?.status);
  });

  it("recovers gracefully from corrupted localStorage JSON", () => {
    localStorage.setItem(ADMIN_DASHBOARD_STORAGE_KEY, "invalid-json{{}");

    const { result } = renderHook(() => useAdminDashboardStore());
    expect(result.current.dateRange).toBe("30d");
    expect(result.current.compareWithPrevious).toBe(true);
  });
});
