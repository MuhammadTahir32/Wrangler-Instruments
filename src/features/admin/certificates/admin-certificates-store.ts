/**
 * Regulatory Certificates & QA Matrix Reactive Store
 * Wrangler Surgical Instruments · P6-08
 * Matches HIFI-ADMIN-SPEC.md §4 & §8
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";

export type CertificateRegion = "GLOBAL" | "EU" | "UK" | "US" | "PK";

export type CertificateExpiryStatus = "active" | "expiring_soon" | "expired";

export interface AdminCertificate {
  id: string;
  slug: string;
  name: string;
  issuingBody: string;
  notifiedBodyNumber?: string;
  certificateNumber: string;
  validFrom: string; // YYYY-MM-DD
  validUntil: string; // YYYY-MM-DD
  scopeDescription: string;
  region: CertificateRegion;
  deviceClasses: string[];
  documentUrl: string;
  fileSizeBytes: number;
  associatedSkuCount: number;
  lastAuditDate?: string;
  nextSurveillanceAudit?: string;
  leadAuditorNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export const ADMIN_CERTIFICATES_STORAGE_KEY = "wrangler_certificates_admin_v1";

export interface ExpiryCalculation {
  status: CertificateExpiryStatus;
  daysRemaining: number;
  isOverdue: boolean;
  statusText: string;
  badgeClass: string;
}

/**
 * Calculates remaining validity days and expiry alert thresholds:
 * - > 90 days: Active / In Full Compliance (Emerald)
 * - 0 - 90 days: Surveillance Audit / Expiring Soon (Amber / Warning)
 * - < 0 days: Expired / Action Required (Rose / Error)
 */
export function calculateCertificateExpiry(validUntil: string): ExpiryCalculation {
  const expiryMs = new Date(validUntil).getTime();
  const nowMs = Date.now();
  const diffDays = Math.ceil((expiryMs - nowMs) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      status: "expired",
      daysRemaining: diffDays,
      isOverdue: true,
      statusText: `Expired (${Math.abs(diffDays)}d ago)`,
      badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    };
  }

  if (diffDays <= 90) {
    return {
      status: "expiring_soon",
      daysRemaining: diffDays,
      isOverdue: false,
      statusText: `Audit in ${diffDays}d`,
      badgeClass: "bg-amber-100 text-amber-900 border-amber-300 font-bold",
    };
  }

  return {
    status: "active",
    daysRemaining: diffDays,
    isOverdue: false,
    statusText: `Valid (${diffDays}d)`,
    badgeClass: "bg-emerald-50 text-emerald-900 border-emerald-300",
  };
}

export const REGION_CONFIG: Record<
  CertificateRegion,
  { label: string; badgeClass: string }
> = {
  GLOBAL: {
    label: "Global Standard",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
  },
  EU: {
    label: "European Union",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
  },
  UK: {
    label: "United Kingdom",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
  },
  US: {
    label: "United States",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
  },
  PK: {
    label: "Pakistan (Domestic)",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
  },
};

