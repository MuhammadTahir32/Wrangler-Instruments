/**
 * Privacy-Preserving Commercial Analytics Subsystem
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 *
 * Implements lightweight, cookie-free, privacy-preserving event tracking
 * for key commercial funnel conversions in strict accordance with GDPR, PECR,
 * and hospital confidentiality requirements.
 */

import type { AnalyticsEvent, AnalyticsEventType } from "./types";

let analyticsEventBuffer: AnalyticsEvent[] = [];

/**
 * Validates and records a commercial analytics event into the telemetry stream.
 */
export function trackAnalyticsEvent(
  eventName: AnalyticsEventType,
  path: string,
  properties: Record<string, string | number | boolean> = {},
): AnalyticsEvent {
  const event: AnalyticsEvent = {
    eventName,
    timestamp: new Date().toISOString(),
    path,
    properties,
  };

  analyticsEventBuffer.push(event);

  // Keep buffer bounded
  if (analyticsEventBuffer.length > 100) {
    analyticsEventBuffer.shift();
  }

  return event;
}

/**
 * Commercial conversion: Track B2B quotation dossier submission.
 */
export function trackQuoteRequested(details: {
  quoteId: string;
  linesCount: number;
  destinationCountry: string;
  totalEstimatedUsd?: number;
}): AnalyticsEvent {
  return trackAnalyticsEvent("quote_requested", "/quote", {
    quoteId: details.quoteId,
    linesCount: details.linesCount,
    destinationCountry: details.destinationCountry.toUpperCase(),
    totalEstimatedUsd: details.totalEstimatedUsd ?? 0,
  });
}

/**
 * Commercial conversion: Track Pakistani domestic Cash on Delivery order placement.
 */
export function trackCodOrderPlaced(details: {
  orderId: string;
  deliveryZone: string;
  totalPkr: number;
  itemsCount: number;
}): AnalyticsEvent {
  return trackAnalyticsEvent("cod_order_placed", "/checkout", {
    orderId: details.orderId,
    deliveryZone: details.deliveryZone,
    totalPkr: details.totalPkr,
    itemsCount: details.itemsCount,
  });
}

/**
 * Discovery telemetry: Track catalog searches.
 */
export function trackCatalogSearch(
  query: string,
  categoryFilter?: string,
  resultsCount = 0,
): AnalyticsEvent {
  return trackAnalyticsEvent("catalog_search", "/products", {
    query: query.slice(0, 100), // sanitize length
    category: categoryFilter ?? "all",
    resultsCount,
  });
}

/**
 * Compliance telemetry: Track technical documentation and certificate downloads.
 */
export function trackSpecimenDownloaded(
  documentType: "ifu" | "ce_declaration" | "iso_certificate" | "proforma_quote",
  documentId: string,
): AnalyticsEvent {
  return trackAnalyticsEvent("specimen_downloaded", `/documents/${documentType}`, {
    documentType,
    documentId,
  });
}

/**
 * Retrieves the event buffer.
 */
export function getAnalyticsEvents(): AnalyticsEvent[] {
  return [...analyticsEventBuffer];
}

/**
 * Clears the analytics buffer.
 */
export function clearAnalyticsEvents(): void {
  analyticsEventBuffer = [];
}
