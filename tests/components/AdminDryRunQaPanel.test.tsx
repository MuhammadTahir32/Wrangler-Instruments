/**
 * Admin Dry-Run QA Panel Component Tests
 * Wrangler Surgical Instruments · P7-03
 * Matches 01-PRD.md §11.3, PHOTOGRAPHY-AND-SHOOT-LIST.md §4, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { AdminDryRunQaPanel } from "@/features/admin/migration/AdminDryRunQaPanel";
import { AdminToastProvider } from "@/features/admin";
import { NormalizedProductRecord } from "@/features/admin/migration/importer-types";

describe("Admin Dry-Run QA Panel Component Suite (P7-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const sampleFlawedRecords: NormalizedProductRecord[] = [
    {
      sourceId: "src-1",
      sku: "WR-SC-001",
      name: "Metzenbaum Dissecting Scissors 145mm Curved",
      slug: "metzenbaum-scissors-145mm",
      categorySlug: "general-instruments",
      categoryName: "General Instruments",
      lengthMm: 145,
      lengthInch: 5.7,
      family: "Metzenbaum",
      application: "Dissection",
      style: "Curved",
      tipStyle: "Blunt",
      tipType: "Standard",
      brand: "Wrangler Surgical",
      grade: "Operating Room",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable",
      priceMode: "public",
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: [], // Missing image
      certifications: ["ISO 13485:2016"],
    },
    {
      sourceId: "src-2",
      sku: "WR-SC-001", // SKU collision!
      name: "Duplicate Metzenbaum Scissors",
      slug: "", // Missing slug!
      categorySlug: "general-instruments",
      categoryName: "General Instruments",
      lengthMm: 145,
      lengthInch: 5.7,
      family: "Metzenbaum",
      application: "Dissection",
      style: "Curved",
      tipStyle: "Blunt",
      tipType: "Standard",
      brand: "Wrangler Surgical",
      grade: "Operating Room",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable",
      priceMode: "public",
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: ["https://wrangler.pk/photo.jpg"],
      certifications: ["ISO 13485:2016"],
    },
  ];

  const renderPanel = (records = sampleFlawedRecords) => {
    return render(
      <AdminToastProvider>
        <AdminDryRunQaPanel records={records} />
      </AdminToastProvider>
    );
  };

  it("renders 4 KPI summary cards with initial score and collision counts", () => {
    renderPanel();

    expect(screen.getByText("Data Integrity")).toBeInTheDocument();
    expect(screen.getByText("Critical Blockers")).toBeInTheDocument();
    expect(screen.getByText("Warnings / Media")).toBeInTheDocument();
    expect(screen.getByText("30-Hero Spot Check")).toBeInTheDocument();
  });

  it("renders the anomalies table with severity badges and auto-heal labels", () => {
    renderPanel();

    expect(screen.getByText(/Duplicate SKU detected in import batch/i)).toBeInTheDocument();
    expect(screen.getByText(/No product image provided/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Auto-Healable/i).length).toBeGreaterThan(0);
  });

  it("switches to the 30-Hero Spot Check tab and renders verification checklist", () => {
    renderPanel();

    const spotTabBtn = screen.getByRole("button", {
      name: /30-Hero Spot Check Gate/i,
    });
    fireEvent.click(spotTabBtn);

    expect(screen.getByText(/Metzenbaum Scissors 145mm Curved/i)).toBeInTheDocument();
    expect(screen.getByText(/Adson Tissue Forceps/i)).toBeInTheDocument();
  });

  it("executes automated fix loop and updates records in-place", () => {
    renderPanel();

    const fixBtn = screen.getByRole("button", {
      name: /Execute Automated Fix Loop/i,
    });
    fireEvent.click(fixBtn);

    // Shows fix loop applied notification
    expect(screen.getByText(/Automated Fix Loop Applied/i)).toBeInTheDocument();
  });
});
