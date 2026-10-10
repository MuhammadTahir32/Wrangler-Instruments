/**
 * Admin Image Pipeline Panel Component Tests
 * Wrangler Surgical Instruments · P7-02
 * Matches 01-PRD.md §11.3, PHOTOGRAPHY-AND-SHOOT-LIST.md §3, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { AdminImagePipelinePanel } from "@/features/admin/migration/AdminImagePipelinePanel";

describe("Admin Image Pipeline Panel Component Suite (P7-02)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders 4 KPI plate summary cards", () => {
    render(<AdminImagePipelinePanel />);

    expect(screen.getByText("Plate Ratio")).toBeInTheDocument();
    expect(screen.getByText("4 : 5")).toBeInTheDocument();

    expect(screen.getByText("Plate Background")).toBeInTheDocument();
    expect(screen.getByText("#F5F7F7")).toBeInTheDocument();

    expect(screen.getByText("Breathing Margin")).toBeInTheDocument();
    expect(screen.getByText("12%")).toBeInTheDocument();

    expect(screen.getByText("Storage Bucket")).toBeInTheDocument();
    expect(screen.getByText("product-media")).toBeInTheDocument();
  });

  it("renders comparative side-by-side view (Raw vs Calibrated Plate)", () => {
    render(<AdminImagePipelinePanel />);

    expect(screen.getByText(/1\. Raw Legacy Ingestion/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Calibrated 4:5 Plate/i)).toBeInTheDocument();
    expect(screen.getByText(/12% Margin · Soft Shadow/i)).toBeInTheDocument();
  });

  it("displays generated clinical alt-text conforming to WCAG 2.2 AA", () => {
    render(<AdminImagePipelinePanel />);

    expect(
      screen.getByText(/Generated Clinical Alt-Text/i)
    ).toBeInTheDocument();

    // Default item should be Metzenbaum Scissors (WR-SC-001)
    expect(
      screen.getByText(/Calibrated catalog plate view of Metzenbaum Dissecting Scissors 145mm Curved \(WR-SC-001\)/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Length: 145 mm \/ 5\.7" inch/i)
    ).toBeInTheDocument();
  });

  it("renders the 3 responsive variants (thumb, display, zoom) in table", () => {
    render(<AdminImagePipelinePanel />);

    expect(screen.getByText("Target Responsive Formats & Cloud Paths")).toBeInTheDocument();
    expect(screen.getByText("400 × 500 px")).toBeInTheDocument();
    expect(screen.getByText("800 × 1000 px")).toBeInTheDocument();
    expect(screen.getByText("1600 × 2000 px")).toBeInTheDocument();
  });

  it("updates alt-text when perspective changes to precision tip view", () => {
    render(<AdminImagePipelinePanel />);

    const perspectiveSelect = screen.getAllByRole("combobox")[1];
    fireEvent.change(perspectiveSelect, { target: { value: "tip" } });

    expect(
      screen.getByText(/Precision working jaw and tip view of Metzenbaum Dissecting Scissors/i)
    ).toBeInTheDocument();
  });

  it("triggers batch execution simulation when clicking execute button", async () => {
    render(<AdminImagePipelinePanel />);

    const runBtn = screen.getByRole("button", {
      name: /Execute Image Normalization Pipeline/i,
    });
    fireEvent.click(runBtn);

    // Button updates to processing state
    expect(screen.getByText(/Processing Pipeline/i)).toBeInTheDocument();
  });
});
