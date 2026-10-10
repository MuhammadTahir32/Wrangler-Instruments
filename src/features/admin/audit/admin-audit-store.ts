/**
 * Security & Back-Office Audit Log Reactive Store
 * Wrangler Surgical Instruments · P6-15
 * Matches 01-PRD.md §11.3, §12.2 and Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";

export type AuditSeverity = "low" | "medium" | "high" | "critical";

export type AuditActionCategory =
  | "catalog"
  | "orders"
  | "quotes"
  | "inventory"
  | "governance"
  | "security"
  | "certificates";

export interface AuditLogEntry {
  id: string;
  actorId: string;
  actorName: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  actionCategory: AuditActionCategory;
  entityType: string;
  entityId: string;
  entitySummary: string;
  severity: AuditSeverity;
  oldData?: Record<string, unknown> | null;
  newData?: Record<string, unknown> | null;
  ipAddress: string;
  locationCountry: string;
  userAgent: string;
  createdAt: string;
}

export interface AuditLogState {
  entries: AuditLogEntry[];
}

export const ADMIN_AUDIT_STORAGE_KEY = "wrangler_admin_audit_v1";

export const SEVERITY_CONFIG: Record<
  AuditSeverity,
  { label: string; badgeClass: string; dotClass: string }
> = {
  low: {
    label: "Low Info",
    badgeClass: "bg-slate-50 text-slate-700 border-slate-200",
    dotClass: "bg-slate-400",
  },
  medium: {
    label: "Medium",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    dotClass: "bg-blue-500",
  },
  high: {
    label: "High Impact",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-300",
    dotClass: "bg-amber-500",
  },
  critical: {
    label: "Critical Security",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-300",
    dotClass: "bg-rose-600",
  },
};

export function createInitialAuditEntries(): AuditLogEntry[] {
  return [
    {
      id: "audit-001",
      actorId: "usr-001",
      actorName: "Dr. Eleanor Vance",
      actorEmail: "e.vance@wranglersurgical.com",
      actorRole: "Managing Director",
      action: "staff.role_change",
      actionCategory: "governance",
      entityType: "staff",
      entityId: "usr-004",
      entitySummary: "Promoted Tariq Mahmood to Executive Quality Director",
      severity: "high",
      oldData: {
        role: "quality_lead",
        permissions: ["catalog.read", "catalog.write", "certificates.read"],
      },
      newData: {
        role: "director_qa",
        permissions: [
          "catalog.read",
          "catalog.write",
          "certificates.read",
          "certificates.write",
          "audit.read",
        ],
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-10T04:30:00Z",
    },
    {
      id: "audit-002",
      actorId: "usr-002",
      actorName: "Farooq Ahmad Qureshi",
      actorEmail: "f.qureshi@wranglersurgical.com",
      actorRole: "Operations Admin",
      action: "orders.dispatch_courier",
      actionCategory: "orders",
      entityType: "orders",
      entityId: "ORD-2026-0048",
      entitySummary: "Dispatched COD consignment to Shifa International Hospital",
      severity: "medium",
      oldData: {
        status: "processing",
        courier: null,
        trackingNumber: null,
      },
      newData: {
        status: "dispatched",
        courier: "TCS Express",
        trackingNumber: "TCS-994820194",
        dispatchedAt: "2026-10-09T18:15:00Z",
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-09T18:15:00Z",
    },
    {
      id: "audit-003",
      actorId: "usr-003",
      actorName: "Zainab Malik",
      actorEmail: "z.malik@wranglersurgical.com",
      actorRole: "Sales Director",
      action: "quotes.proforma_issued",
      actionCategory: "quotes",
      entityType: "quotes",
      entityId: "RFQ-2026-008",
      entitySummary: "Issued formal SCCI proforma invoice to Royal London Hospital NHS",
      severity: "high",
      oldData: {
        stage: "under_review",
        quotedTotalUsd: null,
        incoterms: null,
      },
      newData: {
        stage: "proposal_sent",
        quotedTotalUsd: 14850.0,
        incoterms: "FOB Sialkot",
        currency: "USD",
        proformaInvoiceNumber: "PI-2026-0088",
      },
      ipAddress: "82.165.197.1",
      locationCountry: "United Kingdom",
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
      createdAt: "2026-10-09T15:40:00Z",
    },
    {
      id: "audit-004",
      actorId: "usr-004",
      actorName: "Tariq Mahmood",
      actorEmail: "t.mahmood@wranglersurgical.com",
      actorRole: "Plant Metallurgist",
      action: "inventory.batch_receipt",
      actionCategory: "inventory",
      entityType: "inventory",
      entityId: "WR-101-120",
      entitySummary: "Adson Forceps 120mm Forge Batch Passed QC (+50 units)",
      severity: "medium",
      oldData: {
        onHand: 450,
        available: 420,
      },
      newData: {
        onHand: 500,
        available: 470,
        batchNumber: "BATCH-2026-099",
        heatTreatmentCertified: true,
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-09T11:20:00Z",
    },
    {
      id: "audit-005",
      actorId: "usr-002",
      actorName: "Farooq Ahmad Qureshi",
      actorEmail: "f.qureshi@wranglersurgical.com",
      actorRole: "Operations Admin",
      action: "certificates.create",
      actionCategory: "certificates",
      entityType: "certificates",
      entityId: "CERT-ISO-13485",
      entitySummary: "Uploaded SGS UK surveillance audit certificate valid to 2029",
      severity: "high",
      oldData: null,
      newData: {
        certificateNumber: "PK26/10948",
        standard: "ISO 13485:2016",
        body: "SGS United Kingdom Ltd",
        validUntil: "2029-06-30T00:00:00Z",
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-08T16:00:00Z",
    },
    {
      id: "audit-006",
      actorId: "usr-001",
      actorName: "Dr. Eleanor Vance",
      actorEmail: "e.vance@wranglersurgical.com",
      actorRole: "Managing Director",
      action: "settings.update",
      actionCategory: "governance",
      entityType: "settings",
      entityId: "settings.cod",
      entitySummary: "Raised domestic Pakistan COD maximum order ceiling",
      severity: "high",
      oldData: {
        maxCodAmountPkr: 200000,
      },
      newData: {
        maxCodAmountPkr: 250000,
        updatedReason: "Increased demand from tertiary hospital clinics in Lahore",
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-08T09:30:00Z",
    },
    {
      id: "audit-007",
      actorId: "sys-001",
      actorName: "Security Perimeter Sentinel",
      actorEmail: "system@wranglersurgical.com",
      actorRole: "System Automation",
      action: "security.failed_logins_lockout",
      actionCategory: "security",
      entityType: "auth",
      entityId: "auth.login_guard",
      entitySummary: "Enforced 15-minute IP rate-limit after 5 failed password attempts",
      severity: "critical",
      oldData: {
        failedAttempts: 4,
        isBlocked: false,
      },
      newData: {
        failedAttempts: 5,
        isBlocked: true,
        blockExpiresAt: "2026-10-07T22:15:00Z",
        targetedEmail: "admin@wranglersurgical.com",
      },
      ipAddress: "194.26.29.112",
      locationCountry: "Netherlands",
      userAgent: "Python-urllib/3.10",
      createdAt: "2026-10-07T22:00:00Z",
    },
    {
      id: "audit-008",
      actorId: "usr-003",
      actorName: "Zainab Malik",
      actorEmail: "z.malik@wranglersurgical.com",
      actorRole: "Sales Director",
      action: "customers.verify_institutional",
      actionCategory: "governance",
      entityType: "customers",
      entityId: "CUST-1052",
      entitySummary: "Verified institutional tax credentials for Charité Berlin",
      severity: "medium",
      oldData: {
        isVerified: false,
      },
      newData: {
        isVerified: true,
        verifiedTaxId: "DE 301 948 291",
        verifiedAt: "2026-10-07T14:10:00Z",
      },
      ipAddress: "82.165.197.1",
      locationCountry: "United Kingdom",
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15",
      createdAt: "2026-10-07T14:10:00Z",
    },
    {
      id: "audit-009",
      actorId: "usr-004",
      actorName: "Tariq Mahmood",
      actorEmail: "t.mahmood@wranglersurgical.com",
      actorRole: "Plant Metallurgist",
      action: "products.update_metallurgy",
      actionCategory: "catalog",
      entityType: "products",
      entityId: "WR-204-145",
      entitySummary: "Updated Metzenbaum Scissors vacuum quench hardness spec",
      severity: "medium",
      oldData: {
        hardnessHrc: "52-54 HRC",
      },
      newData: {
        hardnessHrc: "54-56 HRC (Cryo-Tempered)",
        updatedStandard: "ASTM F899-20",
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-06T11:45:00Z",
    },
    {
      id: "audit-010",
      actorId: "usr-002",
      actorName: "Farooq Ahmad Qureshi",
      actorEmail: "f.qureshi@wranglersurgical.com",
      actorRole: "Operations Admin",
      action: "orders.payment_verified",
      actionCategory: "orders",
      entityType: "orders",
      entityId: "ORD-2026-0047",
      entitySummary: "Confirmed Bank Alfalah cash remittance for Fatima Memorial Hospital",
      severity: "low",
      oldData: {
        paymentStatus: "unpaid",
      },
      newData: {
        paymentStatus: "paid",
        paymentMethod: "cod_remitted",
        amountPkr: 420000,
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-05T16:20:00Z",
    },
    {
      id: "audit-011",
      actorId: "usr-001",
      actorName: "Dr. Eleanor Vance",
      actorEmail: "e.vance@wranglersurgical.com",
      actorRole: "Managing Director",
      action: "auth.mfa_enforced",
      actionCategory: "security",
      entityType: "governance",
      entityId: "policy.mfa",
      entitySummary: "Mandated mandatory WebAuthn MFA for all staff role modifications",
      severity: "critical",
      oldData: {
        enforceMfaForStaffEdits: false,
      },
      newData: {
        enforceMfaForStaffEdits: true,
        effectiveImmediate: true,
      },
      ipAddress: "182.185.142.10",
      locationCountry: "Pakistan",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/129.0.0.0",
      createdAt: "2026-10-04T12:00:00Z",
    },
    {
      id: "audit-012",
      actorId: "sys-002",
      actorName: "Cloudflare Cron Worker",
      actorEmail: "cron@wranglersurgical.com",
      actorRole: "System Automation",
      action: "system.outbox_sweep",
      actionCategory: "governance",
      entityType: "email_outbox",
      entityId: "outbox.sweep_0492",
      entitySummary: "Processed 42 queued transactional emails via Resend API",
      severity: "low",
      oldData: {
        pendingCount: 42,
      },
      newData: {
        sentCount: 42,
        failedCount: 0,
        averageLatencyMs: 240,
      },
      ipAddress: "172.64.32.1",
      locationCountry: "United States",
      userAgent: "Cloudflare-Workers/1.0",
      createdAt: "2026-10-04T08:00:00Z",
    },
  ];
}

export function loadAuditStateFromStorage(): AuditLogState {
  if (typeof window === "undefined") {
    return { entries: createInitialAuditEntries() };
  }
  try {
    const raw = localStorage.getItem(ADMIN_AUDIT_STORAGE_KEY);
    if (!raw) return { entries: createInitialAuditEntries() };
    const parsed = JSON.parse(raw) as Partial<AuditLogState>;
    if (!parsed || !Array.isArray(parsed.entries)) {
      return { entries: createInitialAuditEntries() };
    }
    return { entries: parsed.entries };
  } catch {
    return { entries: createInitialAuditEntries() };
  }
}

export function saveAuditStateToStorage(state: AuditLogState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_AUDIT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fail gracefully
  }
}

export function useAdminAuditLogStore() {
  const [state, setState] = useState<AuditLogState>(loadAuditStateFromStorage);

  // Sync cross-tab changes
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_AUDIT_STORAGE_KEY && event.newValue) {
        try {
          const fresh = JSON.parse(event.newValue) as AuditLogState;
          setState(fresh);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const appendAuditEntry = useCallback(
    (entry: Omit<AuditLogEntry, "id" | "createdAt"> & { createdAt?: string }) => {
      setState((prev) => {
        const newRecord: AuditLogEntry = {
          ...entry,
          id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          createdAt: entry.createdAt || new Date().toISOString(),
        };

        const nextEntries = [newRecord, ...prev.entries];
        const nextState = { entries: nextEntries };
        saveAuditStateToStorage(nextState);
        return nextState;
      });
    },
    []
  );

  const resetToInitialAuditLog = useCallback(() => {
    const initial = { entries: createInitialAuditEntries() };
    saveAuditStateToStorage(initial);
    setState(initial);
  }, []);

  // Aggregated KPIs
  const metrics = useMemo(() => {
    const totalCount = state.entries.length;
    const criticalCount = state.entries.filter((e) => e.severity === "critical" || e.severity === "high").length;
    const distinctActors = new Set(state.entries.map((e) => e.actorEmail)).size;

    // Past 24h count (simulated relative to 2026-10-10)
    const recent24hCount = state.entries.filter((e) => {
      const entryTime = new Date(e.createdAt).getTime();
      const cutoff = new Date("2026-10-10T06:00:00Z").getTime() - 24 * 60 * 60 * 1000;
      return entryTime >= cutoff;
    }).length;

    return {
      totalCount,
      criticalCount,
      distinctActors,
      recent24hCount,
    };
  }, [state.entries]);

  return {
    entries: state.entries,
    metrics,
    appendAuditEntry,
    resetToInitialAuditLog,
  };
}
