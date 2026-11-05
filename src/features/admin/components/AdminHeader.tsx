/**
 * Top Header Utility Bar Component
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.2
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useRef, useEffect } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  ShieldCheck,
  LogOut,
  HelpCircle,
} from "lucide-react";
import { useAdminAuth, type StaffRoleName } from "../auth/admin-auth-store";
import { ADMIN_NAV_SECTIONS } from "../navigation/admin-nav-config";

export interface AdminHeaderProps {
  onOpenCommandPalette: () => void;
  onOpenShortcutSheet: () => void;
  onToggleMobileDrawer: () => void;
  unreadNotificationsCount?: number;
  dbLatencyMs?: number;
  className?: string;
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function AdminHeader({
  onOpenCommandPalette,
  onOpenShortcutSheet,
  onToggleMobileDrawer,
  unreadNotificationsCount = 3,
  dbLatencyMs = 12,
  className = "",
}: AdminHeaderProps): React.JSX.Element {
  const { staffUser, switchRolePersona, signOutStaff } = useAdminAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const isDevOrTest =
    (typeof import.meta !== "undefined" &&
      import.meta.env &&
      (import.meta.env.DEV || import.meta.env.MODE === "development")) ||
    (typeof process !== "undefined" &&
      (process.env.NODE_ENV === "development" ||
        process.env.NODE_ENV === "test" ||
        Boolean(process.env.VITEST)));

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent): void => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setIsUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Compute dynamic breadcrumbs from route path
  const breadcrumbs: BreadcrumbItem[] = [{ label: "Admin", href: "/admin/dashboard" }];

  let matchedItemLabel: string | null = null;
  let matchedSectionTitle: string | null = null;

  for (const section of ADMIN_NAV_SECTIONS) {
    for (const item of section.items) {
      if (currentPath === item.href || (item.href !== "/admin/dashboard" && currentPath.startsWith(item.href))) {
        matchedSectionTitle = section.title;
        matchedItemLabel = item.label;
        break;
      }
    }
    if (matchedItemLabel) break;
  }

  if (matchedSectionTitle && matchedSectionTitle !== "Overview") {
    breadcrumbs.push({ label: matchedSectionTitle });
  }
  if (matchedItemLabel && matchedItemLabel !== "Executive Dashboard") {
    breadcrumbs.push({ label: matchedItemLabel });
  } else if (currentPath === "/admin/dashboard" || currentPath === "/admin") {
    breadcrumbs.push({ label: "Dashboard" });
  }

  return (
    <header
      data-testid="admin-top-header"
      className={`h-16 bg-white border-b border-[var(--border-subtle,#E9EDEE)] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shrink-0 ${className}`}
    >
      {/* 1. Left Cluster: Mobile Hamburger & Dynamic Breadcrumbs */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile Hamburger (< 1024px) */}
        <button
          type="button"
          onClick={onToggleMobileDrawer}
          aria-label="Open mobile navigation drawer"
          className="lg:hidden p-1.5 rounded-xs text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Breadcrumb Trail */}
        <nav
          aria-label="Breadcrumbs"
          className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-steel-500)] truncate"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={crumb.label}>
                {idx > 0 && <span className="text-[var(--color-steel-300)]">/</span>}
                {crumb.href && !isLast ? (
                  <Link
                    to={crumb.href}
                    className="hover:text-[var(--color-petrol-700)] transition-colors truncate"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={`truncate ${
                      isLast ? "font-semibold text-[var(--color-ink-950)]" : ""
                    }`}
                  >
                    {crumb.label}
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* 2. Center / Left Cluster: Global ⌘K Command Palette Trigger */}
      <div className="hidden md:flex items-center mx-4 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          data-testid="admin-command-palette-trigger"
          aria-label="Open global admin command palette (⌘K)"
          className="w-full flex items-center justify-between px-3 py-1.5 rounded-xs border border-[var(--color-steel-200,#D6DDDF)] bg-[var(--color-steel-50,#F5F7F7)] hover:bg-white hover:border-[var(--color-petrol-600)] transition-all text-xs text-[var(--color-steel-500)] cursor-pointer group shadow-2xs"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-[var(--color-steel-400)] group-hover:text-[var(--color-petrol-600)]" />
            <span className="truncate font-sans">
              Quick jump to SKU, orders, quotes...
            </span>
          </div>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-mono bg-white border border-[var(--color-steel-200)] text-[var(--color-steel-600)] shadow-2xs">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* 3. Right Cluster: Health Indicator, Notifications, Shortcuts, User Menu */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* System Health Dot (Desktop) */}
        <div
          data-testid="admin-system-health"
          title={`All Systems Operational · Supabase latency: ${dbLatencyMs}ms`}
          className="hidden xl:flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-[11px] font-mono text-[var(--color-steel-600)]"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Sync {dbLatencyMs}ms</span>
        </div>

        {/* Keyboard Shortcuts Trigger */}
        <button
          type="button"
          onClick={onOpenShortcutSheet}
          data-testid="admin-shortcut-sheet-trigger"
          title="Keyboard Shortcuts (? or ⌘/)"
          aria-label="View keyboard shortcuts"
          className="p-2 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Notifications Bell */}
        <div ref={notifMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsNotificationsOpen((prev) => !prev)}
            data-testid="admin-notifications-trigger"
            aria-label={`View notifications (${unreadNotificationsCount} unread)`}
            className="p-2 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] transition-colors relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[var(--color-tungsten-500)] text-white text-[9px] font-mono font-bold flex items-center justify-center shadow-xs">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {isNotificationsOpen && (
            <div
              data-testid="admin-notifications-dropdown"
              className="absolute right-0 mt-2 w-72 sm:w-80 bg-white rounded-sm border border-[var(--color-steel-200)] shadow-lg z-50 p-3 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between border-b border-[var(--color-steel-100)] pb-2 font-mono">
                <span className="font-bold text-[var(--color-ink-950)]">
                  Operational Alerts
                </span>
                <span className="text-[10px] text-[var(--color-petrol-700)]">
                  Real-time
                </span>
              </div>
              <div className="space-y-2 font-sans">
                <div className="p-2 rounded-xs bg-[var(--color-petrol-50)] border border-[var(--color-petrol-100)] text-[11px]">
                  <span className="font-semibold text-[var(--color-petrol-900)] block">
                    New B2B RFQ Dossier (#RFQ-2026-0849)
                  </span>
                  <span className="text-[var(--color-petrol-700)]">
                    NHS Foundation Trust Hospital · London, UK · 150 Units
                  </span>
                </div>
                <div className="p-2 rounded-xs bg-[var(--color-tungsten-50)] border border-[var(--color-tungsten-100)] text-[11px]">
                  <span className="font-semibold text-[var(--color-tungsten-900)] block">
                    Domestic COD Order Confirmed
                  </span>
                  <span className="text-[var(--color-tungsten-700)]">
                    Order #WS-COD-2026-104 · Lahore Zone 1 · PKR 8,500
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Staff User Menu Dropdown */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            data-testid="admin-user-menu-trigger"
            aria-label="Open staff account menu"
            className="flex items-center gap-2 p-1 sm:px-2 sm:py-1 rounded-xs hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-[var(--color-petrol-700)] text-white text-xs font-mono font-bold flex items-center justify-center border border-[var(--color-petrol-600)] shrink-0">
              {staffUser?.fullName
                ? staffUser.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                : "AV"}
            </div>
            <div className="hidden sm:block text-left">
              <span className="text-xs font-semibold text-[var(--color-ink-950)] block leading-tight">
                {staffUser?.fullName || "Staff"}
              </span>
              <span className="text-[10px] font-mono text-[var(--color-petrol-700)] block leading-tight">
                {staffUser?.role?.toUpperCase() || "STAFF"}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[var(--color-steel-400)] ml-0.5" />
          </button>

          {isUserMenuOpen && (
            <div
              data-testid="admin-user-dropdown"
              className="absolute right-0 mt-2 w-64 bg-white rounded-sm border border-[var(--color-steel-200)] shadow-lg z-50 p-2 space-y-2 text-xs"
            >
              {/* Profile summary */}
              <div className="p-2 border-b border-[var(--color-steel-100)] space-y-1">
                <div className="font-bold text-[var(--color-ink-950)]">
                  {staffUser?.fullName}
                </div>
                <div className="text-[11px] font-mono text-[var(--color-steel-500)] truncate">
                  {staffUser?.email}
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3 h-3 text-emerald-600" />
                    <span>MFA Enforced</span>
                  </span>
                  <span className="text-[10px] font-mono text-[var(--color-steel-400)]">
                    {staffUser?.roleTitle}
                  </span>
                </div>
              </div>

              {/* Dev Simulation: Switch Role Persona (Gated strictly to dev/test environments: VULN-02) */}
              {isDevOrTest && (
                <div className="p-1 space-y-1">
                  <div className="px-2 text-[10px] font-mono uppercase text-[var(--color-steel-500)] font-semibold">
                    Simulate Role Persona (Dev)
                  </div>
                  {(["owner", "sales", "catalog_manager", "viewer"] as StaffRoleName[]).map(
                    (role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => {
                          switchRolePersona(role);
                          setIsUserMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-2 py-1.5 rounded-xs text-[11px] font-mono text-left hover:bg-[var(--color-steel-100)] transition-colors cursor-pointer ${
                          staffUser?.role === role
                            ? "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-semibold"
                            : "text-[var(--color-steel-700)]"
                        }`}
                      >
                        <span className="capitalize">{role.replace("_", " ")}</span>
                        {staffUser?.role === role && <span>●</span>}
                      </button>
                    ),
                  )}
                </div>
              )}

              {/* Sign out */}
              <div className="pt-1 border-t border-[var(--color-steel-100)]">
                <button
                  type="button"
                  onClick={() => {
                    setIsUserMenuOpen(false);
                    void signOutStaff();
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-xs text-[11px] text-red-600 hover:bg-red-50 transition-colors cursor-pointer font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out of Ops Console</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
