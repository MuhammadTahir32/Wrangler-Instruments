/**
 * Wrangler Surgical Instruments — Staging Dress Rehearsal Types (P11-06)
 * Matches 01-PRD.md §15.3–15.5, 03-IMPLEMENTATION-PLAN.md §15–16, and 04-ROADMAP.md §P11-06.
 */

export interface RehearsalStageResult {
  stage: string;
  name: string;
  status: "PASS" | "FAIL" | "WARNING";
  durationMs: number;
  details: string;
  metrics: Record<string, unknown>;
}

export interface CatalogIngestionMetrics {
  categoriesVerified: number;
  instrumentsVerified: number;
  variantsVerified: number;
  specimenImagesVerified: number;
  complianceCertificatesVerified: number;
  deliveryZonesVerified: number;
  missingAttributesCount: number;
}

export interface QuoteSimulationResult {
  rfqReference: string;
  buyerInstitution: string;
  destinationCountry: string;
  itemCount: number;
  hasCustomOemLine: boolean;
  slaTargetHours: number;
  outboxNotificationQueued: boolean;
  status: "submitted" | "under_review";
}

export interface CodSimulationResult {
  orderNumber: string;
  recipientClinic: string;
  city: string;
  deliveryZone: string;
  courierFeePkr: number;
  subtotalPkr: number;
  totalPkr: number;
  paymentMode: "cod";
  status: "pending" | "confirmed";
  trackingCode: string;
}

export interface AdminSimulationResult {
  authenticatedRole: string;
  quoteConvertedToProforma: boolean;
  proformaReference: string;
  orderProgressedToDispatched: boolean;
  packingSlipGenerated: boolean;
  lastOwnerDefenseVerified: boolean;
}

export interface LoadBenchmarkMetrics {
  simulatedConcurrentSessions: number;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  errorRatePercent: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  maxLatencyMs: number;
  requestsPerSecond: number;
  edgeCacheHitRatioPercent: number;
  withinSla: boolean;
}

export interface HardeningGateItem {
  id: string;
  title: string;
  section: string;
  isSatisfied: boolean;
  evidence: string;
}

export interface StagingDressRehearsalReport {
  rehearsalId: string;
  executedAt: string;
  environment: "staging" | "pre-production";
  status: "PASS" | "FAIL";
  totalDurationMs: number;
  stageResults: RehearsalStageResult[];
  catalogMetrics: CatalogIngestionMetrics;
  quoteResult: QuoteSimulationResult;
  codResult: CodSimulationResult;
  adminResult: AdminSimulationResult;
  loadBenchmark: LoadBenchmarkMetrics;
  hardeningChecklist: HardeningGateItem[];
  goNoGoVerdict: "GO" | "NO-GO";
  violations: string[];
}
