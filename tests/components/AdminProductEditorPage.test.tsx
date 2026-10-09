/**
 * Admin Product Editor Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-03
 * Matches HIFI-ADMIN-SPEC.md §5
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import {
  AdminProductEditorPage,
  AdminToastProvider,
} from "@/features/admin";

// Mock TanStack Router
const mockNavigate = vi.fn();

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => mockNavigate,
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

describe("Admin Product Editor Page Suite (P6-03)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("renders sticky save bar, SKU badge, title, and all 6 tab headers", () => {
    render(
      <AdminToastProvider>
        <AdminProductEditorPage productId="new" />
      </AdminToastProvider>,
    );

    expect(screen.getByTestId("product-editor-sticky-bar")).toBeInTheDocument();
    expect(screen.getByTestId("editor-save-btn")).toBeInTheDocument();

    // Verify 6 tabs exist
    expect(screen.getByTestId("editor-tab-general")).toHaveTextContent(/1. General & Classification/i);
    expect(screen.getByTestId("editor-tab-metallurgy")).toHaveTextContent(/2. Technical & Metallurgy/i);
    expect(screen.getByTestId("editor-tab-inventory")).toHaveTextContent(/3. Variants & Stock/i);
    expect(screen.getByTestId("editor-tab-media")).toHaveTextContent(/4. Media Stage/i);
    expect(screen.getByTestId("editor-tab-compliance")).toHaveTextContent(/5. Compliance & QA/i);
    expect(screen.getByTestId("editor-tab-seo")).toHaveTextContent(/6. Search Optimization/i);
  });

  it("switches tabs and displays respective clinical dossiers", () => {
    render(
      <AdminToastProvider>
        <AdminProductEditorPage productId="new" />
      </AdminToastProvider>,
    );

    // Default tab is General
    expect(screen.getByLabelText(/Instrument Official Title/i)).toBeInTheDocument();

    // Click Tab 2: Metallurgy
    const metallurgyTab = screen.getByTestId("editor-tab-metallurgy");
    fireEvent.click(metallurgyTab);

    expect(screen.getByLabelText(/Raw Material Stainless Alloy/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Rockwell Hardness Rating/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Total Length \(Millimeters\)/i)).toBeInTheDocument();

    // Click Tab 6: SEO
    const seoTab = screen.getByTestId("editor-tab-seo");
    fireEvent.click(seoTab);

    expect(screen.getByText(/Google SERP Snippet Preview Simulator/i)).toBeInTheDocument();
    expect(screen.getByText(/Structured Data: Schema.org/i)).toBeInTheDocument();
  });

  it("tracks dirty edits and prompts DirtyGuardModal when attempting discard", () => {
    render(
      <AdminToastProvider>
        <AdminProductEditorPage productId="new" />
      </AdminToastProvider>,
    );

    expect(screen.queryByTestId("dirty-state-indicator")).not.toBeInTheDocument();
    expect(screen.queryByTestId("editor-discard-btn")).not.toBeInTheDocument();

    // Modify instrument title
    const titleInput = screen.getByLabelText(/Instrument Official Title/i);
    fireEvent.change(titleInput, { target: { value: "Modified Crile Hemostatic Forceps" } });

    // Dirty state indicator appears
    expect(screen.getByTestId("dirty-state-indicator")).toBeInTheDocument();
    const discardBtn = screen.getByTestId("editor-discard-btn");
    expect(discardBtn).toBeInTheDocument();

    // Click discard button prompts DirtyGuardModal
    fireEvent.click(discardBtn);
    expect(screen.getByTestId("dirty-guard-modal")).toBeInTheDocument();
    expect(screen.getByText("Unsaved Changes Detected")).toBeInTheDocument();
  });

  it("persists product changes when clicking Save Instrument", async () => {
    render(
      <AdminToastProvider>
        <AdminProductEditorPage productId="new" />
      </AdminToastProvider>,
    );

    const titleInput = screen.getByLabelText(/Instrument Official Title/i);
    fireEvent.change(titleInput, { target: { value: "Specialized Orthopedic Bone Chisel" } });

    const saveBtn = screen.getByTestId("editor-save-btn");
    fireEvent.click(saveBtn);

    // Dirty state indicator disappears
    expect(screen.queryByTestId("dirty-state-indicator")).not.toBeInTheDocument();
    expect(screen.getByText(/Instrument Dossier Saved/i)).toBeInTheDocument();
  });
});
