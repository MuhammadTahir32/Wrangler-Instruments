/**
 * Ink-950 Navigation Sidebar Component
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.1
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  ExternalLink,
} from "lucide-react";
import { useAdminAuth } from "../auth/admin-auth-store";
import {
  ADMIN_NAV_SECTIONS,
  filterAdminNavSections,
  type AdminBadgeCounts,
  DEFAULT_ADMIN_BADGES,
} from "../navigation/admin-nav-config";

export interface InkSidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  badgeCounts?: Partial<AdminBadgeCounts>;
  onCloseMobileDrawer?: () => void;
  className?: string;
}

export function InkSidebar({
  isCollapsed,
  onToggleCollapse,
  badgeCounts = {},
  onCloseMobileDrawer,
  className = "",
}: InkSidebarProps): React.JSX.Element {
  const { staffUser, signOutStaff } = useAdminAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const mergedBadges: AdminBadgeCounts = {
    ...DEFAULT_ADMIN_BADGES,
    ...badgeCounts,
  };

  const visibleSections = filterAdminNavSections(ADMIN_NAV_SECTIONS, staffUser);

  const getBadgeValue = (key?: keyof AdminBadgeCounts): number | null => {
    if (!key) return null;
    const val = mergedBadges[key];
    return typeof val === "number" && val > 0 ? val : null;
  };

  const isItemActive = (href: string, exact = false): boolean => {
    if (exact || href === "/admin/dashboard" || href === "/admin") {
      return currentPath === href || currentPath === "/admin";
    }
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  return (
    <aside
      data-testid="admin-ink-sidebar"
      aria-label="Admin Navigation Sidebar"
      className={`bg-[var(--surface-inverse,#0A1214)] text-[var(--color-steel-300,#B7C2C5)] flex flex-col justify-between border-r border-[#1A262A] select-none transition-all duration-200 z-30 shrink-0 ${
        isCollapsed ? "w-[68px]" : "w-[260px]"
      } ${className}`}
    >
      {/* 1. Header Block */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-[#1A262A] shrink-0">
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/dashboard"
              onClick={onCloseMobileDrawer}
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-700)] text-white font-mono font-bold text-sm flex items-center justify-center border border-[var(--color-petrol-600)] shadow-xs">
                WS
              </div>
              <div>
                <span className="font-bold text-sm text-white tracking-tight leading-none block">
                  WRANGLER
                </span>
                <span className="text-[10px] font-mono text-[var(--color-steel-400)] leading-none block mt-0.5">
                  SURGICAL OPS
                </span>
              </div>
            </Link>
            <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-[var(--color-tungsten-900,#241808)] text-[var(--color-tungsten-400,#E5C269)] border border-[var(--color-tungsten-700,#8A6B1A)] ml-1">
              PROD
            </span>
          </div>
        ) : (
          <Link
            to="/admin/dashboard"
            onClick={onCloseMobileDrawer}
            title="Wrangler Surgical Ops"
            className="w-full flex items-center justify-center"
          >
            <div className="w-9 h-9 rounded-xs bg-[var(--color-petrol-700)] text-white font-mono font-bold text-sm flex items-center justify-center border border-[var(--color-petrol-600)] shadow-xs">
              WS
            </div>
          </Link>
        )}
      </div>

      {/* 2. Scrollable Navigation List */}
      <nav
        aria-label="Main Admin Navigation"
        className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-5 scrollbar-thin"
      >
        {visibleSections.map((section) => (
          <div key={section.id} className="space-y-1">
            {!isCollapsed && (
              <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[var(--color-steel-500,#839396)] font-semibold">
                {section.title}
              </div>
            )}

            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.href, item.exact);
                const badge = getBadgeValue(item.badgeKey);

                return (
                  <Link
                    key={item.id}
                    to={item.href}
                    onClick={onCloseMobileDrawer}
                    title={isCollapsed ? `${item.label} (${item.shortcut || ""})` : undefined}
                    data-testid={`admin-nav-item-${item.id}`}
                    className={`flex items-center gap-3 px-3 py-2 rounded-xs text-xs font-medium transition-all group cursor-pointer relative ${
                      active
                        ? "bg-[var(--color-petrol-800,#063943)] text-white border-l-[3px] border-[var(--color-tungsten-500,#D2A93A)]"
                        : "text-[var(--color-steel-300,#B7C2C5)] hover:bg-[#142024] hover:text-white border-l-[3px] border-transparent"
                    } ${isCollapsed ? "justify-center px-0 py-2.5" : ""}`}
                  >
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        active
                          ? "text-[var(--color-tungsten-400,#E5C269)]"
                          : "text-[var(--color-steel-400)] group-hover:text-white"
                      }`}
                    />

                    {!isCollapsed && (
                      <span className="truncate flex-1 tracking-tight">
                        {item.label}
                      </span>
                    )}

                    {!isCollapsed && badge != null && (
                      <span
                        data-testid={`nav-badge-${item.id}`}
                        className={`text-[10px] font-mono font-semibold px-1.5 py-0.2 rounded shrink-0 ${
                          item.badgeKey === "pendingQuotes" || item.badgeKey === "pendingOrders"
                            ? "bg-[var(--color-tungsten-500)] text-white"
                            : "bg-[#142024] text-[var(--color-steel-300)] border border-[#223338]"
                        }`}
                      >
                        {badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* 3. Footer Block & Staff Identity */}
      <div className="p-3 border-t border-[#1A262A] shrink-0 space-y-2 bg-[#080E10]">
        {!isCollapsed ? (
          <div className="space-y-2">
            {/* Active Staff Mini-Dossier */}
            <div className="p-2 rounded bg-[#0D181B] border border-[#1B292E] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-full bg-[var(--color-petrol-700)] text-white text-[11px] font-mono font-bold flex items-center justify-center border border-[var(--color-petrol-500)] shrink-0">
                  {staffUser?.fullName
                    ? staffUser.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .slice(0, 2)
                        .join("")
                    : "AV"}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate leading-tight">
                    {staffUser?.fullName || "Staff Member"}
                  </div>
                  <div className="text-[10px] font-mono text-[var(--color-tungsten-400)] truncate leading-tight">
                    {staffUser?.roleTitle || "Staff"}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => void signOutStaff()}
                aria-label="Sign out of Admin Portal"
                title="Sign Out"
                className="p-1 rounded text-[var(--color-steel-400)] hover:text-red-400 hover:bg-[#1A262A] transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Quick Actions Row */}
            <div className="flex items-center justify-between text-[11px] text-[var(--color-steel-500)] font-mono px-1">
              <a
                href="/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 hover:text-white transition-colors"
                title="View Public Storefront"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Storefront</span>
              </a>

              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar into rail (⌘[)"
                title="Collapse Sidebar (⌘[)"
                className="flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Collapse</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-1">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar (⌘[)"
              title="Expand Sidebar (⌘[)"
              className="p-2 rounded hover:bg-[#142024] text-[var(--color-steel-400)] hover:text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => void signOutStaff()}
              aria-label="Sign out of Admin Portal"
              title="Sign Out"
              className="p-2 rounded hover:bg-[#142024] text-[var(--color-steel-400)] hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
