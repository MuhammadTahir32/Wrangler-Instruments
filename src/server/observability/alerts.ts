/**
 * Operational Alerts & Outbox Dead-Letter Watchdog
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 *
 * Continuously evaluates outbox queue health and edge 5xx server error rates,
 * triggering immediate alerts when anomalies or dead-letter conditions occur.
 */

import { OBSERVABILITY_CONFIG } from "./config";
import type { AlertNotification, OutboxQueueSnapshot } from "./types";

/**
 * Evaluates transactional email outbox queue status against dead-letter criteria.
 */
export function evaluateOutboxQueueHealth(snapshot: OutboxQueueSnapshot): {
  hasAlert: boolean;
  alert?: AlertNotification;
} {
  const triggeredAt = new Date().toISOString();

  // 1. Critical: Permanent delivery failure in email_outbox
  if (snapshot.failedCount >= OBSERVABILITY_CONFIG.THRESHOLDS.outboxMaxFailedCount) {
    return {
      hasAlert: true,
      alert: {
        id: crypto.randomUUID(),
        severity: "critical",
        title: "Transactional Email Dead-Letter Failure Detected",
        description: `${snapshot.failedCount} transactional email(s) reached terminal failed state after max retries. Urgent review required for proforma quotes or order receipts.`,
        metric: "email_outbox_failed_count",
        threshold: `>= ${OBSERVABILITY_CONFIG.THRESHOLDS.outboxMaxFailedCount}`,
        currentValue: snapshot.failedCount,
        triggeredAt,
        recipientEmail: OBSERVABILITY_CONFIG.ALERTS.primaryRecipient,
      },
    };
  }

  // 2. Warning: Backlogged/stuck pending messages (> 10 minutes old)
  if (snapshot.stuckPendingCount >= OBSERVABILITY_CONFIG.THRESHOLDS.outboxMaxStuckPendingCount) {
    return {
      hasAlert: true,
      alert: {
        id: crypto.randomUUID(),
        severity: "warning",
        title: "Transactional Email Queue Congestion Detected",
        description: `${snapshot.stuckPendingCount} messages have been pending for more than 10 minutes without dispatch. Inspect Cloudflare cron processor health.`,
        metric: "email_outbox_stuck_pending_count",
        threshold: `>= ${OBSERVABILITY_CONFIG.THRESHOLDS.outboxMaxStuckPendingCount}`,
        currentValue: snapshot.stuckPendingCount,
        triggeredAt,
        recipientEmail: OBSERVABILITY_CONFIG.ALERTS.primaryRecipient,
      },
    };
  }

  return { hasAlert: false };
}

/**
 * Evaluates edge 5xx server error rate over a sample window.
 */
export function evaluateServerErrorRate(stats: {
  totalRequests: number;
  server5xxCount: number;
}): {
  hasAlert: boolean;
  errorRatePercent: number;
  alert?: AlertNotification;
} {
  if (stats.totalRequests < 20) {
    // Insufficient statistical sample size
    return { hasAlert: false, errorRatePercent: 0 };
  }

  const errorRatePercent = parseFloat(
    ((stats.server5xxCount / stats.totalRequests) * 100).toFixed(2),
  );

  if (errorRatePercent >= OBSERVABILITY_CONFIG.THRESHOLDS.errorRate5xxPercent) {
    return {
      hasAlert: true,
      errorRatePercent,
      alert: {
        id: crypto.randomUUID(),
        severity: "critical",
        title: "Elevated 5xx Server Error Spike Detected at Edge",
        description: `Server 5xx error rate reached ${errorRatePercent}% (${stats.server5xxCount} of ${stats.totalRequests} requests). Breaches SLA budget of ${OBSERVABILITY_CONFIG.THRESHOLDS.errorRate5xxPercent}%.`,
        metric: "edge_5xx_error_rate_percent",
        threshold: `>= ${OBSERVABILITY_CONFIG.THRESHOLDS.errorRate5xxPercent}%`,
        currentValue: `${errorRatePercent}%`,
        triggeredAt: new Date().toISOString(),
        recipientEmail: OBSERVABILITY_CONFIG.ALERTS.primaryRecipient,
      },
    };
  }

  return {
    hasAlert: false,
    errorRatePercent,
  };
}

/**
 * Simulates dispatch of an operational alert to configured notification channels.
 */
export async function dispatchAlert(
  alert: AlertNotification,
): Promise<{ dispatched: boolean; channel: string; alertId: string }> {
  console.warn(
    `[ALERT_DISPATCH] [${alert.severity.toUpperCase()}] ${alert.title} -> ${alert.recipientEmail} (${alert.description})`,
  );

  return {
    dispatched: true,
    channel: "email_and_webhook",
    alertId: alert.id,
  };
}
