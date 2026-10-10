/**
 * Admin Production Import Panel Component Tests
 * Wrangler Surgical Instruments · P7-04
 * Matches 01-PRD.md §11.3 & 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { AdminProductionImportPanel } from "@/features/admin/migration/AdminProductionImportPanel";
import { AdminToastProvider } from "@/features/admin";
import { NormalizedProductRecord } from "@/features/admin/migration/importer-types";

describe("Admin Production Import Panel Component Suite (P7-04)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const sampleRecords: NormalizedProductRecord[] = [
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
      grade: "Operating Room Premium",
      material: "AISI 420 Stainless Steel",
      sterility: "Reusable Autoclavable",
      priceMode: "public",
      pricePkr: 2400,
      codEligible: true,
      moq: 1,
      packSize: 1,
      leadTimeDays: 2,
      imageUrls: ["https://wrangler.pk/photos/sc-001.webp"],
      certifications: ["ISO 13485:2016", "EU MDR Class Ir"],
    },
  ];

  const renderPanel = (records = sampleRecords) => {
    return render(
      <AdminToastProvider>
        <AdminProductionImportPanel records={records} />
      </AdminToastProvider>
    );
  };

  it("renders 4 KPI summary cards (Supabase cloud, products, categories, snapshot hash)", () => {
    renderPanel();

    expect(screen.getByText("Supabase Cloud")).toBeInTheDocument();
    expect(screen.getByText("CONNECTED")).toBeInTheDocument();
    expect(screen.getByText("Products Reconciled")).toBeInTheDocument();
    expect(screen.getByText("Categories Populated")).toBeInTheDocument();
    expect(screen.getByText("Snapshot Hash")).toBeInTheDocument();
  });

  it("renders reconciliation matrix table with public tables", () => {
    renderPanel();

    expect(screen.getByText("public.categories")).toBeInTheDocument();
    expect(screen.getByText("public.products")).toBeInTheDocument();
    expect(screen.getByText("public.product_variants")).toBeInTheDocument();
    expect(screen.getByText("public.inventory_levels")).toBeInTheDocument();
    expect(screen.getByText("public.product_images")).toBeInTheDocument();
    expect(screen.getAllByText("MATCHED").length).toBe(5);
  });

  it("renders disaster recovery manifest card with snapshot details", () => {
    renderPanel();

    expect(screen.getByText("Point-in-Time Disaster Recovery Manifest")).toBeInTheDocument();
    expect(screen.getByText("Catalog SKUs")).toBeInTheDocument();
    expect(screen.getByText("Inventory Valuation")).toBeInTheDocument();
    expect(screen.getByText("Checksum (SHA-256)")).toBeInTheDocument();
  });

  it("triggers production ingestion sync when clicking execute button", async () => {
    renderPanel();

    const syncBtn = screen.getByRole("button", {
      name: /Execute Production Ingestion/i,
    });
    fireEvent.click(syncBtn);

    await waitFor(() => {
      expect(screen.getByText(/Production Ingested & Verified/i)).toBeInTheDocument();
    });
  });
});