export function createInitialAdminCertificates(): AdminCertificate[] {
  return [
    {
      id: "cert-iso-13485",
      slug: "iso-13485-2016",
      name: "ISO 13485:2016 Medical Devices Quality Management System",
      issuingBody: "TÜV SÜD Product Service GmbH",
      notifiedBodyNumber: "0123",
      certificateNumber: "Q5 092734 0012 Rev. 02",
      validFrom: "2024-01-15",
      validUntil: "2027-01-14",
      scopeDescription:
        "Design, drop forging, precision machining, finishing, passivation, cleanroom packaging and distribution of manual reusable and sterile single-use surgical instruments.",
      region: "GLOBAL",
      deviceClasses: ["Class I", "Class Ir", "Class Is", "Class IIa"],
      documentUrl: "/certificates/iso-13485.pdf",
      fileSizeBytes: 2450000,
      associatedSkuCount: 140,
      lastAuditDate: "2024-01-10",
      nextSurveillanceAudit: "2027-01-05",
      leadAuditorNotes:
        "Passivation bath acid concentration logged to ASTM A967 Standard Practice without non-conformances.",
      createdAt: "2024-01-15T00:00:00Z",
      updatedAt: "2024-01-15T00:00:00Z",
    },
    {
      id: "cert-ce-mdr",
      slug: "ce-mdr-class-ir",
      name: "EU MDR 2017/745 Class Ir & Is Certification",
      issuingBody: "BSI Group The Netherlands B.V.",
      notifiedBodyNumber: "2797",
      certificateNumber: "MDR 742189 R000",
      validFrom: "2023-06-01",
      validUntil: "2028-05-31",
      scopeDescription:
        "Reusable surgical instruments including scissors, hemostatic forceps, needle holders, retractors, and sterile SUSI instruments compliant with European Regulation (EU) 2017/745.",
      region: "EU",
      deviceClasses: ["Class I Reusable", "Class Ir", "Class Is Sterile"],
      documentUrl: "/certificates/ce-mark-mdr.pdf",
      fileSizeBytes: 3120000,
      associatedSkuCount: 124,
      lastAuditDate: "2023-05-20",
      nextSurveillanceAudit: "2028-04-15",
      leadAuditorNotes:
        "Cleaning and sterilization IFU validation per ISO 17664 verified across all drop-forged scissor lines.",
      createdAt: "2023-06-01T00:00:00Z",
      updatedAt: "2023-06-01T00:00:00Z",
    },
    {
      id: "cert-fda",
      slug: "fda-device-listing",
      name: "US FDA Establishment Registration & Listing",
      issuingBody: "U.S. Food and Drug Administration (CDRH)",
      certificateNumber: "FEI: 3004819204 / Owner-Operator #3008912450",
      validFrom: "2024-01-01",
      validUntil: "2026-12-31",
      scopeDescription:
        "Foreign Manufacturer Establishment Registration and medical device listing for manual surgical cutting, clamping, and grasping instruments under 21 CFR 878.4800.",
      region: "US",
      deviceClasses: ["Class I (510k Exempt)", "21 CFR 878.4800"],
      documentUrl: "/certificates/fda-establishment.pdf",
      fileSizeBytes: 1850000,
      associatedSkuCount: 98,
      lastAuditDate: "2024-01-01",
      nextSurveillanceAudit: "2026-11-01",
      leadAuditorNotes:
        "Annual registration renewal confirmed with CDRH Electronic Submissions Gateway (ESG).",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
    {
      id: "cert-ukca",
      slug: "ukca-medical",
      name: "UKCA Medical Devices Regulations 2002 (SI 2002 No 618)",
      issuingBody: "SGS United Kingdom Limited",
      notifiedBodyNumber: "0120",
      certificateNumber: "UKCA 682014",
      validFrom: "2023-09-01",
      validUntil: "2028-08-31",
      scopeDescription:
        "General and cardiovascular manual surgical hand instruments conformant with the UK Medical Device Regulations 2002 for NHS Trust supply.",
      region: "UK",
      deviceClasses: ["Class I Manual Surgical", "Class IIa Active"],
      documentUrl: "/certificates/ukca-certificate.pdf",
      fileSizeBytes: 2890000,
      associatedSkuCount: 110,
      lastAuditDate: "2023-08-15",
      nextSurveillanceAudit: "2028-07-01",
      leadAuditorNotes:
        "UK Responsible Person (UKRP) mandate verified and logged with UK MHRA database.",
      createdAt: "2023-09-01T00:00:00Z",
      updatedAt: "2023-09-01T00:00:00Z",
    },
    {
      id: "cert-iso-14001",
      slug: "iso-14001-2015",
      name: "ISO 14001:2015 Environmental Management Standard",
      issuingBody: "Bureau Veritas Certification",
      certificateNumber: "EMS-98214-PK",
      validFrom: "2024-01-01",
      validUntil: "2027-12-31",
      scopeDescription:
        "Environmental management of surgical forge floor operations, closed-loop chemical passivation effluent neutralization, and emission controls in Sambrial, Sialkot.",
      region: "GLOBAL",
      deviceClasses: ["Environmental Facility Standard"],
      documentUrl: "/certificates/iso-14001.pdf",
      fileSizeBytes: 1420000,
      associatedSkuCount: 140,
      lastAuditDate: "2023-12-10",
      nextSurveillanceAudit: "2027-11-20",
      leadAuditorNotes:
        "Passivation rinse neutralizer filtration zero-discharge protocol verified.",
      createdAt: "2024-01-01T00:00:00Z",
      updatedAt: "2024-01-01T00:00:00Z",
    },
    {
      id: "cert-scci",
      slug: "scci-export-credential",
      name: "Sialkot Chamber of Commerce & Industry Export Credential",
      issuingBody: "Sialkot Chamber of Commerce & Industry (SCCI)",
      certificateNumber: "SCCI-M-110294 / Class-A Exporter",
      validFrom: "2026-01-01",
      validUntil: "2026-11-15", // Expiring soon (<90 days relative to Oct 2026)
      scopeDescription:
        "Authorized Class-A Medical Device Manufacturer and Exporter registration with Ministry of Commerce and Sialkot Chamber.",
      region: "PK",
      deviceClasses: ["Commercial Export License"],
      documentUrl: "/certificates/scci-export-membership.pdf",
      fileSizeBytes: 980000,
      associatedSkuCount: 140,
      lastAuditDate: "2026-01-01",
      nextSurveillanceAudit: "2026-11-01",
      leadAuditorNotes:
        "Annual membership renewal required before November 15, 2026.",
      createdAt: "2026-01-01T00:00:00Z",
      updatedAt: "2026-01-01T00:00:00Z",
    },
  ];
}

export function loadAdminCertificatesFromStorage(): AdminCertificate[] {
  if (typeof window === "undefined") {
    return createInitialAdminCertificates();
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_CERTIFICATES_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAdminCertificates();
      window.localStorage.setItem(
        ADMIN_CERTIFICATES_STORAGE_KEY,
        JSON.stringify(initial)
      );
      return initial;
    }
    const parsed = JSON.parse(raw) as AdminCertificate[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load admin certificates from localStorage:", err);
  }
  return createInitialAdminCertificates();
}

export function saveAdminCertificatesToStorage(
  certs: AdminCertificate[]
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      ADMIN_CERTIFICATES_STORAGE_KEY,
      JSON.stringify(certs)
    );
  } catch (err) {
    console.error("Failed to save admin certificates to localStorage:", err);
  }
}

