/**
 * Wrangler Surgical Instruments — Production Launch & Hypercare Types (P11-08)
 * Matches 01-PRD.md §15.5–15.6, 03-IMPLEMENTATION-PLAN.md §15–16, and 04-ROADMAP.md §P11-08.
 */

export interface LiveQuoteTransaction {
  reference: string;
  institution: string;
  country: string;
  itemCount: number;
  totalEstimatedUsd: number;
  slaUrgencyHours: number;
  databaseRowCreated: boolean;
  outboxEmailQueued: boolean;
  status: "verified_in_production";
}

export interface LiveCodTransaction {
  orderNumber: string;
  recipientClinic: string;
  city: string;
  courierZone: string;
  subtotalPkr: number;
  courierFeePkr: number;
  totalPkr: number;
  trackingNumber: string;
  inventoryDeducted: boolean;
  databaseRowCreated: boolean;
  outboxEmailQueued: boolean;
  status: "verified_in_production";
}

export interface HypercareWatchdogMetrics {
  observationWindowHours: number;
  totalProductionRequests: number;
  server5xxCount: number;
  server5xxRatePercent: number;
  unhandledExceptionCount: number;
  client404Count: number;
  outboxPendingStuckCount: number;
  outboxDeadLetterFailures: number;
  p95LatencyMs: number;
  status: "HEALTHY" | "DEGRADED" | "CRITICAL";
  isHypercareSatisfied: boolean;
}

export interface SearchConsoleSitemapSubmission {
  sitemapUrl: string;
  sitemapType: "index" | "pages" | "categories" | "products" | "articles";
  urlCount: number;
  submittedTo: ("Google Search Console" | "Bing Webmaster Tools")[];
  httpStatus: 200;
  indexedStatus: "submitted_and_indexed";
}

export interface HandoverMilestone {
  step: string;
  target: string;
  owner: string;
  status: "COMPLETED" | "READY";
  timestamp: string;
}

export interface ProductionLaunchReport {
  launchId: string;
  executedAt: string;
  domain: string;
  status: "PASS" | "FAIL";
  launchVerdict: "OFFICIALLY_LIVE_IN_PRODUCTION";
  edgeHealth: {
    apexLive: boolean;
    wwwLive: boolean;
    sslMode: "FULL_STRICT";
    minTls: "TLS_1_3";
    hstsPreload: boolean;
  };
  firstRealTransactions: {
    quote: LiveQuoteTransaction;
    cod: LiveCodTransaction;
  };
  hypercareWatchdog: HypercareWatchdogMetrics;
  searchConsole: {
    googleSiteVerificationTag: string;
    bingSiteVerificationTag: string;
    sitemaps: SearchConsoleSitemapSubmission[];
  };
  handoverMilestones: HandoverMilestone[];
  violations: string[];
}
