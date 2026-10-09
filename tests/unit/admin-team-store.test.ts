/**
 * Admin Team & RBAC Permissions Reactive Store Unit Tests
 * Wrangler Surgical Instruments · P6-10
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminTeamStore,
  createInitialTeamState,
  loadTeamStateFromStorage,
  saveTeamStateToStorage,
  ADMIN_TEAM_STORAGE_KEY,
} from "@/features/admin/team/admin-team-store";

describe("Admin Team Reactive Store Suite (P6-10)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.localStorage.clear();
  });

  it("initializes with 6 authentic staff personas and 1 pending invitation", () => {
    const initial = createInitialTeamState();

    expect(initial.members.length).toBe(6);
    expect(initial.invitations.length).toBe(1);

    // Primary Managing Director
    const owner = initial.members.find((m) => m.role === "owner");
    expect(owner).toBeDefined();
    expect(owner?.fullName).toBe("Dr. Alistair Vance");
    expect(owner?.email).toBe("a.vance@wranglersurgical.com");
    expect(owner?.mfaEnforced).toBe(true);

    // Operations Director
    const admin = initial.members.find((m) => m.role === "admin");
    expect(admin).toBeDefined();
    expect(admin?.fullName).toBe("Farooq Ahmad Qureshi");

    // Export Sales Specialist
    const sales = initial.members.find((m) => m.role === "sales");
    expect(sales).toBeDefined();
    expect(sales?.fullName).toBe("Zainab Malik");

    // Chief Metallurgist
    const catalog = initial.members.find((m) => m.role === "catalog_manager");
    expect(catalog).toBeDefined();
    expect(catalog?.fullName).toBe("Engr. Tariq Mehmood");

    // Clinical Publications
    const content = initial.members.find((m) => m.role === "content_editor");
    expect(content).toBeDefined();
    expect(content?.fullName).toBe("Ayesha Noor");

    // External Notified Body Auditor
    const viewer = initial.members.find((m) => m.role === "viewer");
    expect(viewer).toBeDefined();
    expect(viewer?.fullName).toBe("Dr. Elena Rossi");

    // Pending Invitation
    expect(initial.invitations[0]?.email).toBe("b.khalil@wranglersurgical.com");
    expect(initial.invitations[0]?.status).toBe("pending");
  });

  it("loads state from localStorage when available", () => {
    const custom = createInitialTeamState();
    custom.members[0]!.fullName = "Dr. Alistair Vance OBE";
    saveTeamStateToStorage(custom);

    const loaded = loadTeamStateFromStorage();
    expect(loaded.members[0]?.fullName).toBe("Dr. Alistair Vance OBE");
  });

  it("recovers gracefully from corrupted storage JSON", () => {
    window.localStorage.setItem(ADMIN_TEAM_STORAGE_KEY, "invalid-json{}}");
    const loaded = loadTeamStateFromStorage();
    expect(loaded.members.length).toBe(6);
  });

  it("invites new staff member and records pending invitation", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    act(() => {
      const res = result.current.inviteStaff({
        fullName: "Dr. Usman Tariq",
        email: "u.tariq@wranglersurgical.com",
        department: "Sterilization Operations",
        role: "admin",
        mfaEnforced: true,
      });
      expect(res.success).toBe(true);
      expect(res.invitation?.email).toBe("u.tariq@wranglersurgical.com");
    });

    expect(result.current.invitations.length).toBe(2);
    expect(
      result.current.invitations.some(
        (i) => i.email === "u.tariq@wranglersurgical.com"
      )
    ).toBe(true);
  });

  it("rejects invitation to duplicate staff email", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    act(() => {
      const res = result.current.inviteStaff({
        fullName: "Duplicate User",
        email: "a.vance@wranglersurgical.com",
        department: "Executive",
        role: "admin",
        mfaEnforced: true,
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/already exists/i);
    });
  });

  it("resends and revokes pending invitations", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const inv = result.current.invitations[0]!;

    act(() => {
      result.current.resendInvitation(inv.id);
    });

    const refreshed = result.current.invitations.find((i) => i.id === inv.id);
    expect(refreshed?.status).toBe("pending");

    act(() => {
      result.current.revokeInvitation(inv.id);
    });

    const revoked = result.current.invitations.find((i) => i.id === inv.id);
    expect(revoked?.status).toBe("revoked");
  });

  it("updates staff member profile and credentials", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const salesMember = result.current.members.find((m) => m.role === "sales")!;

    act(() => {
      const res = result.current.updateStaffMember(salesMember.id, {
        fullName: "Zainab Malik-Khan",
        department: "Global Key Accounts",
      });
      expect(res.success).toBe(true);
    });

    const updated = result.current.getMemberById(salesMember.id);
    expect(updated?.fullName).toBe("Zainab Malik-Khan");
    expect(updated?.department).toBe("Global Key Accounts");
  });

  it("enforces safety safeguard preventing demoting or suspending the primary owner", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const ownerMember = result.current.members.find((m) => m.role === "owner")!;

    // Attempt to demote owner to viewer
    act(() => {
      const res = result.current.updateStaffMember(ownerMember.id, {
        role: "viewer",
      });
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/primary Managing Director/i);
    });

    // Attempt to suspend owner
    act(() => {
      const res = result.current.toggleStaffActive(ownerMember.id);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Cannot deactivate/i);
    });

    // Attempt to delete owner
    act(() => {
      const res = result.current.deleteStaffMember(ownerMember.id);
      expect(res.success).toBe(false);
      expect(res.error).toMatch(/Cannot delete/i);
    });
  });

  it("toggles staff active status for non-owner members", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const viewer = result.current.members.find((m) => m.role === "viewer")!;
    expect(viewer.isActive).toBe(true);

    act(() => {
      const res = result.current.toggleStaffActive(viewer.id);
      expect(res.success).toBe(true);
    });

    const suspended = result.current.getMemberById(viewer.id);
    expect(suspended?.isActive).toBe(false);

    // Reactivate
    act(() => {
      result.current.toggleStaffActive(viewer.id);
    });
    const reactivated = result.current.getMemberById(viewer.id);
    expect(reactivated?.isActive).toBe(true);
  });

  it("toggles MFA enforcement and calculates aggregate counts", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const contentEditor = result.current.members.find(
      (m) => m.role === "content_editor"
    )!;
    expect(contentEditor.mfaEnforced).toBe(false);

    act(() => {
      result.current.toggleMfaEnforced(contentEditor.id);
    });

    const updated = result.current.getMemberById(contentEditor.id);
    expect(updated?.mfaEnforced).toBe(true);
    expect(result.current.mfaEnforcedCount).toBe(6);
  });

  it("deletes a non-owner staff member cleanly", () => {
    const { result } = renderHook(() => useAdminTeamStore());

    const viewer = result.current.members.find((m) => m.role === "viewer")!;

    act(() => {
      const res = result.current.deleteStaffMember(viewer.id);
      expect(res.success).toBe(true);
    });

    expect(result.current.members.length).toBe(5);
    expect(result.current.getMemberById(viewer.id)).toBeUndefined();
  });

  it("synchronizes across multiple hook instances and restores factory baseline", () => {
    const { result: hook1 } = renderHook(() => useAdminTeamStore());
    const { result: hook2 } = renderHook(() => useAdminTeamStore());

    act(() => {
      hook1.current.inviteStaff({
        fullName: "Test Shared Member",
        email: "shared@wranglersurgical.com",
        department: "QA",
        role: "admin",
        mfaEnforced: true,
      });
    });

    expect(hook2.current.invitations.length).toBe(2);

    // Reset baseline
    act(() => {
      hook1.current.resetToInitialTeam();
    });

    expect(hook1.current.members.length).toBe(6);
    expect(hook2.current.members.length).toBe(6);
    expect(hook2.current.invitations.length).toBe(1);
  });
});
