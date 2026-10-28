/**
 * Most-Requested Surgical Instruments Leaderboard
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Award, ArrowUpRight, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";
import type { TopRequestedInstrument } from "./admin-dashboard-store";

interface MostRequestedLeaderboardProps {
  instruments: TopRequestedInstrument[];
}

export const MostRequestedLeaderboard: React.FC<MostRequestedLeaderboardProps> = ({
  instruments,
}) => {
  return (
    <div
      data-testid="most-requested-leaderboard"
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs hover:border-[var(--color-petrol-400)] hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
    >
      {/* Header */}
      <div>
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--color-steel-100)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
                CATALOG DEMAND RANKING
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                TOP 5 SKUS
              </span>
            </div>
            <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
              Most-Requested Surgical Instruments
            </h3>
          </div>

          <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center border border-[var(--color-petrol-200)]">
            <Award className="w-4 h-4" />
          </div>
        </div>

        {/* List items */}
        <div className="mt-3 divide-y divide-[var(--color-steel-100)]">
          {instruments.map((inst, index) => {
            const rank = index + 1;

            return (
              <div
                key={inst.sku}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--color-steel-50)] px-2 -mx-2 rounded transition-colors"
              >
                {/* Left: Rank & Instrument Identity */}
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5 ${
                      rank === 1
                        ? "bg-[var(--color-tungsten-100)] text-[var(--color-tungsten-800)] border border-[var(--color-tungsten-300)]"
                        : rank === 2
                        ? "bg-[var(--color-steel-100)] text-[var(--color-steel-800)]"
                        : "bg-[var(--color-steel-50)] text-[var(--color-steel-600)]"
                    }`}
                  >
                    {rank}
                  </span>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[var(--color-petrol-800)] bg-[var(--color-petrol-50)] px-1.5 py-0.5 rounded border border-[var(--color-petrol-200)]">
                        {inst.sku}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                        {inst.category}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-[var(--color-ink-950)] truncate mt-1">
                      {inst.name}
                    </h4>
                  </div>
                </div>

                {/* Right: Metrics & Stock Status */}
                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 text-xs">
                  {/* Requests & Conversion count */}
                  <div className="text-right font-mono">
                    <div className="text-xs font-bold text-[var(--color-ink-950)] tabular-nums">
                      {inst.requestsCount} Inquiries
                    </div>
                    <div className="text-[10px] text-[var(--color-steel-500)] tabular-nums">
                      {inst.ordersCount} Converted Orders
                    </div>
                  </div>

                  {/* Stock pill */}
                  <div className="shrink-0 min-w-[90px] text-right">
                    {inst.status === "in_stock" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{inst.stockOnHand} In Stock</span>
                      </span>
                    ) : inst.status === "low_stock" ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Low ({inst.stockOnHand})</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        <XCircle className="w-3 h-3" />
                        <span>Out of Stock</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Navigation CTA */}
      <div className="mt-4 pt-3 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs">
        <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
          140 Sialkot Catalog SKUs Active
        </span>

        <Link
          to="/admin/products"
          className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] hover:underline"
        >
          <span>Manage Full Catalog</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
};