export interface UseAdminCertificatesStoreReturn {
  certificates: AdminCertificate[];
  getCertificateById: (id: string) => AdminCertificate | undefined;
  createCertificate: (
    cert: Omit<AdminCertificate, "id" | "createdAt" | "updatedAt">
  ) => AdminCertificate;
  updateCertificate: (
    id: string,
    updates: Partial<Omit<AdminCertificate, "id" | "createdAt">>
  ) => void;
  deleteCertificate: (id: string) => void;
  resetCertificates: () => void;
  expiryAlertCount: number;
}

const storeListeners = new Set<(certs: AdminCertificate[]) => void>();

export function useAdminCertificatesStore(): UseAdminCertificatesStoreReturn {
  const [certificates, setCertificates] = useState<AdminCertificate[]>(
    loadAdminCertificatesFromStorage
  );

  useEffect(() => {
    storeListeners.add(setCertificates);
    return () => {
      storeListeners.delete(setCertificates);
    };
  }, []);

  const persist = useCallback((updated: AdminCertificate[]) => {
    saveAdminCertificatesToStorage(updated);
    setCertificates(updated);
    storeListeners.forEach((listener) => listener(updated));
  }, []);

  const getCertificateById = useCallback(
    (id: string): AdminCertificate | undefined => {
      const clean = id.trim().toLowerCase();
      return certificates.find(
        (c) =>
          c.id.toLowerCase() === clean ||
          c.slug.toLowerCase() === clean ||
          c.certificateNumber.toLowerCase() === clean
      );
    },
    [certificates]
  );

  const createCertificate = useCallback(
    (
      certData: Omit<AdminCertificate, "id" | "createdAt" | "updatedAt">
    ): AdminCertificate => {
      const current = loadAdminCertificatesFromStorage();
      const now = new Date().toISOString();
      const id = `cert-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const newCert: AdminCertificate = {
        ...certData,
        id,
        createdAt: now,
        updatedAt: now,
      };

      persist([newCert, ...current]);
      return newCert;
    },
    [persist]
  );

  const updateCertificate = useCallback(
    (
      id: string,
      updates: Partial<Omit<AdminCertificate, "id" | "createdAt">>
    ) => {
      const current = loadAdminCertificatesFromStorage();
      const now = new Date().toISOString();
      persist(
        current.map((c) => {
          if (c.id !== id) return c;
          return {
            ...c,
            ...updates,
            updatedAt: now,
          };
        })
      );
    },
    [persist]
  );

  const deleteCertificate = useCallback(
    (id: string) => {
      const current = loadAdminCertificatesFromStorage();
      persist(current.filter((c) => c.id !== id));
    },
    [persist]
  );

  const resetCertificates = useCallback(() => {
    const initial = createInitialAdminCertificates();
    persist(initial);
  }, [persist]);

  const expiryAlertCount = useMemo(() => {
    return certificates.filter((c) => {
      const calc = calculateCertificateExpiry(c.validUntil);
      return calc.status === "expiring_soon" || calc.status === "expired";
    }).length;
  }, [certificates]);

  return {
    certificates,
    getCertificateById,
    createCertificate,
    updateCertificate,
    deleteCertificate,
    resetCertificates,
    expiryAlertCount,
  };
}
