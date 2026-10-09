/**
 * Admin Media Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-05
 */

import React from "react";
import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AdminMediaPage } from "@/features/admin/media/AdminMediaPage";
import { AdminToastProvider } from "@/features/admin/feedback/AdminToastContext";

describe("Admin Media Page Component Suite (P6-05)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders the master media header, audit metric cards, and specimen cards", () => {
    renderWithProviders(<AdminMediaPage />);

    expect(screen.getByText("Specimen Media & Blueprint Library")).toBeInTheDocument();
    expect(screen.getByText("SPECIMEN VAULT v1.0")).toBeInTheDocument();

    // Check metric counters
    expect(screen.getByText("Total Assets")).toBeInTheDocument();
    expect(screen.getByText("Storage Volume")).toBeInTheDocument();
    expect(screen.getByText("Catalog Utilization")).toBeInTheDocument();
    expect(screen.getByText("Alt-Text Compliance")).toBeInTheDocument();

    // Key authentic media files should be rendered
    expect(
      screen.getByText("Adson Tissue Forceps 120mm 1x2 Teeth Master Plate")
    ).toBeInTheDocument();
  });

  it("filters media files via search input", () => {
    renderWithProviders(<AdminMediaPage />);

    const searchInput = screen.getByPlaceholderText(
      "Search filename, title, alt-text, or SKU..."
    );
    fireEvent.change(searchInput, { target: { value: "Metzenbaum" } });

    expect(
      screen.getByText("Metzenbaum Dissecting Scissors 145mm Curved Plate")
    ).toBeInTheDocument();
    // Non-matching file should not be visible
    expect(
      screen.queryByText("Adson Tissue Forceps 120mm 1x2 Teeth Master Plate")
    ).not.toBeInTheDocument();
  });

  it("filters for assets with missing alt-text", () => {
    renderWithProviders(<AdminMediaPage />);

    const missingAltBtn = screen.getByRole("button", { name: /Missing Alt/i });
    fireEvent.click(missingAltBtn);

    // Staging unassigned sample with no alt text should be visible
    expect(
      screen.getByText("Staging Shoot: Micro Curette Oval Cup 3mm")
    ).toBeInTheDocument();
  });

  it("switches to the compact procurement table view", () => {
    renderWithProviders(<AdminMediaPage />);

    const tableModeBtn = screen.getByTitle("Compact Procurement Table");
    fireEvent.click(tableModeBtn);

    // Table headers should now be in the DOM
    expect(screen.getByText("PREVIEW")).toBeInTheDocument();
    expect(screen.getByText("FILENAME / TITLE")).toBeInTheDocument();
    expect(screen.getByText("ALT-TEXT AUDIT")).toBeInTheDocument();
    expect(screen.getByText("CATALOG USAGE")).toBeInTheDocument();
  });

  it("toggles the upload dropzone drawer", () => {
    renderWithProviders(<AdminMediaPage />);

    const uploadBtn = screen.getByRole("button", { name: /Upload Media/i });
    fireEvent.click(uploadBtn);

    expect(
      screen.getByText("Specimen Photography & Blueprint Ingestion")
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Drag & drop surgical media plate/i)
    ).toBeInTheDocument();

    // Close uploader
    const closeUploadBtn = screen.getByRole("button", { name: /Close Uploader/i });
    fireEvent.click(closeUploadBtn);

    expect(
      screen.queryByText("Specimen Photography & Blueprint Ingestion")
    ).not.toBeInTheDocument();
  });

  it("opens the media asset inspection drawer", () => {
    renderWithProviders(<AdminMediaPage />);

    // Click on the first asset card
    const firstAssetCard = screen.getByText(
      "Adson Tissue Forceps 120mm 1x2 Teeth Master Plate"
    );
    fireEvent.click(firstAssetCard);

    // Drawer should open
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("ASSET INSPECTION")).toBeInTheDocument();
    expect(screen.getByText("Technical File Specifications")).toBeInTheDocument();
    expect(screen.getByText("Clinical Alt-Text Audit")).toBeInTheDocument();
    expect(screen.getByText("Catalog Usage & Dependencies")).toBeInTheDocument();
  });
});
