/**
 * Executive Operations Dashboard Master Page
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1/§11.3
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";
import {
  Calendar,
  Sparkles,
  Command,
  ArrowRight,
  RotateCcw,
  FileText,
  Package,
  Layers,
  ShieldCheck,
  Key,
  Settings,
} from "lucide-react";
import {
  useAdminDashboardStore,
  type DashboardDateRange,
} from "./admin-dashboard-store";
import { SparklineKpiCard } from "./SparklineKpiCard";
import { TrendChartWidget } from "./TrendChartWidget";
import { DestinationHubsWidget } from "./DestinationHubsWidget";
import { MostRequestedLeaderboard } from "./MostRequestedLeaderboard";
import { OperationalAlertDesk } from "./OperationalAlertDesk";
import { RecentActivityFeed } from "./RecentActivityFeed";
import { useOptionalAdminAuth } from "../auth/admin-auth-store";

const DATE_RANGE_OPTIONS: { label: string; value: DashboardDateRange }[] = [
  { label: "Last 7 Days", value: "7d" },
  { label: "Last 30 Days", value: "30d" },
  { label: "Last 90 Days", value: "90d" },
  { label: "Year to Date", value: "ytd" },
];

export const AdminDashboardPage: React.FC = () => {
  const adminAuth = useOptionalAdminAuth();
  const staffUser = adminAuth?.staffUser;
  const {
    dateRange,
    compareWithPrevious,
    setDateRange,
    toggleCompare,
    dismissAlert,
    resetDashboard,
    kpis,
    trendPoints,
    destinationHubs,
    topInstruments,
    operationalAlerts,
    activityItems,
  } = useAdminDashboardStore();

  const quickJumpModules = [
    {
      title: "Quotes & RFQ Pipeline",
      desc: "Manage international proforma proposals & 24h SLAs",
      href: "/admin/quotes",
      icon: FileText,
      shortcut: "G Q",
    },
    {
      title: "Domestic COD Orders",
      desc: "Review courier airway bills & COD cash collections",
      href: "/admin/orders",
      icon: Package,
      shortcut: "G O",
    },
    {
      title: "Products & Metallurgy",
      desc: "Calibrate instrument catalog, hardness & reorder points",
      href: "/admin/products",
      icon: Layers,
      shortcut: "G P",
    },
    {
      title: "Certificates & QA Matrix",
      desc: "Surveillance audits & ISO 13485 / CE MDR compliance",
      href: "/admin/certificates",
      icon: ShieldCheck,
      shortcut: "G C",
    },
    {
      title: "Staff & Governance",
      desc: "Access control, roles matrix & TOTP MFA status",
      href: "/admin/team",
      icon: Key,
      shortcut: "G T",
    },
    {
      title: "Store Settings",
      desc: "Company credentials, COD threshold rules & email triggers",
      href: "/admin/settings",
      icon: Settings,
      shortcut: "G S",
    },
  ];

  return (
    <div
      data-testid="admin-dashboard-page"
      className="space-y-6 pb-12"
    >
      {/* 1. Master Executive Top Bar & Filter Controls */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg p-6 sm:p-7 shadow-xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--color-petrol-50)] rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Title & Status */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                <Sparkles className="w-3 h-3 text-[var(--color-petrol-600)]" />
                <span>EXECUTIVE COCKPIT ONLINE</span>
              </span>

              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                <span>PKT (UTC+5) SYNC</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--color-ink-950)]">
              Operations Executive Dashboard
            </h1>

            <p className="text-xs sm:text-sm text-[var(--color-steel-600)] max-w-2xl">
              Connected as <span className="font-semibold text-[var(--color-ink-950)]">{staffUser?.fullName || "Director"}</span> ({staffUser?.roleTitle || "Executive"}). Real-time telemetry across Sialkot forging plant & Lahore domestic hub.
            </p>
          </div>

          {/* Right Date Range & Comparison Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            {/* Date Range Dropdown */}
            <div className="flex items-center gap-2 bg-[var(--color-steel-50)] p-1 rounded-sm border border-[var(--color-steel-200)]">
              <div className="pl-2 pr-1 text-[var(--color-steel-500)]">
                <Calendar className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center gap-1">
                {DATE_RANGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDateRange(opt.value)}
                    className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
                      dateRange === opt.value
                        ? "bg-white text-[var(--color-petrol-800)] font-bold shadow-xs border border-[var(--color-steel-200)]"
                        : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-white/60"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Compare Toggle */}
            <button
              type="button"
              onClick={toggleCompare}
              className={`px-3 py-1.5 rounded-sm border text-xs font-mono font-medium transition-colors flex items-center gap-2 ${
                compareWithPrevious
                  ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-300)]"
                  : "bg-white text-[var(--color-steel-600)] border-[var(--color-steel-200)] hover:bg-[var(--color-steel-50)]"
              }`}
              title="Toggle period comparison"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  compareWithPrevious ? "bg-[var(--color-petrol-600)]" : "bg-[var(--color-steel-300)]"
                }`}
              />
              <span>Compare Previous</span>
            </button>

            {/* Reset / Refresh Button */}
            <button
              type="button"
              onClick={resetDashboard}
              className="p-2 rounded-sm border border-[var(--color-steel-200)] text-[var(--color-steel-600)] hover:bg-[var(--color-steel-50)] hover:text-[var(--color-ink-950)] transition-colors"
              title="Reset dashboard filters"
              aria-label="Reset dashboard filters"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Sparkline KPI Cards Row (4 cards in responsive grid with staggered entrance) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {kpis.map((kpi, idx) => (
          <m.div
            key={kpi.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
          >
            <SparklineKpiCard kpi={kpi} />
          </m.div>
        ))}
      </div>

      {/* 3. Operational Throughput & Global Distribution (2-column layout) */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <div className="lg:col-span-2">
          <TrendChartWidget trendPoints={trendPoints} dateRange={dateRange} />
        </div>
        <div className="lg:col-span-1">
          <DestinationHubsWidget hubs={destinationHubs} />
        </div>
      </m.div>

      {/* 4. Demand Ranking, Alert Desk & Activity Stream (3-column layout) */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <div className="lg:col-span-1">
          <MostRequestedLeaderboard instruments={topInstruments} />
        </div>
        <div className="lg:col-span-1">
          <OperationalAlertDesk
            alerts={operationalAlerts}
            onDismissAlert={dismissAlert}
          />
        </div>
        <div className="lg:col-span-1">
          <RecentActivityFeed activities={activityItems} />
        </div>
      </m.div>

      {/* 5. Fast Operational Navigation Grid */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)]">
            Core Operational Modules & Fast Jumps
          </h2>
          <span className="text-xs text-[var(--color-steel-500)] font-mono">
            Keyboard Shortcuts Enabled
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickJumpModules.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                to={item.href}
                className="group p-4 bg-white rounded-lg border border-[#E9EDEE] hover:border-[var(--color-petrol-500)] hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex items-center justify-between"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-sm bg-[var(--color-steel-50)] text-[var(--color-petrol-700)] group-hover:bg-[var(--color-petrol-700)] group-hover:text-white transition-colors flex items-center justify-center border border-[var(--color-steel-200)] shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--color-ink-950)] group-hover:text-[var(--color-petrol-700)] transition-colors truncate">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-[var(--color-steel-500)] truncate">
                      {item.desc}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-2 shrink-0">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-700)] font-semibold">
                    {item.shortcut}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--color-steel-400)] group-hover:text-[var(--color-petrol-700)] group-hover:translate-x-0.5 transition-all" />
                </div>
              </Link>
            );
          })}
        </div>
      </m.div>

      {/* 6. Keyboard Productivity Helper */}
      <div className="p-4 rounded-lg bg-[var(--color-petrol-900)] text-white border border-[var(--color-petrol-800)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-[var(--color-petrol-800)] flex items-center justify-center shrink-0">
            <Command className="w-4 h-4 text-[var(--color-tungsten-400)]" />
          </div>
          <div>
            <div className="text-xs font-semibold">
              Power-User Keyboard Navigation Active
            </div>
            <div className="text-[11px] text-[var(--color-steel-300)] font-mono">
              Press ⌘K to open global search, G + letter to jump to module, or ? for shortcut sheet.
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            ⌘K
          </kbd>
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            G Q
          </kbd>
          <kbd className="px-2 py-1 rounded bg-[var(--color-petrol-800)] border border-[var(--color-petrol-700)] text-[var(--color-tungsten-400)]">
            ?
          </kbd>
        </div>
      </div>
    </div>
  );
};
