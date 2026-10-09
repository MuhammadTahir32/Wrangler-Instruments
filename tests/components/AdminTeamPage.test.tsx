/**
 * Admin Team & Governance Page Component Integration Tests
 * Wrangler Surgical Instruments · P6-10
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import { AdminTeamPage, AdminToastProvider } from "@/features/admin";

describe("Admin Team & Governance Page Suite (P6-10)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  const renderWithProviders = (ui: React.ReactElement) => {
    return render(<AdminToastProvider>{ui}</AdminToastProvider>);
  };

  it("renders page header, 4 KPI cards, and staff directory table", () => {
    renderWithProviders(<AdminTeamPage />);

    expect(
      screen.getByRole("heading", {
        name: /Staff Directory & Access Governance/i,
      })
    ).toBeInTheDocument();

    // 4 KPI Badges
    expect(screen.getByText("Active Staff")).toBeInTheDocument();
    expect(screen.getByText("Executive Directors")).toBeInTheDocument();
    expect(screen.getByText("MFA Protection Rate")).toBeInTheDocument();
    expect(screen.getByText("Pending Invitations")).toBeInTheDocument();

    // Staff Table Rows
    expect(screen.getByText("Dr. Alistair Vance")).toBeInTheDocument();
    expect(screen.getByText("Farooq Ahmad Qureshi")).toBeInTheDocument();
    expect(screen.getByText("Zainab Malik")).toBeInTheDocument();
    expect(screen.getByText("Engr. Tariq Mehmood")).toBeInTheDocument();
    expect(screen.getByText("Ayesha Noor")).toBeInTheDocument();
    expect(screen.getByText("Dr. Elena Rossi")).toBeInTheDocument();
  });

  it("switches to Permission Matrix view and back to Staff Roster", () => {
    renderWithProviders(<AdminTeamPage />);

    const matrixTab = screen.getByRole("button", {
      name: /Permission Matrix/i,
    });
    fireEvent.click(matrixTab);

    // Matrix header rendered
    expect(
      screen.getByText(/Granular Role-Based Access Control \(RBAC\) Architecture/i)
    ).toBeInTheDocument();

    // Switch back
    const rosterTab = screen.getByRole("button", {
      name: /Staff Roster/i,
    });
    fireEvent.click(rosterTab);

    expect(screen.getByText("Dr. Alistair Vance")).toBeInTheDocument();
  });

  it("filters staff members by search query", () => {
    renderWithProviders(<AdminTeamPage />);

    const searchInput = screen.getByPlaceholderText(
      /Search staff by name, email, department\.\.\./i
    );
    fireEvent.change(searchInput, { target: { value: "Alistair" } });

    expect(screen.getByText("Dr. Alistair Vance")).toBeInTheDocument();
    expect(screen.queryByText("Zainab Malik")).not.toBeInTheDocument();
  });

  it("filters staff members by Role facet", () => {
    renderWithProviders(<AdminTeamPage />);

    const roleSelect = screen.getByRole("combobox", {
      name: /Filter by Role/i,
    });
    fireEvent.change(roleSelect, { target: { value: "sales" } });

    expect(screen.getByText("Zainab Malik")).toBeInTheDocument();
    expect(screen.queryByText("Dr. Alistair Vance")).not.toBeInTheDocument();
  });

  it("opens invite staff modal and dispatches onboarding invitation", () => {
    renderWithProviders(<AdminTeamPage />);

    const inviteBtn = screen.getByRole("button", { name: /Invite Staff/i });
    fireEvent.click(inviteBtn);

    // Modal open
    expect(
      screen.getByRole("heading", {
        name: /Invite Staff Member to Operations Directorate/i,
      })
    ).toBeInTheDocument();

    // Fill form
    const nameInput = screen.getByLabelText(/Full Name \*/i);
    fireEvent.change(nameInput, { target: { value: "Dr. Hamza Baig" } });

    const emailInput = screen.getByLabelText(/Institutional Email Address \*/i);
    fireEvent.change(emailInput, {
      target: { value: "h.baig@wranglersurgical.com" },
    });

    const deptInput = screen.getByLabelText(/Department \/ Facility \*/i);
    fireEvent.change(deptInput, { target: { value: "Cleanroom Packaging" } });

    // Submit
    const submitBtn = screen.getByRole("button", { name: /Send Invitation/i });
    fireEvent.click(submitBtn);

    // Modal closed and invitation listed in pending section
    expect(
      screen.queryByRole("heading", {
        name: /Invite Staff Member to Operations Directorate/i,
      })
    ).not.toBeInTheDocument();

    expect(screen.getByText("Dr. Hamza Baig")).toBeInTheDocument();
  });

  it("opens edit modal and modifies staff department and role", () => {
    renderWithProviders(<AdminTeamPage />);

    const editButtons = screen.getAllByTitle("Edit Staff Role");
    expect(editButtons.length).toBeGreaterThan(0);

    // Edit Zainab Malik (index 2)
    fireEvent.click(editButtons[2]!);

    expect(
      screen.getByRole("heading", {
        name: /Modify Staff Credentials & Role Assignment/i,
      })
    ).toBeInTheDocument();

    const deptInput = screen.getByLabelText(/Department \/ Facility \*/i);
    fireEvent.change(deptInput, {
      target: { value: "Global Tenders & Private Label" },
    });

    const saveBtn = screen.getByRole("button", { name: /Save Changes/i });
    fireEvent.click(saveBtn);

    expect(
      screen.getByText("Global Tenders & Private Label")
    ).toBeInTheDocument();
  });

  it("suspends and reactivates a staff member", () => {
    renderWithProviders(<AdminTeamPage />);

    const suspendButtons = screen.getAllByTitle("Suspend Account");
    // Suspend index 2 (Zainab Malik)
    fireEvent.click(suspendButtons[2]!);

    expect(screen.getByText("Suspended")).toBeInTheDocument();

    // Reactivate
    const reactivateButton = screen.getByTitle("Reactivate Account");
    fireEvent.click(reactivateButton);

    expect(screen.queryByText("Suspended")).not.toBeInTheDocument();
  });

  it("opens delete confirmation safeguard modal", () => {
    renderWithProviders(<AdminTeamPage />);

    const deleteButtons = screen.getAllByTitle("Remove Staff Member");
    // Click on index 5 (Elena Rossi)
    fireEvent.click(deleteButtons[5]!);

    expect(
      screen.getByRole("heading", {
        name: /Confirm Staff Account Removal/i,
      })
    ).toBeInTheDocument();

    const cancelBtn = screen.getByRole("button", { name: /Cancel/i });
    fireEvent.click(cancelBtn);

    expect(
      screen.queryByRole("heading", {
        name: /Confirm Staff Account Removal/i,
      })
    ).not.toBeInTheDocument();
  });

  it("resets demo team roster to authentic initial baseline", () => {
    renderWithProviders(<AdminTeamPage />);

    const resetBtn = screen.getByRole("button", { name: /Reset Demo/i });
    fireEvent.click(resetBtn);

    expect(
      screen.getByRole("heading", {
        name: /Reset Staff Roster to Factory Baseline\?/i,
      })
    ).toBeInTheDocument();

    const confirmBtn = screen.getByRole("button", {
      name: /Restore Initial Roster/i,
    });
    fireEvent.click(confirmBtn);

    expect(screen.getByText("Dr. Alistair Vance")).toBeInTheDocument();
    expect(screen.getByText("Farooq Ahmad Qureshi")).toBeInTheDocument();
  });
});
