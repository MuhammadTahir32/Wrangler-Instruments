/**
 * Admin Shell Layout & Components Integration Test Suite
 * Wrangler Surgical Instruments · P6-01
 * Matches HIFI-ADMIN-SPEC.md §2.1 - §2.3
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import {
  AdminShell,
  AdminAuthProvider,
  DEFAULT_ADMIN_STAFF,
} from "@/features/admin";

// Mock TanStack Router
const mockNavigate = vi.fn();
let mockPathname = "/admin/dashboard";

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
  useRouterState: () => ({
    location: {
      pathname: mockPathname,
    },
  }),
  Link: ({
    children,
    to,
    onClick,
    className,
    ...rest
  }: {
    children: React.ReactNode;
    to: string;
    onClick?: () => void;
    className?: string;
    [key: string]: unknown;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
      }}
      className={className}
      {...rest}
    >
      {children}
    </a>
  ),
  Outlet: () => <div data-testid="outlet-content">Admin Route Outlet</div>,
}));

describe("Admin Shell Suite (P6-01)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/admin/dashboard";
    window.localStorage.clear();
  });

  describe("Authentication Gateway & RBAC Guards", () => {
    it("renders AdminLoginView when user is unauthenticated", () => {
      render(
        <AdminAuthProvider initialStaff={null}>
          <AdminShell>
            <div>Protected Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      expect(screen.getByTestId("admin-login-screen")).toBeInTheDocument();
      expect(
        screen.getByText(/Wrangler Operations Directorate/i),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: /Enter Operations Console/i }),
      ).toBeInTheDocument();
      expect(screen.queryByTestId("admin-shell-container")).not.toBeInTheDocument();
    });

    it("allows entering staff credentials to sign in", async () => {
      render(
        <AdminAuthProvider initialStaff={null}>
          <AdminShell>
            <div>Protected Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: "wranglerinstruments35@gmail.com" },
      });
      fireEvent.change(screen.getByLabelText(/Password \/ Access Key/i), {
        target: { value: "Wrangler!@#$%^&*()35" },
      });

      const submitBtn = screen.getByRole("button", {
        name: /Enter Operations Console/i,
      });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(screen.getByTestId("admin-shell-container")).toBeInTheDocument();
      });
    });
  });

  describe("Ink-950 Sidebar & Navigation Rail", () => {
    it("renders expanded sidebar with brand badge, nav sections, and active item indicators", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Admin Dashboard Body</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const sidebar = screen.getByTestId("admin-ink-sidebar");
      expect(sidebar).toBeInTheDocument();
      expect(sidebar.className).toContain("w-[260px]");

      expect(screen.getByText(/WRANGLER/i)).toBeInTheDocument();
      expect(screen.getByText(/SURGICAL OPS/i)).toBeInTheDocument();

      // Navigation items
      expect(screen.getByTestId("admin-nav-item-dashboard")).toBeInTheDocument();
      expect(screen.getByTestId("admin-nav-item-quotes")).toBeInTheDocument();
      expect(screen.getByTestId("admin-nav-item-orders")).toBeInTheDocument();
      expect(screen.getByTestId("admin-nav-item-products")).toBeInTheDocument();

      // Active styling on current path
      const dashboardLink = screen.getByTestId("admin-nav-item-dashboard");
      expect(dashboardLink.className).toContain("border-[var(--color-tungsten-500,#D2A93A)]");
    });

    it("toggles sidebar to 68px collapsed rail when clicking collapse button", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Admin Dashboard Body</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const collapseBtn = screen.getByRole("button", {
        name: /Collapse sidebar into rail/i,
      });
      fireEvent.click(collapseBtn);

      const sidebar = screen.getByTestId("admin-ink-sidebar");
      expect(sidebar.className).toContain("w-[68px]");

      // Click expand button to restore 260px
      const expandBtn = screen.getByRole("button", {
        name: /Expand sidebar/i,
      });
      fireEvent.click(expandBtn);
      expect(sidebar.className).toContain("w-[260px]");
    });

    it("displays badge counts on pending items like RFQs and Orders", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell badgeCounts={{ pendingQuotes: 12, pendingOrders: 7 }}>
            <div>Admin Dashboard Body</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const quoteBadge = screen.getByTestId("nav-badge-quotes");
      expect(quoteBadge).toHaveTextContent("12");

      const orderBadge = screen.getByTestId("nav-badge-orders");
      expect(orderBadge).toHaveTextContent("7");
    });
  });

  describe("Admin Header Utility Bar", () => {
    it("renders dynamic breadcrumbs, system latency, notifications, and shortcuts trigger", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      expect(screen.getByTestId("admin-top-header")).toBeInTheDocument();
      expect(screen.getByTestId("admin-system-health")).toHaveTextContent(/Sync 12ms/i);
      expect(screen.getByTestId("admin-shortcut-sheet-trigger")).toBeInTheDocument();
      expect(screen.getByTestId("admin-command-palette-trigger")).toBeInTheDocument();
    });

    it("opens operational alerts dropdown when clicking notification bell", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const bell = screen.getByTestId("admin-notifications-trigger");
      fireEvent.click(bell);

      expect(screen.getByTestId("admin-notifications-dropdown")).toBeInTheDocument();
      expect(screen.getByText(/Operational Alerts/i)).toBeInTheDocument();
      expect(screen.getByText(/New B2B RFQ Dossier/i)).toBeInTheDocument();
    });

    it("opens staff profile menu and allows role persona switching", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const userBtn = screen.getByTestId("admin-user-menu-trigger");
      fireEvent.click(userBtn);

      expect(screen.getByTestId("admin-user-dropdown")).toBeInTheDocument();
      expect(screen.getByText(/MFA Enforced/i)).toBeInTheDocument();

      // Switch persona to Sales
      const salesPersonaBtn = screen.getByRole("button", { name: /Sales/i });
      fireEvent.click(salesPersonaBtn);

      // Verify that Settings & Team are now hidden for Sales persona
      expect(screen.queryByTestId("admin-nav-item-settings")).not.toBeInTheDocument();
      expect(screen.queryByTestId("admin-nav-item-team")).not.toBeInTheDocument();
    });
  });

  describe("Command Palette (⌘K)", () => {
    it("opens command palette dialog when clicking search trigger", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      const searchTrigger = screen.getByTestId("admin-command-palette-trigger");
      fireEvent.click(searchTrigger);

      expect(screen.getByTestId("admin-command-palette-modal")).toBeInTheDocument();
      expect(
        screen.getByPlaceholderText(/Type a command or search admin sections/i),
      ).toBeInTheDocument();
    });

    it("filters command entries in real-time as user types", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      fireEvent.click(screen.getByTestId("admin-command-palette-trigger"));

      const searchInput = screen.getByPlaceholderText(
        /Type a command or search admin sections/i,
      );
      fireEvent.change(searchInput, { target: { value: "rfq" } });

      expect(
        screen.getByText(/Go to Quotes & Export RFQ Dossiers/i),
      ).toBeInTheDocument();
      expect(
        screen.queryByText(/Go to Store Settings/i),
      ).not.toBeInTheDocument();
    });

    it("navigates to route when clicking a command entry", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      fireEvent.click(screen.getByTestId("admin-command-palette-trigger"));

      const quotesEntry = screen.getByTestId("command-entry-nav-quotes");
      fireEvent.click(quotesEntry);

      expect(mockNavigate).toHaveBeenCalledWith({ to: "/admin/quotes" });
      expect(screen.queryByTestId("admin-command-palette-modal")).not.toBeInTheDocument();
    });
  });

  describe("Keyboard Shortcuts & Hotkeys", () => {
    it("toggles shortcut sheet when clicking help button or pressing '?'", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      // Press '?' key on window
      fireEvent.keyDown(window, { key: "?" });
      expect(screen.getByTestId("admin-shortcut-sheet-modal")).toBeInTheDocument();
      expect(screen.getByText(/Keyboard Shortcuts & Hotkeys/i)).toBeInTheDocument();

      // Dismiss with close button
      const closeBtn = screen.getByRole("button", {
        name: /Close keyboard shortcuts sheet/i,
      });
      fireEvent.click(closeBtn);
      expect(screen.queryByTestId("admin-shortcut-sheet-modal")).not.toBeInTheDocument();
    });

    it("opens command palette on Cmd+K / Ctrl+K keyboard shortcut", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      fireEvent.keyDown(window, { key: "k", metaKey: true });
      expect(screen.getByTestId("admin-command-palette-modal")).toBeInTheDocument();
    });

    it("executes sequential G then Q navigation chord", () => {
      render(
        <AdminAuthProvider initialStaff={DEFAULT_ADMIN_STAFF}>
          <AdminShell>
            <div>Dashboard Content</div>
          </AdminShell>
        </AdminAuthProvider>,
      );

      // Press 'g' then 'q'
      fireEvent.keyDown(window, { key: "g" });
      fireEvent.keyDown(window, { key: "q" });

      expect(mockNavigate).toHaveBeenCalledWith({ to: "/admin/quotes" });
    });
  });
});
