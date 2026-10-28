/**
 * Sparkline KPI Card Component
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3.1
 * Strict TypeScript: Zero `any` policy
 */

import React, { useId } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { m } from "motion/react";
import type { DashboardKpi } from "./admin-dashboard-store";

interface SparklineKpiCardProps {
  kpi: DashboardKpi;
}

export const SparklineKpiCard: React.FC<SparklineKpiCardProps> = ({ kpi }) => {
  const gradientId = useId();
  const { eyebrow, value, deltaPercentage, isPositive, periodLabel, sparkline } = kpi;

  // Compute SVG sparkline coordinates
  const width = 96;
  const height = 32;
  const paddingY = 4;

  const minVal = Math.min(...sparkline);
  const maxVal = Math.max(...sparkline);
  const range = maxVal - minVal || 1;

  const points = sparkline.map((val, index) => {
    const x = (index / (sparkline.length - 1)) * width;
    const y = height - paddingY - ((val - minVal) / range) * (height - paddingY * 2);
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  // Construct smooth bezier SVG path
  let pathD = "";
  const firstPoint = points[0];
  if (firstPoint) {
    pathD = `M ${firstPoint.x} ${firstPoint.y}`;
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1];
      const curr = points[i];
      if (prev && curr) {
        const midX = (prev.x + curr.x) / 2;
        pathD += ` C ${midX} ${prev.y}, ${midX} ${curr.y}, ${curr.x} ${curr.y}`;
      }
    }
  }

  // Construct closed area path for gradient fill
  const areaD = `${pathD} L ${width} ${height} L 0 ${height} Z`;
  const lastPoint = points.length > 0 ? points[points.length - 1] : undefined;

  return (
    <div
      data-testid={`kpi-card-${kpi.id}`}
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs hover:border-[var(--color-petrol-500)] hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between group"
    >
      {/* Top Header: Eyebrow & Sparkline */}
      <div className="flex items-start justify-between gap-2">
        <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
          {eyebrow}
        </span>

        {/* Mini SVG Sparkline */}
        <div className="h-8 w-24 shrink-0" aria-hidden="true">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-full overflow-visible"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-petrol-500)" stopOpacity="0.25" />
                <stop offset="100%" stopColor="var(--color-petrol-500)" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            <m.path
              d={areaD}
              fill={`url(#${gradientId})`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            />
            <m.path
              d={pathD}
              fill="none"
              stroke="var(--color-petrol-600)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            />
            {/* Last active data dot with pulsing radar beacon */}
            {lastPoint && (
              <g>
                <circle
                  cx={lastPoint.x}
                  cy={lastPoint.y}
                  r="5"
                  className="fill-[var(--color-petrol-400)] opacity-40 animate-ping"
                />
                <m.circle
                  cx={lastPoint.x}
                  cy={lastPoint.y}
                  r="3"
                  className="fill-[var(--color-petrol-700)] stroke-white stroke-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.55, duration: 0.2 }}
                />
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="mt-3">
        <div
          data-testid={`kpi-value-${kpi.id}`}
          className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--color-ink-950)] font-sans tabular-nums"
        >
          {value}
        </div>
      </div>

      {/* Bottom Sub-row: Delta Pill & Period Label */}
      <div className="mt-4 pt-3 border-t border-[var(--color-steel-100)] flex items-center justify-between gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-mono font-semibold ${
            isPositive
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {isPositive ? (
            <TrendingUp className="w-3 h-3 shrink-0" />
          ) : (
            <TrendingDown className="w-3 h-3 shrink-0" />
          )}
          <span>
            {isPositive ? "+" : ""}
            {deltaPercentage}%
          </span>
        </span>

        <span className="text-[11px] text-[var(--color-steel-500)] truncate">
          {periodLabel}
        </span>
      </div>
    </div>
  );
};
