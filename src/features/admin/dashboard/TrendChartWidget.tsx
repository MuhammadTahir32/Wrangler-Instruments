/**
 * Dual Trend Visualization Widget (RFQ Inquiries & Domestic COD Volume)
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo, useId } from "react";
import { Info } from "lucide-react";
import { m, AnimatePresence } from "motion/react";
import type { TrendDataPoint, DashboardDateRange } from "./admin-dashboard-store";

interface TrendChartWidgetProps {
  trendPoints: TrendDataPoint[];
  dateRange: DashboardDateRange;
}

export const TrendChartWidget: React.FC<TrendChartWidgetProps> = ({
  trendPoints,
  dateRange,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const goldGradientId = useId();

  // Summary totals for current period
  const totalRfqs = useMemo(
    () => trendPoints.reduce((acc, p) => acc + p.rfqs, 0),
    [trendPoints]
  );
  const totalOrders = useMemo(
    () => trendPoints.reduce((acc, p) => acc + p.orders, 0),
    [trendPoints]
  );
  const totalRevenue = useMemo(
    () => trendPoints.reduce((acc, p) => acc + p.revenuePkr, 0),
    [trendPoints]
  );

  // SVG Chart Dimensions
  const svgWidth = 640;
  const svgHeight = 220;
  const paddingLeft = 36;
  const paddingRight = 16;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = svgWidth - paddingLeft - paddingRight;
  const chartHeight = svgHeight - paddingTop - paddingBottom;

  // Max scale calculation
  const maxRfqs = Math.max(...trendPoints.map((p) => p.rfqs), 6);
  const maxOrders = Math.max(...trendPoints.map((p) => p.orders), 6);
  const maxScale = Math.ceil(Math.max(maxRfqs, maxOrders) / 2) * 2;

  // Bar width and spacing
  const n = trendPoints.length;
  const slotWidth = chartWidth / n;
  const barWidth = Math.max(8, Math.min(22, slotWidth * 0.45));

  // Compute Bar and Line positions
  const chartPoints = useMemo(() => {
    return trendPoints.map((item, index) => {
      const centerX = paddingLeft + index * slotWidth + slotWidth / 2;
      const rfqHeight = (item.rfqs / maxScale) * chartHeight;
      const rfqY = paddingTop + chartHeight - rfqHeight;

      const orderY = paddingTop + chartHeight - (item.orders / maxScale) * chartHeight;

      return {
        ...item,
        centerX,
        rfqY,
        rfqHeight,
        orderY,
      };
    });
  }, [trendPoints, maxScale, slotWidth, chartHeight]);

  // Construct smooth Gold Line spline
  const linePathD = useMemo(() => {
    if (chartPoints.length === 0) return "";
    const first = chartPoints[0];
    if (!first) return "";

    let d = `M ${first.centerX} ${first.orderY}`;
    for (let i = 1; i < chartPoints.length; i++) {
      const prev = chartPoints[i - 1];
      const curr = chartPoints[i];
      if (prev && curr) {
        const midX = (prev.centerX + curr.centerX) / 2;
        d += ` C ${midX} ${prev.orderY}, ${midX} ${curr.orderY}, ${curr.centerX} ${curr.orderY}`;
      }
    }
    return d;
  }, [chartPoints]);

  // Area path for subtle gold under-fill
  const areaPathD = useMemo(() => {
    if (chartPoints.length === 0) return "";
    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    if (!first || !last) return "";
    const bottomY = paddingTop + chartHeight;
    return `${linePathD} L ${last.centerX} ${bottomY} L ${first.centerX} ${bottomY} Z`;
  }, [linePathD, chartPoints, chartHeight]);

  // Y-axis grid ticks
  const gridTicks = [0, maxScale / 2, maxScale];

  const activePoint = hoveredIndex !== null ? chartPoints[hoveredIndex] : null;

  return (
    <div
      data-testid="trend-chart-widget"
      className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs hover:border-[var(--color-petrol-400)] hover:shadow-md transition-all duration-200 flex flex-col justify-between group"
    >
      {/* Header & Legend */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--color-steel-100)]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
              INQUIRY & ORDER TREND
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              {dateRange.toUpperCase()} WINDOW
            </span>
          </div>
          <h3 className="text-base font-bold text-[var(--color-ink-950)] mt-0.5">
            Operational Throughput Matrix
          </h3>
        </div>

        {/* Legend pills */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-xs bg-[var(--color-petrol-600)] inline-block" />
            <span className="text-[var(--color-steel-700)]">
              RFQ Inquiries: <strong className="text-[var(--color-ink-950)]">{totalRfqs}</strong>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="w-3 h-1 rounded-full bg-[var(--color-tungsten-500)] inline-block" />
            <span className="text-[var(--color-steel-700)]">
              COD Orders: <strong className="text-[var(--color-ink-950)]">{totalOrders}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* SVG Interactive Chart Area */}
      <div className="relative mt-4 w-full aspect-[640/220] select-none">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-full overflow-visible"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id={goldGradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-tungsten-500)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="var(--color-tungsten-500)" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines and Y-axis labels */}
          {gridTicks.map((tickVal) => {
            const y = paddingTop + chartHeight - (tickVal / maxScale) * chartHeight;
            return (
              <g key={`tick-${tickVal}`}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={svgWidth - paddingRight}
                  y2={y}
                  stroke="#E9EDEE"
                  strokeDasharray="3 3"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-[var(--color-steel-400)] text-[10px] font-mono"
                >
                  {tickVal}
                </text>
              </g>
            );
          })}

          {/* Petrol Bars (RFQ Inquiries) with Staggered Entrance */}
          {chartPoints.map((item, idx) => {
            const isHovered = hoveredIndex === idx;
            return (
              <g key={`bar-${item.date}`}>
                <m.rect
                  x={item.centerX - barWidth / 2}
                  y={item.rfqY}
                  width={barWidth}
                  height={item.rfqHeight}
                  rx="2"
                  initial={{ scaleY: 0, originY: 1 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.45, delay: idx * 0.02, ease: [0.16, 1, 0.3, 1] }}
                  className={`transition-all duration-200 ${
                    isHovered
                      ? "fill-[var(--color-petrol-700)] filter drop-shadow(0 2px 5px rgba(10, 80, 95, 0.3))"
                      : "fill-[var(--color-petrol-500)] opacity-85 hover:opacity-100"
                  }`}
                />

                {/* Hover trigger invisible hit zone */}
                <rect
                  x={item.centerX - slotWidth / 2}
                  y={paddingTop}
                  width={slotWidth}
                  height={chartHeight + paddingBottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                />
              </g>
            );
          })}

          {/* Gold Area & Line (COD Orders) with Smooth Path Animation */}
          <m.path
            key={`area-${dateRange}`}
            d={areaPathD}
            fill={`url(#${goldGradientId})`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          />
          <m.path
            key={`line-${dateRange}`}
            d={linePathD}
            fill="none"
            stroke="var(--color-tungsten-500)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Data points on gold line with radar beacon on hover */}
          {chartPoints.map((item, idx) => {
            const isHovered = hoveredIndex === idx;
            return (
              <g key={`dot-${item.date}`}>
                {isHovered && (
                  <circle
                    cx={item.centerX}
                    cy={item.orderY}
                    r="8"
                    className="fill-amber-400 opacity-40 animate-ping"
                  />
                )}
                <m.circle
                  cx={item.centerX}
                  cy={item.orderY}
                  r={isHovered ? 5.5 : 3.5}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.25 + idx * 0.02, duration: 0.2 }}
                  className={`transition-all duration-150 ${
                    isHovered
                      ? "fill-[var(--color-tungsten-600)] stroke-white stroke-2 shadow-sm"
                      : "fill-[var(--color-tungsten-500)] stroke-white stroke-1"
                  }`}
                />
              </g>
            );
          })}

          {/* X-axis date labels */}
          {chartPoints.map((item, idx) => {
            // Show every label if <= 8 items, otherwise alternate
            if (chartPoints.length > 10 && idx % 2 !== 0 && idx !== chartPoints.length - 1) {
              return null;
            }
            return (
              <text
                key={`label-${item.date}`}
                x={item.centerX}
                y={svgHeight - 8}
                textAnchor="middle"
                className="fill-[var(--color-steel-500)] text-[10px] font-mono"
              >
                {item.shortLabel}
              </text>
            );
          })}

          {/* Active Crosshair Guide when hovering */}
          {activePoint && (
            <m.line
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              x1={activePoint.centerX}
              y1={paddingTop}
              x2={activePoint.centerX}
              y2={paddingTop + chartHeight}
              stroke="var(--color-petrol-700)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}
        </svg>

        {/* Floating Tooltip Card with Glassmorphic Entrance */}
        <AnimatePresence>
          {activePoint && (
            <m.div
              key="trend-tooltip"
              data-testid="trend-tooltip"
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute z-20 top-2 transform -translate-x-1/2 pointer-events-none bg-[var(--color-ink-950)]/95 backdrop-blur-md text-white p-2.5 rounded-md shadow-2xl text-xs font-mono border border-[var(--color-petrol-600)] min-w-[175px] transition-all duration-150"
              style={{
                left: `${(activePoint.centerX / svgWidth) * 100}%`,
              }}
            >
              <div className="font-semibold text-[var(--color-tungsten-300)] border-b border-[var(--color-steel-800)] pb-1 mb-1.5 flex items-center justify-between">
                <span>{activePoint.date}</span>
                <span className="text-[10px] text-[var(--color-steel-400)]">({activePoint.shortLabel})</span>
              </div>
              <div className="space-y-1 text-[11px]">
                <div className="flex items-center justify-between gap-3 text-[var(--color-steel-200)]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-petrol-400)] inline-block shadow-xs" />
                    <span>RFQ Inquiries:</span>
                  </span>
                  <span className="font-bold text-white tabular-nums">{activePoint.rfqs}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[var(--color-steel-200)]">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[var(--color-tungsten-400)] inline-block shadow-xs" />
                    <span>COD Domestic:</span>
                  </span>
                  <span className="font-bold text-white tabular-nums">{activePoint.orders}</span>
                </div>
                <div className="flex items-center justify-between gap-3 text-[var(--color-steel-300)] pt-1 border-t border-[var(--color-steel-800)]">
                  <span>COD Value:</span>
                  <span className="text-[var(--color-petrol-300)] font-bold tabular-nums">
                    PKR {activePoint.revenuePkr.toLocaleString()}
                  </span>
                </div>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>

      {/* Summary Footer bar */}
      <div className="mt-4 pt-3 border-t border-[var(--color-steel-100)] flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--color-steel-600)]">
        <div className="flex items-center gap-1.5 font-mono">
          <Info className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span>Aggregated period volume: PKR {totalRevenue.toLocaleString()} COD domestic collections</span>
        </div>

        <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
          Realtime Sialkot plant sync
        </span>
      </div>
    </div>
  );
};
