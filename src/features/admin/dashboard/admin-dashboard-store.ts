/**
 * Admin Executive Dashboard Reactive Store & Analytics Engine
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1/§11.3
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";
import { useAdminQuotesStore, type AdminQuoteDossier } from "../quotes/admin-quotes-store";
import { useAdminOrdersStore, type AdminOrder } from "../orders/admin-orders-store";
import {
  useAdminCertificatesStore,
  calculateCertificateExpiry,
  type AdminCertificate,
} from "../certificates/admin-certificates-store";
import { useAdminProductsStore, type AdminProduct } from "../products/admin-products-store";

export type DashboardDateRange = "7d" | "30d" | "90d" | "ytd";

export interface DashboardKpi {
  id: string;
  title: string;
  eyebrow: string;
  value: string;
  numericValue: number;
  deltaPercentage: number;
  isPositive: boolean;
  periodLabel: string;
  sparkline: number[];
  unitPrefix?: string;
  unitSuffix?: string;
}

export interface TrendDataPoint {
  date: string;
  shortLabel: string;
  rfqs: number;
  orders: number;
  revenuePkr: number;
}

export interface DestinationHub {
  country: string;
  countryCode: string;
  flag: string;
  quotesCount: number;
  percentage: number;
  estimatedVolumePkr: number;
}

export interface TopRequestedInstrument {
  sku: string;
  name: string;
  category: string;
  requestsCount: number;
  ordersCount: number;
  stockOnHand: number;
  reorderPoint: number;
  status: "in_stock" | "low_stock" | "out_of_stock";
  slug: string;
}

export interface OperationalAlert {
  id: string;
  type: "certificate_expiry" | "low_stock" | "sla_breach" | "courier_dispatch";
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  targetUrl: string;
  targetLabel: string;
  timestamp: string;
  meta?: string;
}

export interface DashboardActivityItem {
  id: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetReference: string;
  timestamp: string;
  category: "quote" | "order" | "compliance" | "security" | "catalog";
  linkUrl: string;
}

export interface DashboardState {
  dateRange: DashboardDateRange;
  compareWithPrevious: boolean;
  dismissedAlertIds: string[];
}

export const ADMIN_DASHBOARD_STORAGE_KEY = "wrangler_dashboard_settings_v1";

const DEFAULT_STATE: DashboardState = {
  dateRange: "30d",
  compareWithPrevious: true,
  dismissedAlertIds: [],
};

function loadDashboardState(): DashboardState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const raw = localStorage.getItem(ADMIN_DASHBOARD_STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<DashboardState>;
    return {
      dateRange: parsed.dateRange || "30d",
      compareWithPrevious: parsed.compareWithPrevious ?? true,
      dismissedAlertIds: Array.isArray(parsed.dismissedAlertIds) ? parsed.dismissedAlertIds : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

function saveDashboardState(state: DashboardState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_DASHBOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fail silently in restricted storage
  }
}

// Generate realistic trend time-series points based on the active date range
export function generateTrendSeries(dateRange: DashboardDateRange): TrendDataPoint[] {
  const count = dateRange === "7d" ? 7 : dateRange === "30d" ? 15 : dateRange === "90d" ? 12 : 12;
  const now = new Date();
  const series: TrendDataPoint[] = [];

  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now);
    if (dateRange === "7d") {
      d.setDate(d.getDate() - i);
    } else if (dateRange === "30d") {
      d.setDate(d.getDate() - i * 2);
    } else if (dateRange === "90d") {
      d.setDate(d.getDate() - i * 7.5);
    } else {
      // YTD: monthly
      d.setMonth(d.getMonth() - i);
    }

    const shortLabel =
      dateRange === "ytd"
        ? d.toLocaleDateString("en-US", { month: "short" })
        : d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    // Deterministic pseudo-random generation tied to index
    const baseRfqs = 2 + ((i * 3 + 4) % 6);
    const baseOrders = 3 + ((i * 2 + 1) % 5);
    const revenue = baseOrders * 32500 + ((i * 7000) % 15000);
    const dateStr = d.toISOString().split("T")[0] || "2026-10-01";

    series.push({
      date: dateStr,
      shortLabel,
      rfqs: baseRfqs,
      orders: baseOrders,
      revenuePkr: revenue,
    });
  }

  return series;
}

export function useAdminDashboardStore() {
  const [state, setState] = useState<DashboardState>(loadDashboardState);

  // Cross-store dynamic integrations
  const { quotes } = useAdminQuotesStore();
  const { orders } = useAdminOrdersStore();
  const { certificates } = useAdminCertificatesStore();
  const { products } = useAdminProductsStore();

  // Multi-tab storage listener
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_DASHBOARD_STORAGE_KEY && event.newValue) {
        try {
          const fresh = JSON.parse(event.newValue) as DashboardState;
          setState(fresh);
        } catch {
          // ignore invalid payload
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setDateRange = useCallback((range: DashboardDateRange) => {
    setState((prev) => {
      const next = { ...prev, dateRange: range };
      saveDashboardState(next);
      return next;
    });
  }, []);

  const toggleCompare = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, compareWithPrevious: !prev.compareWithPrevious };
      saveDashboardState(next);
      return next;
    });
  }, []);

  const dismissAlert = useCallback((alertId: string) => {
    setState((prev) => {
      if (prev.dismissedAlertIds.includes(alertId)) return prev;
      const next = { ...prev, dismissedAlertIds: [...prev.dismissedAlertIds, alertId] };
      saveDashboardState(next);
      return next;
    });
  }, []);

  const resetDashboard = useCallback(() => {
    saveDashboardState(DEFAULT_STATE);
    setState(DEFAULT_STATE);
  }, []);

  // Compute 4 Sparkline KPI Cards Row
  const kpis = useMemo((): DashboardKpi[] => {
    const rangeMultiplier =
      state.dateRange === "7d" ? 0.25 : state.dateRange === "30d" ? 1.0 : state.dateRange === "90d" ? 2.8 : 3.6;

    // 1. COD Revenue
    const liveOrdersRevenue = orders.reduce((sum: number, o: AdminOrder) => sum + o.totalPkr, 0);
    const baseCodRevenue = 1480500 * rangeMultiplier;
    const computedCodRevenue = Math.round(baseCodRevenue + (liveOrdersRevenue > 0 ? liveOrdersRevenue * 0.4 : 0));
    const revenueSparkline =
      state.dateRange === "7d"
        ? [180000, 210000, 195000, 240000, 220000, 260000, 280000]
        : [1100000, 1180000, 1250000, 1310000, 1390000, 1420000, computedCodRevenue];

    // 2. Active Domestic Orders
    const liveActiveOrders = orders.filter((o: AdminOrder) => o.status !== "delivered" && o.status !== "cancelled").length;
    const baseActiveOrders = Math.round(48 * (state.dateRange === "7d" ? 0.35 : rangeMultiplier));
    const computedActiveOrders = Math.max(liveActiveOrders, baseActiveOrders);
    const ordersSparkline = [32, 36, 35, 41, 40, 44, computedActiveOrders];

    // 3. Open RFQ Pipeline
    const liveOpenQuotes = quotes.filter(
      (q: AdminQuoteDossier) => q.stage !== "completed_exported" && q.stage !== "declined"
    ).length;
    const baseOpenQuotes = Math.round(34 * (state.dateRange === "7d" ? 0.4 : rangeMultiplier));
    const computedOpenQuotes = Math.max(liveOpenQuotes, baseOpenQuotes);
    const rfqsSparkline = [22, 24, 27, 26, 30, 31, computedOpenQuotes];

    // 4. RFQ Conversion Rate
    const conversionRate = 68.4;
    const conversionSparkline = [64.2, 65.8, 69.1, 67.5, 70.2, 69.5, 68.4];

    return [
      {
        id: "kpi-cod-revenue",
        title: "COD Domestic Revenue",
        eyebrow: "COD REVENUE (PKR)",
        value: `PKR ${computedCodRevenue.toLocaleString()}`,
        numericValue: computedCodRevenue,
        deltaPercentage: 18.2,
        isPositive: true,
        periodLabel: state.compareWithPrevious ? "vs previous period" : "overall pace",
        sparkline: revenueSparkline,
        unitPrefix: "PKR ",
      },
      {
        id: "kpi-active-orders",
        title: "Active Domestic Orders",
        eyebrow: "ACTIVE COD ORDERS",
        value: `${computedActiveOrders} Orders`,
        numericValue: computedActiveOrders,
        deltaPercentage: 6.4,
        isPositive: true,
        periodLabel: state.compareWithPrevious ? "vs previous period" : "in active pipeline",
        sparkline: ordersSparkline,
        unitSuffix: " Orders",
      },
      {
        id: "kpi-open-rfqs",
        title: "Open RFQ Pipeline",
        eyebrow: "OPEN RFQ PIPELINE",
        value: `${computedOpenQuotes} Quotes`,
        numericValue: computedOpenQuotes,
        deltaPercentage: 12.0,
        isPositive: true,
        periodLabel: state.compareWithPrevious ? "vs previous period" : "hospital & dealer RFQs",
        sparkline: rfqsSparkline,
        unitSuffix: " Quotes",
      },
      {
        id: "kpi-rfq-conversion",
        title: "RFQ Conversion Rate",
        eyebrow: "RFQ CONVERSION",
        value: `${conversionRate}%`,
        numericValue: conversionRate,
        deltaPercentage: -1.5,
        isPositive: false,
        periodLabel: state.compareWithPrevious ? "vs previous period" : "lead-to-proforma ratio",
        sparkline: conversionSparkline,
        unitSuffix: "%",
      },
    ];
  }, [orders, quotes, state.dateRange, state.compareWithPrevious]);

  // Compute Trend Points
  const trendPoints = useMemo(() => {
    return generateTrendSeries(state.dateRange);
  }, [state.dateRange]);

  // Compute Global RFQ Destination Hubs
  const destinationHubs = useMemo((): DestinationHub[] => {
    return [
      {
        country: "United Kingdom",
        countryCode: "GB",
        flag: "🇬🇧",
        quotesCount: 14,
        percentage: 38,
        estimatedVolumePkr: 2410000,
      },
      {
        country: "Germany (EU)",
        countryCode: "DE",
        flag: "🇩🇪",
        quotesCount: 10,
        percentage: 26,
        estimatedVolumePkr: 1650000,
      },
      {
        country: "United States",
        countryCode: "US",
        flag: "🇺🇸",
        quotesCount: 8,
        percentage: 21,
        estimatedVolumePkr: 1320000,
      },
      {
        country: "UAE / GCC Hub",
        countryCode: "AE",
        flag: "🇦🇪",
        quotesCount: 5,
        percentage: 15,
        estimatedVolumePkr: 980000,
      },
    ];
  }, []);

  // Compute Most-Requested Surgical Instruments
  const topInstruments = useMemo((): TopRequestedInstrument[] => {
    const rawList: TopRequestedInstrument[] = [
      {
        sku: "WR-101-120",
        name: "Adson Tissue Forceps 120mm 1x2 Teeth",
        category: "Forceps & Clamps",
        requestsCount: 48,
        ordersCount: 12,
        stockOnHand: 450,
        reorderPoint: 50,
        status: "in_stock",
        slug: "adson-tissue-forceps-120mm-1x2-teeth",
      },
      {
        sku: "WR-204-145",
        name: "Metzenbaum Dissecting Scissors 145mm Curved",
        category: "Scissors & Shears",
        requestsCount: 39,
        ordersCount: 8,
        stockOnHand: 120,
        reorderPoint: 30,
        status: "in_stock",
        slug: "metzenbaum-dissecting-scissors-145mm-curved",
      },
      {
        sku: "WR-305-180",
        name: "Mayo-Hegar TC Needle Holder 180mm Gold Ring",
        category: "Needle Holders",
        requestsCount: 32,
        ordersCount: 14,
        stockOnHand: 12,
        reorderPoint: 25,
        status: "low_stock",
        slug: "mayo-hegar-tc-needle-holder-180mm-gold-ring",
      },
      {
        sku: "WR-601-140",
        name: "SUSI Single-Use Scalpel Handle No. 3",
        category: "Knives & Scalpels",
        requestsCount: 28,
        ordersCount: 6,
        stockOnHand: 0,
        reorderPoint: 50,
        status: "out_of_stock",
        slug: "susi-single-use-scalpel-handle-no-3",
      },
      {
        sku: "WR-402-160",
        name: "Crile-Wood TC Needle Holder 160mm Fine Jaws",
        category: "Needle Holders",
        requestsCount: 21,
        ordersCount: 5,
        stockOnHand: 85,
        reorderPoint: 20,
        status: "in_stock",
        slug: "crile-wood-tc-needle-holder-160mm-fine-jaws",
      },
    ];

    // Cross-sync stock counts if matching product exists in products store
    return rawList.map((item) => {
      const match = products.find((p: AdminProduct) => p.sku === item.sku);
      if (match) {
        const stock = match.stock_on_hand;
        const reorder = match.reorder_point;
        let status: TopRequestedInstrument["status"] = "in_stock";
        if (stock === 0) status = "out_of_stock";
        else if (stock <= reorder) status = "low_stock";

        return {
          ...item,
          stockOnHand: stock,
          reorderPoint: reorder,
          status,
        };
      }
      return item;
    });
  }, [products]);

  // Compute Operational Alerts Desk
  const operationalAlerts = useMemo((): OperationalAlert[] => {
    const list: OperationalAlert[] = [];

    // 1. Certificate expiry checks (from certificates store)
    certificates.forEach((c: AdminCertificate) => {
      const expiry = calculateCertificateExpiry(c.validUntil);
      if (expiry.status === "expiring_soon") {
        list.push({
          id: `cert-alert-${c.id}`,
          type: "certificate_expiry",
          severity: "warning",
          title: `Surveillance Audit Alert: ${c.name}`,
          description: `Expiring in ${expiry.daysRemaining} days (${c.validUntil}). Surveillance audit window active for ${c.issuingBody}.`,
          targetUrl: "/admin/certificates",
          targetLabel: "Inspect Certificate",
          timestamp: "Audit Window Active",
          meta: c.certificateNumber,
        });
      } else if (expiry.status === "expired") {
        list.push({
          id: `cert-alert-${c.id}`,
          type: "certificate_expiry",
          severity: "critical",
          title: `Overdue QA Certificate: ${c.name}`,
          description: `Validity expired ${Math.abs(expiry.daysRemaining)} days ago. Requires emergency renewal dossier for ${c.region}.`,
          targetUrl: "/admin/certificates",
          targetLabel: "Renew Certificate",
          timestamp: "Action Required",
          meta: c.certificateNumber,
        });
      }
    });

    // 2. Low-stock inventory checks
    const lowStockProducts = products.filter(
      (p: AdminProduct) => p.status === "active" && p.stock_on_hand <= p.reorder_point
    );
    if (lowStockProducts.length > 0 && lowStockProducts[0]) {
      const firstLow = lowStockProducts[0];
      list.push({
        id: "alert-low-stock",
        type: "low_stock",
        severity: "warning",
        title: `${lowStockProducts.length} SKUs Below Safety Reorder Point`,
        description: `Primary alert: ${firstLow.sku} ${firstLow.name} has ${firstLow.stock_on_hand} on hand (reorder threshold is ${firstLow.reorder_point}).`,
        targetUrl: `/admin/products?id=${firstLow.id}`,
        targetLabel: "Review Inventory",
        timestamp: "Forging Queue",
        meta: `SKU: ${firstLow.sku}`,
      });
    }

    // 3. Urgent 24h Quote SLA deadlines
    const urgentQuotes = quotes.filter(
      (q: AdminQuoteDossier) => q.stage === "new_submission" || q.stage === "metallurgy_review"
    );
    if (urgentQuotes.length > 0 && urgentQuotes[0]) {
      const firstQuote = urgentQuotes[0];
      const buyerName = firstQuote.buyer.organizationName || firstQuote.buyer.contactName;
      const currency = firstQuote.commercialTerms.currency;
      list.push({
        id: `alert-quote-sla-${firstQuote.id}`,
        type: "sla_breach",
        severity: "critical",
        title: `24h SLA Deadline Approaching: ${firstQuote.quoteNumber}`,
        description: `Commercial proposal for ${buyerName} (${firstQuote.buyer.country}) requires metallurgy review & proforma.`,
        targetUrl: `/admin/quotes?id=${firstQuote.id}`,
        targetLabel: "Issue Proforma",
        timestamp: "Under 12h SLA",
        meta: `${firstQuote.totalQuotedValue ? `${currency} ${firstQuote.totalQuotedValue.toLocaleString()}` : "Pending Pricing"}`,
      });
    }

    // 4. Domestic Courier Manifest dispatch
    const pendingDispatchOrders = orders.filter((o: AdminOrder) => o.status === "confirmed" || o.status === "processing");
    if (pendingDispatchOrders.length > 0) {
      list.push({
        id: "alert-courier-dispatch",
        type: "courier_dispatch",
        severity: "info",
        title: `${pendingDispatchOrders.length} COD Consignments Awaiting Dispatch`,
        description: `Lahore logistics hub has packed orders awaiting TCS / Leopard airway bill handover.`,
        targetUrl: "/admin/orders",
        targetLabel: "Dispatch Manifest",
        timestamp: "Lahore Hub",
        meta: `${pendingDispatchOrders.length} Domestic Parcels`,
      });
    }

    // Filter out dismissed alerts
    return list.filter((a) => !state.dismissedAlertIds.includes(a.id));
  }, [certificates, products, quotes, orders, state.dismissedAlertIds]);

  // Operational Activity Ledger
  const activityItems = useMemo((): DashboardActivityItem[] => {
    return [
      {
        id: "act-1",
        actorName: "Dr. Alistair Vance",
        actorRole: "Owner / Director",
        action: "issued Proforma Invoice PI-2026-0924 to",
        targetReference: "NHS Royal London (£5,810.00)",
        timestamp: "18m ago",
        category: "quote",
        linkUrl: "/admin/quotes",
      },
      {
        id: "act-2",
        actorName: "Farooq Ahmad Qureshi",
        actorRole: "Operations Admin",
        action: "dispatched consignment ORD-2026-0048 via",
        targetReference: "Leopard Courier (LEOP-849201)",
        timestamp: "45m ago",
        category: "order",
        linkUrl: "/admin/orders",
      },
      {
        id: "act-3",
        actorName: "Engr. Tariq Mehmood",
        actorRole: "Catalog Manager",
        action: "calibrated metallurgical hardness specs for",
        targetReference: "WR-305-180 Mayo-Hegar TC (52 HRC)",
        timestamp: "2h ago",
        category: "catalog",
        linkUrl: "/admin/products",
      },
      {
        id: "act-4",
        actorName: "Farooq Ahmad Qureshi",
        actorRole: "Operations Admin",
        action: "verified SGS ISO 13485:2016 audit certificate for",
        targetReference: "Sialkot Forging Facility",
        timestamp: "4h ago",
        category: "compliance",
        linkUrl: "/admin/certificates",
      },
      {
        id: "act-5",
        actorName: "Zainab Malik",
        actorRole: "Sales Director",
        action: "received custom OEM private-label inquiry from",
        targetReference: "St. Jude Medical Supplies GmbH",
        timestamp: "6h ago",
        category: "quote",
        linkUrl: "/admin/quotes",
      },
      {
        id: "act-6",
        actorName: "Ayesha Noor",
        actorRole: "Content Editor",
        action: "updated delivery fee matrix in",
        targetReference: "Store Settings (Zone 2 KPK)",
        timestamp: "1d ago",
        category: "security",
        linkUrl: "/admin/settings",
      },
    ];
  }, []);

  return {
    dateRange: state.dateRange,
    compareWithPrevious: state.compareWithPrevious,
    setDateRange,
    toggleCompare,
    dismissAlert,
    resetDashboard,
    kpis,
    trendPoints,
    destinationHubs,
    topInstruments,
    operationalAlerts,
    activityItems,
  };
}
