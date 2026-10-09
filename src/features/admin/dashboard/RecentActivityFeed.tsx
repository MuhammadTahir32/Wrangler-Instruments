/**
 * Recent Operational Activity Feed (Audit Trail Stream)
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Activity, ArrowUpRight, FileText, Package, Layers, ShieldCheck, Settings } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { DashboardActivityItem } from "./admin-dashboard-store";

interface RecentActivityFeedProps {
  activities: DashboardActivityItem[];
}

export const RecentActivityFeed: React.FC<RecentActivityFeedProps> = ({ activities }) => {
  const getCategoryIcon = (category: DashboardActivityItem["category"]) => {
    switch (category) {
      case "quote":
        return <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-700)]" />;
      case "order":
        return <Package className="w-3.5 h-3.5 text-[var(--color-tungsten-700)]" />;
      case "catalog":
        return <Layers className="w-3.5 h-3.5 text-indigo-700" />;
      case "compliance":
        return <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />;
      case "security":
      default:
        return <Settings className="w-3.5 h-3.5 text-slate-700" />;
    }
  };

  return (
    <div
      data-testid="recent-activity-feed"
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs flex flex-col justify-between"
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-steel-100)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
                AUDIT TRAIL STREAM
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                LIVE LEDGER
              </span>
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
              Recent Operational Activity
            </h3>
          </div>

          <div className="w-8 h-8 rounded-xs bg-[var(--color-steel-50)] text-[var(--color-steel-700)] flex items-center justify-center border border-[var(--color-steel-200)]">
            <Activity className="w-4 h-4" />
          </div>
        </div>

        {/* Chronological Stream */}
        <div className="mt-4 space-y-3.5">
          {activities.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-3 text-xs group"
            >
              {/* Category Icon Badge */}
              <div className="w-7 h-7 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] flex items-center justify-center shrink-0 mt-0.5">
                {getCategoryIcon(item.category)}
              </div>

              {/* Activity Details */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5 leading-snug">
                  <span className="font-semibold text-[var(--color-ink-950)]">
                    {item.actorName}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--color-steel-500)] px-1 py-0.2 rounded bg-[var(--color-steel-100)]">
                    {item.actorRole}
                  </span>
                  <span className="text-[var(--color-steel-600)]">
                    {item.action}
                  </span>
                  <Link
                    to={item.linkUrl}
                    className="font-medium text-[var(--color-petrol-800)] hover:underline inline-flex items-center gap-0.5"
                  >
                    <span>{item.targetReference}</span>
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </div>

                <div className="text-[10px] font-mono text-[var(--color-steel-400)] mt-0.5">
                  {item.timestamp}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Navigation CTA */}
      <div className="mt-5 pt-3 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs">
        <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
          Cryptographically immutable audit records
        </span>

        <Link
          to="/admin/settings"
          className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] hover:underline"
        >
          <span>View Governance Settings</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
