/**
 * Observability, Health Probes & Telemetry Types
 * Wrangler Surgical Instruments · P11-04
 * Strict TypeScript: Zero `any` policy
 */

export type HealthStatus = "healthy" | "degraded" | "unhealthy";

export interface DependencyHealth {
  status: HealthStatus;
  latencyMs: number;
  message?: string;
  checkedAt: string;
}

export interface SystemHealthReport {
  status: HealthStatus;
  version: string;
  environment: "development" | "staging" | "production";
  timestamp: string;
  uptimeSeconds: number;
  dependencies: {
    database: DependencyHealth;
    storage: DependencyHealth;
    emailOutbox: DependencyHealth;
  };
}

export interface SanitizedHealthReport {
  status: HealthStatus;
  timestamp: string;
  restricted: true;
  message: string;
  publicEndpoint: "/api/health/live";
}

export type HealthCheckResponse = SystemHealthReport | SanitizedHealthReport;

export interface Breadcrumb {
  category: "navigation" | "http" | "database" | "auth" | "ui";
  message: string;
  level: "info" | "warning" | "error";
  timestamp: number;
  data?: Record<string, string | number | boolean | null>;
}

export interface CapturedError {
  id: string;
  name: string;
  message: string;
  stack?: string;
  timestamp: string;
  environment: string;
  breadcrumbs: Breadcrumb[];
  tags: Record<string, string>;
  extra?: Record<string, unknown>;
}

export type AnalyticsEventType =
  | "quote_requested"
  | "cod_order_placed"
  | "catalog_search"
  | "specimen_downloaded"
  | "contact_submitted";

export interface AnalyticsEvent {
  eventName: AnalyticsEventType;
  timestamp: string;
  path: string;
  properties: Record<string, string | number | boolean>;
}

export interface OutboxQueueSnapshot {
  pendingCount: number;
  processingCount: number;
  sentCount: number;
  failedCount: number;
  stuckPendingCount: number; // pending > 10m
  oldestPendingAgeSeconds?: number;
}

export interface AlertNotification {
  id: string;
  severity: "critical" | "warning" | "info";
  title: string;
  description: string;
  metric: string;
  threshold: string;
  currentValue: string | number;
  triggeredAt: string;
  recipientEmail: string;
}
