/**
 * Master Administrative Store & Global Configuration
 * Wrangler Surgical Instruments · P6-09
 * Matches HIFI-ADMIN-SPEC.md §2 & §5, PRD §8 & §11.1
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useEffect } from "react";

export const ADMIN_SETTINGS_STORAGE_KEY = "wrangler_store_settings_v1";

export interface CompanySettings {
  brandName: string;
  legalEntityName: string;
  establishedYear: number;
  originCity: string;
  sialkotFactoryAddress: string;
  lahoreOfficeAddress: string;
  exportSalesEmail: string;
  generalInquiryEmail: string;
  telephoneNumber: string;
  whatsappConciergeNumber: string;
  ntnNumber: string;
  strnNumber: string;
  scciRegistrationNumber: string;
  fdaOwnerOperatorNumber: string;
  dunsNumber: string;
}

export interface CodRulesSettings {
  isCodEnabled: boolean;
  minOrderPkr: number;
  maxOrderPkr: number;
  requirePhoneVerification: boolean;
  standardCourierFeePkr: number;
  taxRatePercent: number;
  pricesIncludeTax: boolean;
  codInstructions: string;
}

export interface DeliveryZoneSetting {
  code: string;
  name: string;
  cities: string[];
  baseShippingFeePkr: number;
  freeShippingThresholdPkr: number;
  estimatedDelivery: string;
  isCodEnabled: boolean;
}

export interface QuoteSlaSettings {
  standardTargetSlaHours: number;
  urgentTargetSlaHours: number;
  defaultExportCurrency: "USD" | "EUR" | "GBP";
  defaultPriceLockDays: number;
  defaultIncoterm: "FOB" | "CIF" | "EXW" | "CFR";
  defaultPaymentTerms: string;
  bankSwiftBic: string;
  bankName: string;
  bankBranch: string;
}

export interface EmailConfigSettings {
  providerMode: "mock_sandbox" | "resend_api";
  defaultSenderName: string;
  defaultSenderEmail: string;
  quotesNotificationEmail: string;
  ordersNotificationEmail: string;
  regulatoryAlertsEmail: string;
  templatesActive: {
    quoteReceived: boolean;
    proformaProposal: boolean;
    threadMessage: boolean;
    orderConfirmed: boolean;
    orderMilestones: boolean;
    staffQuoteAlert: boolean;
    staffOrderAlert: boolean;
    staffStockAlert: boolean;
    staffCertAlert: boolean;
    staffInquiryAlert: boolean;
  };
}

export interface SeoDefaultsSettings {
  siteTitleSuffix: string;
  defaultMetaDescription: string;
  canonicalDomain: string;
  googleSearchConsoleTag: string;
  fallbackOgImageUrl: string;
  allowIndexing: boolean;
}

export interface AdminStoreSettings {
  company: CompanySettings;
  codRules: CodRulesSettings;
  deliveryZones: DeliveryZoneSetting[];
  quoteSla: QuoteSlaSettings;
  emailConfig: EmailConfigSettings;
  seoDefaults: SeoDefaultsSettings;
  lastUpdated: string;
}

export function createInitialAdminSettings(): AdminStoreSettings {
  return {
    company: {
      brandName: "Wrangler Surgical Instruments",
      legalEntityName: "Wrangler Instruments Manufacturing (Pvt) Ltd.",
      establishedYear: 2007,
      originCity: "Sialkot, Pakistan",
      sialkotFactoryAddress:
        "Kashmir Road, Pacca Garha, Sialkot 51310, Punjab, Pakistan",
      lahoreOfficeAddress:
        "Suite 402, Al-Hafeez Executive, 30 Firdous Market Road, Gulberg III, Lahore, Punjab, Pakistan",
      exportSalesEmail: "export@wranglersurgical.com",
      generalInquiryEmail: "info@wranglersurgical.com",
      telephoneNumber: "+92 300 8612345",
      whatsappConciergeNumber: "+92 300 8612345",
      ntnNumber: "3194820-7",
      strnNumber: "3277876123456",
      scciRegistrationNumber: "M-48291",
      fdaOwnerOperatorNumber: "3008912450",
      dunsNumber: "64-582-9104",
    },
    codRules: {
      isCodEnabled: true,
      minOrderPkr: 1000,
      maxOrderPkr: 50000,
      requirePhoneVerification: true,
      standardCourierFeePkr: 350,
      taxRatePercent: 18,
      pricesIncludeTax: true,
      codInstructions:
        "Exact cash payment must be handed to the courier officer upon receipt of the parcel. Inspection allowed before payment if sealed tape is intact.",
    },
    deliveryZones: [
      {
        code: "ZONE_MAJOR_URBAN",
        name: "Major Metros (Lahore, Karachi, Islamabad, Rawalpindi, Sialkot, Faisalabad, Multan, Peshawar)",
        cities: [
          "Lahore",
          "Karachi",
          "Islamabad",
          "Rawalpindi",
          "Sialkot",
          "Faisalabad",
          "Multan",
          "Peshawar",
        ],
        baseShippingFeePkr: 350,
        freeShippingThresholdPkr: 5000,
        estimatedDelivery: "2–3 Business Days",
        isCodEnabled: true,
      },
      {
        code: "ZONE_REGIONAL",
        name: "Regional Punjab & Sindh Cities (Gujranwala, Bahawalpur, Sukkur, Hyderabad, etc.)",
        cities: [
          "Gujranwala",
          "Bahawalpur",
          "Sargodha",
          "Sahiwal",
          "Sukkur",
          "Hyderabad",
          "Jhelum",
          "Sheikhupura",
          "Kasur",
          "Gujrat",
          "Rahim Yar Khan",
          "Larkana",
          "Nawabshah",
          "Mirpur Khas",
          "Chiniot",
          "Okara",
        ],
        baseShippingFeePkr: 450,
        freeShippingThresholdPkr: 8000,
        estimatedDelivery: "3–5 Business Days",
        isCodEnabled: true,
      },
      {
        code: "ZONE_REMOTE",
        name: "Remote Corridors (Balochistan, KPK High-Valley, AJK & Gilgit-Baltistan)",
        cities: [
          "Quetta",
          "Gwadar",
          "Gilgit",
          "Skardu",
          "Muzaffarabad",
          "Mirpur",
          "Swat",
          "Dera Ismail Khan",
          "Abbottabad",
          "Mardan",
          "Bannu",
          "Turbat",
          "Khuzdar",
          "Zhob",
          "Chitral",
          "Hunza",
          "Kotli",
          "Rawalakot",
        ],
        baseShippingFeePkr: 650,
        freeShippingThresholdPkr: 12000,
        estimatedDelivery: "5–7 Business Days",
        isCodEnabled: true,
      },
      {
        code: "ZONE_EXPRESS_LHR",
        name: "Lahore Central Express (Same-Day / 24h Express Courier Handover)",
        cities: ["Lahore Express"],
        baseShippingFeePkr: 500,
        freeShippingThresholdPkr: 10000,
        estimatedDelivery: "24 Hours Express",
        isCodEnabled: true,
      },
    ],
    quoteSla: {
      standardTargetSlaHours: 24,
      urgentTargetSlaHours: 12,
      defaultExportCurrency: "USD",
      defaultPriceLockDays: 30,
      defaultIncoterm: "FOB",
      defaultPaymentTerms:
        "30% T/T Advance Deposit upon Proforma confirmation; 70% Balance against Bill of Lading (B/L) copy.",
      bankSwiftBic: "HABB000213",
      bankName: "Habib Metropolitan Bank Limited",
      bankBranch: "Kashmir Road Branch, Sialkot, Pakistan",
    },
    emailConfig: {
      providerMode: "resend_api",
      defaultSenderName: "Wrangler Surgical Directorate",
      defaultSenderEmail: "notifications@wranglersurgical.com",
      quotesNotificationEmail: "export@wranglersurgical.com",
      ordersNotificationEmail: "orders@wranglersurgical.com",
      regulatoryAlertsEmail: "qa@wranglersurgical.com",
      templatesActive: {
        quoteReceived: true,
        proformaProposal: true,
        threadMessage: true,
        orderConfirmed: true,
        orderMilestones: true,
        staffQuoteAlert: true,
        staffOrderAlert: true,
        staffStockAlert: true,
        staffCertAlert: true,
        staffInquiryAlert: true,
      },
    },
    seoDefaults: {
      siteTitleSuffix:
        "| Wrangler Surgical Instruments — Sialkot Medical Grade",
      defaultMetaDescription:
        "Wrangler Surgical Instruments is a premier Sialkot-based manufacturer of high-precision reusable and sterile surgical instruments compliant with ISO 13485:2016 and EU MDR 2017/745.",
      canonicalDomain: "https://wranglersurgical.com",
      googleSearchConsoleTag:
        "google-site-verification=wrangler_qa_mfg_verified_2026",
      fallbackOgImageUrl: "/og-image.jpg",
      allowIndexing: true,
    },
    lastUpdated: new Date().toISOString(),
  };
}

export function loadAdminSettingsFromStorage(): AdminStoreSettings {
  if (typeof window === "undefined") {
    return createInitialAdminSettings();
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AdminStoreSettings>;
      const initial = createInitialAdminSettings();
      return {
        ...initial,
        ...parsed,
        company: { ...initial.company, ...parsed.company },
        codRules: { ...initial.codRules, ...parsed.codRules },
        deliveryZones: parsed.deliveryZones || initial.deliveryZones,
        quoteSla: { ...initial.quoteSla, ...parsed.quoteSla },
        emailConfig: {
          ...initial.emailConfig,
          ...parsed.emailConfig,
          templatesActive: {
            ...initial.emailConfig.templatesActive,
            ...parsed.emailConfig?.templatesActive,
          },
        },
        seoDefaults: { ...initial.seoDefaults, ...parsed.seoDefaults },
      };
    }
  } catch (err) {
    console.error("Failed to load admin settings from localStorage:", err);
  }
  return createInitialAdminSettings();
}

export function saveAdminSettingsToStorage(settings: AdminStoreSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ADMIN_SETTINGS_STORAGE_KEY,
      JSON.stringify(settings)
    );
  } catch (err) {
    console.error("Failed to save admin settings to localStorage:", err);
  }
}

// Global subscriber set to sync multiple hook instances across the UI
const settingsListeners = new Set<(s: AdminStoreSettings) => void>();

export interface UseAdminSettingsStoreReturn {
  settings: AdminStoreSettings;
  updateCompany: (updates: Partial<CompanySettings>) => void;
  updateCodRules: (updates: Partial<CodRulesSettings>) => void;
  updateDeliveryZones: (zones: DeliveryZoneSetting[]) => void;
  updateZone: (code: string, updates: Partial<DeliveryZoneSetting>) => void;
  updateQuoteSla: (updates: Partial<QuoteSlaSettings>) => void;
  updateEmailConfig: (updates: Partial<EmailConfigSettings>) => void;
  updateSeoDefaults: (updates: Partial<SeoDefaultsSettings>) => void;
  saveSettings: (newSettings: AdminStoreSettings) => void;
  resetToDefaults: () => AdminStoreSettings;
}

export function useAdminSettingsStore(): UseAdminSettingsStoreReturn {
  const [settings, setSettings] = useState<AdminStoreSettings>(
    loadAdminSettingsFromStorage
  );

  useEffect(() => {
    settingsListeners.add(setSettings);
    return () => {
      settingsListeners.delete(setSettings);
    };
  }, []);

  const persist = useCallback((updated: AdminStoreSettings) => {
    saveAdminSettingsToStorage(updated);
    setSettings(updated);
    settingsListeners.forEach((listener) => listener(updated));
  }, []);

  const saveSettings = useCallback(
    (newSettings: AdminStoreSettings) => {
      const stamp: AdminStoreSettings = {
        ...newSettings,
        lastUpdated: new Date().toISOString(),
      };
      persist(stamp);
    },
    [persist]
  );

  const updateCompany = useCallback(
    (updates: Partial<CompanySettings>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        company: {
          ...current.company,
          ...updates,
        },
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateCodRules = useCallback(
    (updates: Partial<CodRulesSettings>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        codRules: {
          ...current.codRules,
          ...updates,
        },
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateDeliveryZones = useCallback(
    (zones: DeliveryZoneSetting[]) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        deliveryZones: zones,
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateZone = useCallback(
    (code: string, updates: Partial<DeliveryZoneSetting>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        deliveryZones: current.deliveryZones.map((z) =>
          z.code === code ? { ...z, ...updates } : z
        ),
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateQuoteSla = useCallback(
    (updates: Partial<QuoteSlaSettings>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        quoteSla: {
          ...current.quoteSla,
          ...updates,
        },
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateEmailConfig = useCallback(
    (updates: Partial<EmailConfigSettings>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        emailConfig: {
          ...current.emailConfig,
          ...updates,
          templatesActive: {
            ...current.emailConfig.templatesActive,
            ...updates.templatesActive,
          },
        },
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const updateSeoDefaults = useCallback(
    (updates: Partial<SeoDefaultsSettings>) => {
      const current = loadAdminSettingsFromStorage();
      const updated: AdminStoreSettings = {
        ...current,
        seoDefaults: {
          ...current.seoDefaults,
          ...updates,
        },
        lastUpdated: new Date().toISOString(),
      };
      persist(updated);
    },
    [persist]
  );

  const resetToDefaults = useCallback(() => {
    const initial = createInitialAdminSettings();
    persist(initial);
    return initial;
  }, [persist]);

  return {
    settings,
    updateCompany,
    updateCodRules,
    updateDeliveryZones,
    updateZone,
    updateQuoteSla,
    updateEmailConfig,
    updateSeoDefaults,
    saveSettings,
    resetToDefaults,
  };
}
