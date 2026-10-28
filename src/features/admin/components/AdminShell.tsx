/**
 * Master Admin Shell Layout Wrapper Component
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.1 - §2.3
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Outlet, useNavigate } from "@tanstack/react-router";
import {
  useAdminAuth,
  useOptionalAdminAuth,
  AdminAuthProvider,
} from "../auth/admin-auth-store";
import {
  AdminToastProvider,
  useOptionalAdminToast,
} from "../feedback/AdminToastContext";
import { InkSidebar } from "./InkSidebar";
import { AdminHeader } from "./AdminHeader";
import { AdminCommandModal } from "./AdminCommandModal";
import { AdminShortcutSheet } from "./AdminShortcutSheet";
import { AdminLoginView } from "./AdminLoginView";
import { AdminRouteTransition } from "./AdminRouteTransition";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";
import type { AdminBadgeCounts } from "../navigation/admin-nav-config";

export interface AdminShellProps {
  children?: React.ReactNode;
  badgeCounts?: Partial<AdminBadgeCounts>;
  defaultCollapsed?: boolean;
  className?: string;
}

const G_SEQUENCE_MAP: Record<string, string> = {
  d: "/admin/dashboard",
  q: "/admin/quotes",
  o: "/admin/orders",
  p: "/admin/products",
  i: "/admin/inventory",
  c: "/admin/certificates",
  s: "/admin/settings",
  t: "/admin/team",
  a: "/admin/audit",
};

function AdminShellContent({
  children,
  badgeCounts,
  defaultCollapsed = false,
  className = "",
}: AdminShellProps): React.JSX.Element {
  const { staffUser, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isShortcutSheetOpen, setIsShortcutSheetOpen] = useState(false);

  const gSequenceActiveRef = useRef(false);
  const gSequenceTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toggleCollapse = useCallback(() => {
    setIsCollapsed((prev) => !prev);
  }, []);

  const openCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(true);
  }, []);

  const closeCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(false);
  }, []);

  const openShortcutSheet = useCallback(() => {
    setIsShortcutSheetOpen(true);
  }, []);

  const closeShortcutSheet = useCallback(() => {
    setIsShortcutSheetOpen(false);
  }, []);

  const toggleMobileDrawer = useCallback(() => {
    setIsMobileDrawerOpen((prev) => !prev);
  }, []);

  const closeMobileDrawer = useCallback(() => {
    setIsMobileDrawerOpen(false);
  }, []);

  // Global keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      // 1. ⌘K or Ctrl+K: Global command palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // 2. ⌘[ or Ctrl+[: Toggle sidebar rail
      if ((e.metaKey || e.ctrlKey) && e.key === "[") {
        e.preventDefault();
        toggleCollapse();
        return;
      }

      // Check if user is typing in an input / textarea / editable element
      const activeEl = document.activeElement;
      const isInputFocused =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement ||
        activeEl instanceof HTMLSelectElement ||
        (activeEl as HTMLElement | null)?.isContentEditable;

      if (isInputFocused) {
        return;
      }

      // 3. ? or ⌘/ : Open keyboard shortcuts sheet
      if (e.key === "?" || ((e.metaKey || e.ctrlKey) && e.key === "/")) {
        e.preventDefault();
        setIsShortcutSheetOpen((prev) => !prev);
        return;
      }

      // 4. Sequential G navigation chords (G then D, Q, O, P, etc.)
      const keyLower = e.key.toLowerCase();
      if (gSequenceActiveRef.current) {
        if (gSequenceTimeoutRef.current) {
          clearTimeout(gSequenceTimeoutRef.current);
          gSequenceTimeoutRef.current = null;
        }
        gSequenceActiveRef.current = false;

        const targetRoute = G_SEQUENCE_MAP[keyLower];
        if (targetRoute) {
          e.preventDefault();
          void navigate({ to: targetRoute });
          closeCommandPalette();
          closeShortcutSheet();
          closeMobileDrawer();
        }
        return;
      }

      if (keyLower === "g" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        gSequenceActiveRef.current = true;
        gSequenceTimeoutRef.current = setTimeout(() => {
          gSequenceActiveRef.current = false;
        }, 1200);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (gSequenceTimeoutRef.current) {
        clearTimeout(gSequenceTimeoutRef.current);
      }
    };
  }, [
    navigate,
    toggleCollapse,
    closeCommandPalette,
    closeShortcutSheet,
    closeMobileDrawer,
  ]);

  // Auth gate: If unauthenticated, show login view
  if (!isAuthenticated || !staffUser) {
    return <AdminLoginView />;
  }

  return (
    <div
      data-theme="admin"
      data-testid="admin-shell-container"
      className={`min-h-screen bg-[var(--canvas,#F5F7F7)] text-[var(--text-primary,#0A1214)] flex flex-col lg:flex-row antialiased relative ${className}`}
    >
      {/* Desktop Sidebar (Ink-950) */}
      <div className="hidden lg:flex sticky top-0 h-screen shrink-0 z-30">
        <InkSidebar
          isCollapsed={isCollapsed}
          onToggleCollapse={toggleCollapse}
          badgeCounts={badgeCounts}
        />
      </div>

      {/* Mobile Drawer Slide-Over (< 1024px) */}
      {isMobileDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Drawer"
          className="fixed inset-0 z-40 lg:hidden flex"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-2xs transition-opacity"
            onClick={closeMobileDrawer}
            aria-hidden="true"
          />

          {/* Drawer content */}
          <div className="relative z-50 flex h-full max-w-xs w-full shadow-2xl">
            <InkSidebar
              isCollapsed={false}
              onToggleCollapse={closeMobileDrawer}
              onCloseMobileDrawer={closeMobileDrawer}
              badgeCounts={badgeCounts}
              className="h-full w-full"
            />
          </div>
        </div>
      )}

      {/* Primary Administration Layout Column */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <AdminHeader
          onOpenCommandPalette={openCommandPalette}
          onOpenShortcutSheet={openShortcutSheet}
          onToggleMobileDrawer={toggleMobileDrawer}
        />

        <main
          id="main-content"
          tabIndex={-1}
          data-testid="admin-main-canvas"
          className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto outline-none"
        >
          <AdminRouteTransition>
            {children || <Outlet />}
          </AdminRouteTransition>
        </main>
      </div>

      {/* Global Command Palette Dialog (⌘K) */}
      <AdminCommandModal
        isOpen={isCommandPaletteOpen}
        onClose={closeCommandPalette}
        onOpenShortcutSheet={openShortcutSheet}
      />

      {/* Global Keyboard Shortcut Sheet Dialog (?) */}
      <AdminShortcutSheet
        isOpen={isShortcutSheetOpen}
        onClose={closeShortcutSheet}
      />
    </div>
  );
}

/**
 * Public export that ensures AdminAuthProvider boundary exists
 */
export function AdminShell(props: AdminShellProps): React.JSX.Element {
  const existingAuthContext = useOptionalAdminAuth();
  const existingToastContext = useOptionalAdminToast();

  let content = <AdminShellContent {...props} />;

  if (!existingToastContext) {
    content = <AdminToastProvider>{content}</AdminToastProvider>;
  }

  if (!existingAuthContext) {
    content = <AdminAuthProvider>{content}</AdminAuthProvider>;
  }

  return <LazyMotionRoot>{content}</LazyMotionRoot>;
}
