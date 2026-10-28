/**
 * Global RFQ Destination Hubs Distribution Widget
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Globe2, ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";
import type { DestinationHub } from "./admin-dashboard-store";

interface DestinationHubsWidgetProps {
  hubs: DestinationHub[];
}

export const DestinationHubsWidget: React.FC<DestinationHubsWidgetProps> = ({ hubs }) => {
  const totalQuotes = hubs.reduce((sum, h) => sum + h.quotesCount, 0);

  return (
    <div
      data-testid="destination-hubs-widget"
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs hover:border-[var(--color-petrol-400)] hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-steel-100)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
                GLOBAL DESTINATION HUBS
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                EXPORT PIPELINE
              </span>
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
              Wholesale Inquiry Geography
            </h3>
          </div>

          <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center border border-[var(--color-petrol-200)]">
            <Globe2 className="w-4 h-4" />
          </div>
        </div>

        {/* Hubs Progress List */}
        <div className="mt-4 space-y-4">
          {hubs.map((hub) => (
            <div key={hub.countryCode} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 font-medium text-[var(--color-ink-950)]">
                  <span className="text-base" role="img" aria-label={hub.country}>
                    {hub.flag}
                  </span>
                  <span>{hub.country}</span>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="text-[var(--color-steel-600)]">
                    {hub.quotesCount} Quotes
                  </span>
                  <span className="px-1.5 py-0.2 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-800)] font-bold tabular-nums">
                    {hub.percentage}%
                  </span>
                </div>
              </div>

              {/* Calibrated Gauge Bar */}
              <div className="w-full h-2 rounded-full bg-[var(--color-steel-100)] overflow-hidden">
                <m.div
                  initial={{ width: 0 }}
                  animate={{ width: `${hub.percentage}%` }}
                  transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full bg-gradient-to-r from-[var(--color-petrol-700)] to-[var(--color-petrol-500)]"
                />
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono text-[var(--color-steel-500)]">
                <span>Corridor: {hub.countryCode}-EXP</span>
                <span>Est. PKR {hub.estimatedVolumePkr.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Navigation CTA */}
      <div className="mt-5 pt-3 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs">
        <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
          Total {totalQuotes} Active Export Inquiries
        </span>

        <Link
          to="/admin/quotes"
          className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] hover:underline"
        >
          <span>View Quotes Pipeline</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
