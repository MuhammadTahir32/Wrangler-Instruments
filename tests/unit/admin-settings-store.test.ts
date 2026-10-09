/**
 * Admin Settings Reactive Store Unit Tests
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminSettingsStore,
  createInitialAdminSettings,
  loadAdminSettingsFromStorage,
  saveAdminSettingsToStorage,
  ADMIN_SETTINGS_STORAGE_KEY,
} from "@/features/admin/settings/admin-settings-store";

describe("Admin Settings Reactive Store Suite (P6-09)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("initializes with complete authentic factory defaults", () => {
    const initial = createInitialAdminSettings();

    // Company & Plant
    expect(initial.company.brandName).toBe("Wrangler Surgical Instruments");
    expect(initial.company.originCity).toBe("Sialkot, Pakistan");
    expect(initial.company.ntnNumber).toBe("3194820-7");
    expect(initial.company.strnNumber).toBe("3277876123456");
    expect(initial.company.scciRegistrationNumber).toBe("M-48291");

    // COD Rules
    expect(initial.codRules.isCodEnabled).toBe(true);
    expect(initial.codRules.minOrderPkr).toBe(1000);
    expect(initial.codRules.maxOrderPkr).toBe(50000);
    expect(initial.codRules.taxRatePercent).toBe(18);

    // Delivery Zones (4 Pakistani logistics corridors)
    expect(initial.deliveryZones.length).toBe(4);
    expect(initial.deliveryZones[0]?.code).toBe("ZONE_MAJOR_URBAN");
    expect(initial.deliveryZones[0]?.baseShippingFeePkr).toBe(350);

    // Quote SLA
    expect(initial.quoteSla.standardTargetSlaHours).toBe(24);
    expect(initial.quoteSla.urgentTargetSlaHours).toBe(12);
    expect(initial.quoteSla.defaultExportCurrency).toBe("USD");

    // Email Config
    expect(initial.emailConfig.providerMode).toBe("resend_api");
    expect(initial.emailConfig.templatesActive.quoteReceived).toBe(true);

    // SEO Defaults
    expect(initial.seoDefaults.canonicalDomain).toBe("https://wranglersurgical.com");
    expect(initial.seoDefaults.allowIndexing).toBe(true);
  });

  it("loads settings from localStorage when available", () => {
    const custom = createInitialAdminSettings();
    custom.company.brandName = "Wrangler Precision Medical";
    custom.codRules.maxOrderPkr = 75000;
    saveAdminSettingsToStorage(custom);

    const loaded = loadAdminSettingsFromStorage();
    expect(loaded.company.brandName).toBe("Wrangler Precision Medical");
    expect(loaded.codRules.maxOrderPkr).toBe(75000);
  });

  it("recovers gracefully from corrupted storage JSON", () => {
    window.localStorage.setItem(ADMIN_SETTINGS_STORAGE_KEY, "invalid-json{}}");
    const loaded = loadAdminSettingsFromStorage();
    expect(loaded.company.brandName).toBe("Wrangler Surgical Instruments");
  });

  it("updates company credentials via hook and persists", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateCompany({
        brandName: "Wrangler Medical Technologies",
        exportSalesEmail: "global-sales@wranglersurgical.com",
      });
    });

    expect(result.current.settings.company.brandName).toBe(
      "Wrangler Medical Technologies"
    );
    expect(result.current.settings.company.exportSalesEmail).toBe(
      "global-sales@wranglersurgical.com"
    );

    const fromStorage = loadAdminSettingsFromStorage();
    expect(fromStorage.company.brandName).toBe("Wrangler Medical Technologies");
  });

  it("updates COD domestic bounds and payment rules", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateCodRules({
        minOrderPkr: 2500,
        maxOrderPkr: 100000,
        taxRatePercent: 17,
      });
    });

    expect(result.current.settings.codRules.minOrderPkr).toBe(2500);
    expect(result.current.settings.codRules.maxOrderPkr).toBe(100000);
    expect(result.current.settings.codRules.taxRatePercent).toBe(17);
  });

  it("updates individual delivery zone parameters", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateZone("ZONE_MAJOR_URBAN", {
        baseShippingFeePkr: 400,
        freeShippingThresholdPkr: 6000,
      });
    });

    const urbanZone = result.current.settings.deliveryZones.find(
      (z) => z.code === "ZONE_MAJOR_URBAN"
    );
    expect(urbanZone?.baseShippingFeePkr).toBe(400);
    expect(urbanZone?.freeShippingThresholdPkr).toBe(6000);
  });

  it("updates quote SLA turnaround commitments and currencies", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateQuoteSla({
        standardTargetSlaHours: 18,
        defaultExportCurrency: "EUR",
        defaultIncoterm: "CIF",
      });
    });

    expect(result.current.settings.quoteSla.standardTargetSlaHours).toBe(18);
    expect(result.current.settings.quoteSla.defaultExportCurrency).toBe("EUR");
    expect(result.current.settings.quoteSla.defaultIncoterm).toBe("CIF");
  });

  it("updates email subsystem provider and template toggles", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateEmailConfig({
        providerMode: "mock_sandbox",
        templatesActive: {
          ...result.current.settings.emailConfig.templatesActive,
          staffStockAlert: false,
        },
      });
    });

    expect(result.current.settings.emailConfig.providerMode).toBe("mock_sandbox");
    expect(result.current.settings.emailConfig.templatesActive.staffStockAlert).toBe(
      false
    );
  });

  it("updates SEO defaults and SERP settings", () => {
    const { result } = renderHook(() => useAdminSettingsStore());

    act(() => {
      result.current.updateSeoDefaults({
        siteTitleSuffix: "| Premium Sialkot Surgical Instruments",
        allowIndexing: false,
      });
    });

    expect(result.current.settings.seoDefaults.siteTitleSuffix).toBe(
      "| Premium Sialkot Surgical Instruments"
    );
    expect(result.current.settings.seoDefaults.allowIndexing).toBe(false);
  });

  it("synchronizes across multiple hook instances and restores factory defaults", () => {
    const { result: hook1 } = renderHook(() => useAdminSettingsStore());
    const { result: hook2 } = renderHook(() => useAdminSettingsStore());

    act(() => {
      hook1.current.updateCompany({ brandName: "Shared Company Update" });
    });

    expect(hook2.current.settings.company.brandName).toBe(
      "Shared Company Update"
    );

    // Reset to defaults
    act(() => {
      hook1.current.resetToDefaults();
    });

    expect(hook1.current.settings.company.brandName).toBe(
      "Wrangler Surgical Instruments"
    );
    expect(hook2.current.settings.company.brandName).toBe(
      "Wrangler Surgical Instruments"
    );
  });
});
