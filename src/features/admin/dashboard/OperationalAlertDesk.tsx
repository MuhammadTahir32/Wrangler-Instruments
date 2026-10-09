/**
 * Operational Alert Desk (Urgent Triage & Compliance Warning Center)
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import {
  AlertTriangle,
  ShieldAlert,
  Clock,
  Package,
  ArrowRight,
  X,
  CheckCircle,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { OperationalAlert } from "./admin-dashboard-store";

interface OperationalAlertDeskProps {
  alerts: OperationalAlert[];
  onDismissAlert: (id: string) => void;
}

export const OperationalAlertDesk: React.FC<OperationalAlertDeskProps> = ({
  alerts,
  onDismissAlert,
}) => {
  const getSeverityPill = (severity: OperationalAlert["severity"]) => {
    switch (severity) {
      case "critical":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-pulse" />
            CRITICAL
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600" />
            WARNING
          </span>
        );
      case "info":
      default:
        return (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-50 text-sky-700 border border-sky-200 uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-600" />
            DISPATCH
          </span>
        );
    }
  };

  const getAlertIcon = (type: OperationalAlert["type"]) => {
    switch (type) {
      case "certificate_expiry":
        return <ShieldAlert className="w-4 h-4 text-amber-600" />;
      case "sla_breach":
        return <Clock className="w-4 h-4 text-rose-600" />;
      case "low_stock":
        return <AlertTriangle className="w-4 h-4 text-amber-600" />;
      case "courier_dispatch":
      default:
        return <Package className="w-4 h-4 text-sky-600" />;
    }
  };

  return (
    <div
      data-testid="operational-alert-desk"
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs flex flex-col justify-between"
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-steel-100)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
                OPERATIONAL ALERT DESK
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-semibold ${
                  alerts.length > 0
                    ? "bg-rose-50 text-rose-800 border border-rose-200"
                    : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                }`}
              >
                {alerts.length} ACTIVE {alerts.length === 1 ? "ALERT" : "ALERTS"}
              </span>
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
              Live Plant & Regulatory Triage
            </h3>
          </div>

          <div
            className={`w-8 h-8 rounded-xs flex items-center justify-center border ${
              alerts.length > 0
                ? "bg-amber-50 text-amber-700 border-amber-200"
                : "bg-emerald-50 text-emerald-700 border-emerald-200"
            }`}
          >
            {alerts.length > 0 ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <CheckCircle className="w-4 h-4" />
            )}
          </div>
        </div>

        {/* Alerts List */}
        <div className="mt-3 space-y-2.5">
          {alerts.length === 0 ? (
            <div className="py-8 text-center bg-[var(--color-steel-50)] rounded border border-dashed border-[var(--color-steel-200)]">
              <CheckCircle className="w-8 h-8 mx-auto text-emerald-600 mb-2" />
              <div className="text-xs font-semibold text-[var(--color-ink-950)]">
                All Operations in Full Compliance
              </div>
              <p className="text-[11px] text-[var(--color-steel-500)] max-w-xs mx-auto mt-0.5">
                Zero overdue QA audits, zero inventory shortages below reorder points, and all RFQs within 24h SLA.
              </p>
            </div>
          ) : (
            alerts.map((alert) => (
              <div
                key={alert.id}
                data-testid={`alert-item-${alert.id}`}
                className={`p-3 rounded border transition-all ${
                  alert.severity === "critical"
                    ? "bg-rose-50/40 border-rose-200 hover:border-rose-300"
                    : alert.severity === "warning"
                    ? "bg-amber-50/40 border-amber-200 hover:border-amber-300"
                    : "bg-sky-50/40 border-sky-200 hover:border-sky-300"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1 rounded-xs bg-white border border-[var(--color-steel-200)] shrink-0">
                      {getAlertIcon(alert.type)}
                    </div>
                    {getSeverityPill(alert.severity)}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                      {alert.timestamp}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDismissAlert(alert.id)}
                      className="p-1 rounded text-[var(--color-steel-400)] hover:text-[var(--color-steel-700)] hover:bg-black/5"
                      title="Dismiss alert"
                      aria-label="Dismiss alert"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-2">
                  <h4 className="text-xs font-bold text-[var(--color-ink-950)]">
                    {alert.title}
                  </h4>
                  <p className="text-[11px] text-[var(--color-steel-600)] mt-0.5 leading-relaxed">
                    {alert.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[var(--color-steel-200)]/60 flex items-center justify-between">
                  {alert.meta && (
                    <span className="text-[10px] font-mono text-[var(--color-steel-500)]">
                      Ref: {alert.meta}
                    </span>
                  )}
                  <Link
                    to={alert.targetUrl}
                    className="ml-auto inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] hover:underline"
                  >
                    <span>{alert.targetLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer System Status */}
      <div className="mt-4 pt-3 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs">
        <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
          Audit Interval: Real-time trigger
        </span>

        <span className="text-[11px] font-mono text-[var(--color-petrol-700)] font-semibold">
          SGS ISO 13485:2016 Compliant
        </span>
      </div>
    </div>
  );
};
