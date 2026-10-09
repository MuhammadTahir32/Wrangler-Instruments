/**
 * Admin Executive Operations Dashboard Component Integration Tests
 * Wrangler Surgical Instruments · P6-11
 * Matches HIFI-ADMIN-SPEC.md §3 & 01-PRD.md §11.1
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminDashboardPage,
  AdminToastProvider,
  AdminAuthProvider,
} from "@/features/admin";

// Mock TanStack Router Link
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    children,
    to,
    search,
    className,
  }: {
    children: React.ReactNode;
    to: string;
    search?: unknown;
    className?: string;
  }) => (
    <a
      href={typeof to === "string" ? to : "#"}
      data-search={JSON.stringify(search)}
      className={className}
    >
      {children}
    </a>
  ),
}));

describe("Admin Executive Operations Dashboard Suite (P6-11)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderDashboard = () => {
    return render(
      <AdminAuthProvider>
        <AdminToastProvider>
          <AdminDashboardPage />
        </AdminToastProvider>
      </AdminAuthProvider>
    );
  };

  it("renders dashboard header, status badges, and 4 Sparkline KPI cards", () => {
    renderDashboard();

    // Header Title
    expect(
      screen.getByRole("heading", {
        name: /Operations Executive Dashboard/i,
      })
    ).toBeInTheDocument();

    expect(screen.getByText("EXECUTIVE COCKPIT ONLINE")).toBeInTheDocument();
    expect(screen.getByText("PKT (UTC+5) SYNC")).toBeInTheDocument();

    // 4 Sparkline KPI Cards Eyebrows
    expect(screen.getByText("COD REVENUE (PKR)")).toBeInTheDocument();
    expect(screen.getByText("ACTIVE COD ORDERS")).toBeInTheDocument();
    expect(screen.getByText("OPEN RFQ PIPELINE")).toBeInTheDocument();
    expect(screen.getByText("RFQ CONVERSION")).toBeInTheDocument();

    // Delta badges
    expect(screen.getByText("+18.2%")).toBeInTheDocument();
    expect(screen.getByText("+6.4%")).toBeInTheDocument();
    expect(screen.getByText("+12%")).toBeInTheDocument();
    expect(screen.getByText("-1.5%")).toBeInTheDocument();
  });

  it("renders Trend Chart Widget with dual RFQ inquiries and COD volume data", () => {
    renderDashboard();

    expect(screen.getByTestId("trend-chart-widget")).toBeInTheDocument();
    expect(screen.getByText("INQUIRY & ORDER TREND")).toBeInTheDocument();
    expect(screen.getByText("Operational Throughput Matrix")).toBeInTheDocument();
    expect(screen.getByText(/RFQ Inquiries:/i)).toBeInTheDocument();
    expect(screen.getByText(/COD Orders:/i)).toBeInTheDocument();
  });

  it("renders Global RFQ Destination Hubs distribution with export corridors", () => {
    renderDashboard();

    expect(screen.getByTestId("destination-hubs-widget")).toBeInTheDocument();
    expect(screen.getByText("GLOBAL DESTINATION HUBS")).toBeInTheDocument();
    expect(screen.getByText("Wholesale Inquiry Geography")).toBeInTheDocument();

    // Countries
    expect(screen.getByText("United Kingdom")).toBeInTheDocument();
    expect(screen.getByText("38%")).toBeInTheDocument();
    expect(screen.getByText("Germany (EU)")).toBeInTheDocument();
    expect(screen.getByText("26%")).toBeInTheDocument();
    expect(screen.getByText("United States")).toBeInTheDocument();
    expect(screen.getByText("21%")).toBeInTheDocument();
    expect(screen.getByText("UAE / GCC Hub")).toBeInTheDocument();
    expect(screen.getByText("15%")).toBeInTheDocument();
  });

  it("renders Most-Requested Surgical Instruments ranking", () => {
    renderDashboard();

    expect(screen.getByTestId("most-requested-leaderboard")).toBeInTheDocument();
    expect(screen.getByText("CATALOG DEMAND RANKING")).toBeInTheDocument();
    expect(screen.getByText("Most-Requested Surgical Instruments")).toBeInTheDocument();

    // Top SKUs
    expect(screen.getByText("WR-101-120")).toBeInTheDocument();
    expect(screen.getByText("Adson Tissue Forceps 120mm 1x2 Teeth")).toBeInTheDocument();
    expect(screen.getByText("48 Inquiries")).toBeInTheDocument();

    expect(screen.getByText("WR-204-145")).toBeInTheDocument();
    expect(screen.getByText("Metzenbaum Dissecting Scissors 145mm Curved")).toBeInTheDocument();
  });

  it("renders Operational Alert Desk with live alerts and dismiss interaction", () => {
    renderDashboard();

    expect(screen.getByTestId("operational-alert-desk")).toBeInTheDocument();
    expect(screen.getByText("OPERATIONAL ALERT DESK")).toBeInTheDocument();
    expect(screen.getByText("Live Plant & Regulatory Triage")).toBeInTheDocument();

    // Check dismiss buttons exist
    const dismissButtons = screen.getAllByRole("button", { name: /Dismiss alert/i });
    expect(dismissButtons.length).toBeGreaterThan(0);

    const firstDismiss = dismissButtons[0];
    if (firstDismiss) {
      fireEvent.click(firstDismiss);
    }
  });

  it("renders Recent Operational Activity audit stream", () => {
    renderDashboard();

    const activityFeed = screen.getByTestId("recent-activity-feed");
    expect(activityFeed).toBeInTheDocument();
    expect(screen.getByText("AUDIT TRAIL STREAM")).toBeInTheDocument();
    expect(screen.getByText("Recent Operational Activity")).toBeInTheDocument();

    expect(screen.getAllByText("Dr. Alistair Vance").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/issued Proforma Invoice PI-2026-0924 to/i)).toBeInTheDocument();
  });

  it("allows switching date range filter options", () => {
    renderDashboard();

    const range7dButton = screen.getByRole("button", { name: "Last 7 Days" });
    fireEvent.click(range7dButton);

    // Should indicate 7D WINDOW on the chart
    expect(screen.getByText("7D WINDOW")).toBeInTheDocument();

    const range90dButton = screen.getByRole("button", { name: "Last 90 Days" });
    fireEvent.click(range90dButton);
    expect(screen.getByText("90D WINDOW")).toBeInTheDocument();
  });

  it("allows toggling period comparison baseline", () => {
    renderDashboard();

    const compareButton = screen.getByRole("button", { name: /Compare Previous/i });
    fireEvent.click(compareButton);

    // Period label in KPI card updates
    expect(screen.getByText("overall pace")).toBeInTheDocument();
  });

  it("renders quick jump links to core operational modules", () => {
    renderDashboard();

    expect(screen.getByText("Quotes & RFQ Pipeline")).toBeInTheDocument();
    expect(screen.getByText("Domestic COD Orders")).toBeInTheDocument();
    expect(screen.getByText("Products & Metallurgy")).toBeInTheDocument();
    expect(screen.getByText("Certificates & QA Matrix")).toBeInTheDocument();
    expect(screen.getByText("Staff & Governance")).toBeInTheDocument();
    expect(screen.getByText("Store Settings")).toBeInTheDocument();
  });
});
