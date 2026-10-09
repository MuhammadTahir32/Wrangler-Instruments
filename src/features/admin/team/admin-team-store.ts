/**
 * Admin Team & RBAC Permissions Reactive Store
 * Wrangler Surgical Instruments · P6-10
 * Matches Migration 20261007000006_auth_roles_permissions.sql
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useEffect } from "react";
import {
  StaffRoleName,
  ROLE_TITLES,
  ROLE_PERMISSIONS_MAP,
} from "../auth/admin-auth-store";

export const ADMIN_TEAM_STORAGE_KEY = "wrangler_staff_team_v1";

export interface TeamStaffMember {
  id: string;
  email: string;
  fullName: string;
  role: StaffRoleName;
  roleTitle: string;
  department: string;
  isActive: boolean;
  mfaEnforced: boolean;
  mfaEnrolled: boolean;
  avatarUrl?: string;
  lastLoginAt?: string;
  createdAt: string;
}

export interface TeamStaffInvitation {
  id: string;
  email: string;
  fullName: string;
  role: StaffRoleName;
  department: string;
  mfaEnforced: boolean;
  status: "pending" | "accepted" | "revoked";
  invitedAt: string;
  expiresAt: string;
}

export interface TeamState {
  members: TeamStaffMember[];
  invitations: TeamStaffInvitation[];
}

export function createInitialTeamState(): TeamState {
  return {
    members: [
      {
        id: "staff-vance-001",
        email: "a.vance@wranglersurgical.com",
        fullName: "Dr. Alistair Vance",
        role: "owner",
        roleTitle: ROLE_TITLES.owner,
        department: "Executive Directorate",
        isActive: true,
        mfaEnforced: true,
        mfaEnrolled: true,
        avatarUrl: "/staff/alistair-vance.webp",
        lastLoginAt: "2026-10-09T22:30:00Z",
        createdAt: "2024-01-01T00:00:00Z",
      },
      {
        id: "staff-qureshi-002",
        email: "f.qureshi@wranglersurgical.com",
        fullName: "Farooq Ahmad Qureshi",
        role: "admin",
        roleTitle: ROLE_TITLES.admin,
        department: "Factory Operations — Sialkot",
        isActive: true,
        mfaEnforced: true,
        mfaEnrolled: true,
        avatarUrl: "/staff/farooq-qureshi.webp",
        lastLoginAt: "2026-10-09T18:15:00Z",
        createdAt: "2024-02-15T00:00:00Z",
      },
      {
        id: "staff-malik-003",
        email: "z.malik@wranglersurgical.com",
        fullName: "Zainab Malik",
        role: "sales",
        roleTitle: ROLE_TITLES.sales,
        department: "Export Sales & Quotations",
        isActive: true,
        mfaEnforced: true,
        mfaEnrolled: true,
        avatarUrl: "/staff/zainab-malik.webp",
        lastLoginAt: "2026-10-09T21:45:00Z",
        createdAt: "2024-03-01T00:00:00Z",
      },
      {
        id: "staff-mehmood-004",
        email: "t.mehmood@wranglersurgical.com",
        fullName: "Engr. Tariq Mehmood",
        role: "catalog_manager",
        roleTitle: ROLE_TITLES.catalog_manager,
        department: "Metallurgy & Clinical QA",
        isActive: true,
        mfaEnforced: true,
        mfaEnrolled: true,
        avatarUrl: "/staff/tariq-mehmood.webp",
        lastLoginAt: "2026-10-08T16:20:00Z",
        createdAt: "2024-03-15T00:00:00Z",
      },
      {
        id: "staff-noor-005",
        email: "a.noor@wranglersurgical.com",
        fullName: "Ayesha Noor",
        role: "content_editor",
        roleTitle: ROLE_TITLES.content_editor,
        department: "Clinical Publications & Media",
        isActive: true,
        mfaEnforced: false,
        mfaEnrolled: false,
        avatarUrl: "/staff/ayesha-noor.webp",
        lastLoginAt: "2026-10-07T11:00:00Z",
        createdAt: "2024-04-10T00:00:00Z",
      },
      {
        id: "staff-rossi-006",
        email: "e.rossi@bsigroup-audit.com",
        fullName: "Dr. Elena Rossi",
        role: "viewer",
        roleTitle: ROLE_TITLES.viewer,
        department: "External Regulatory Notified Body Audit",
        isActive: true,
        mfaEnforced: true,
        mfaEnrolled: true,
        avatarUrl: "/staff/elena-rossi.webp",
        lastLoginAt: "2026-10-05T09:30:00Z",
        createdAt: "2024-05-01T00:00:00Z",
      },
    ],
    invitations: [
      {
        id: "inv-khalil-001",
        email: "b.khalil@wranglersurgical.com",
        fullName: "Dr. Babar Khalil",
        role: "sales",
        department: "Regional Hospital Tenders",
        mfaEnforced: true,
        status: "pending",
        invitedAt: "2026-10-08T10:00:00Z",
        expiresAt: "2026-10-15T10:00:00Z",
      },
    ],
  };
}

export function loadTeamStateFromStorage(): TeamState {
  if (typeof window === "undefined") {
    return createInitialTeamState();
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_TEAM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TeamState>;
      const initial = createInitialTeamState();
      return {
        members: parsed.members && parsed.members.length > 0 ? parsed.members : initial.members,
        invitations: parsed.invitations || initial.invitations,
      };
    }
  } catch (err) {
    console.error("Failed to load team state from localStorage:", err);
  }
  return createInitialTeamState();
}

export function saveTeamStateToStorage(state: TeamState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_TEAM_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("Failed to save team state to localStorage:", err);
  }
}

// Global subscriber set to sync multiple hook instances
const teamStoreListeners = new Set<(s: TeamState) => void>();

export interface InviteStaffInput {
  email: string;
  fullName: string;
  role: StaffRoleName;
  department: string;
  mfaEnforced: boolean;
}

export interface UpdateStaffInput {
  fullName?: string;
  role?: StaffRoleName;
  department?: string;
  isActive?: boolean;
  mfaEnforced?: boolean;
}

export interface UseAdminTeamStoreReturn {
  members: TeamStaffMember[];
  invitations: TeamStaffInvitation[];
  getMemberById: (id: string) => TeamStaffMember | undefined;
  inviteStaff: (input: InviteStaffInput) => { success: boolean; error?: string; invitation?: TeamStaffInvitation };
  resendInvitation: (invitationId: string) => void;
  revokeInvitation: (invitationId: string) => void;
  updateStaffMember: (id: string, input: UpdateStaffInput) => { success: boolean; error?: string };
  toggleStaffActive: (id: string) => { success: boolean; error?: string };
  toggleMfaEnforced: (id: string) => void;
  deleteStaffMember: (id: string) => { success: boolean; error?: string };
  resetToInitialTeam: () => void;
  activeCount: number;
  mfaEnforcedCount: number;
}

export function useAdminTeamStore(): UseAdminTeamStoreReturn {
  const [teamState, setTeamState] = useState<TeamState>(loadTeamStateFromStorage);

  useEffect(() => {
    teamStoreListeners.add(setTeamState);
    return () => {
      teamStoreListeners.delete(setTeamState);
    };
  }, []);

  const persist = useCallback((updated: TeamState) => {
    saveTeamStateToStorage(updated);
    setTeamState(updated);
    teamStoreListeners.forEach((listener) => listener(updated));
  }, []);

  const getMemberById = useCallback(
    (id: string): TeamStaffMember | undefined => {
      return teamState.members.find((m) => m.id === id);
    },
    [teamState.members]
  );

  const inviteStaff = useCallback(
    (input: InviteStaffInput): { success: boolean; error?: string; invitation?: TeamStaffInvitation } => {
      const cleanEmail = input.email.trim().toLowerCase();

      // Check if email already exists among members
      const current = loadTeamStateFromStorage();
      if (current.members.some((m) => m.email.toLowerCase() === cleanEmail)) {
        return { success: false, error: "A staff member with this institutional email already exists." };
      }

      // Check if pending invitation already exists
      if (
        current.invitations.some(
          (inv) => inv.email.toLowerCase() === cleanEmail && inv.status === "pending"
        )
      ) {
        return { success: false, error: "An active invitation has already been dispatched to this email." };
      }

      const now = new Date();
      const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 days

      const newInvitation: TeamStaffInvitation = {
        id: `inv-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        email: cleanEmail,
        fullName: input.fullName.trim(),
        role: input.role,
        department: input.department.trim() || "Operations",
        mfaEnforced: input.mfaEnforced,
        status: "pending",
        invitedAt: now.toISOString(),
        expiresAt: expires.toISOString(),
      };

      const updated: TeamState = {
        ...current,
        invitations: [newInvitation, ...current.invitations],
      };

      persist(updated);
      return { success: true, invitation: newInvitation };
    },
    [persist]
  );

  const resendInvitation = useCallback(
    (invitationId: string) => {
      const current = loadTeamStateFromStorage();
      const now = new Date();
      const expires = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

      const updated: TeamState = {
        ...current,
        invitations: current.invitations.map((inv) =>
          inv.id === invitationId
            ? { ...inv, invitedAt: now.toISOString(), expiresAt: expires.toISOString(), status: "pending" }
            : inv
        ),
      };
      persist(updated);
    },
    [persist]
  );

  const revokeInvitation = useCallback(
    (invitationId: string) => {
      const current = loadTeamStateFromStorage();
      const updated: TeamState = {
        ...current,
        invitations: current.invitations.map((inv) =>
          inv.id === invitationId ? { ...inv, status: "revoked" } : inv
        ),
      };
      persist(updated);
    },
    [persist]
  );

  const updateStaffMember = useCallback(
    (id: string, input: UpdateStaffInput): { success: boolean; error?: string } => {
      const current = loadTeamStateFromStorage();
      const target = current.members.find((m) => m.id === id);
      if (!target) return { success: false, error: "Staff member not found." };

      // Safeguard: Do not permit changing role of the last active owner
      if (target.role === "owner" && input.role && input.role !== "owner") {
        const activeOwners = current.members.filter((m) => m.role === "owner" && m.isActive);
        if (activeOwners.length <= 1) {
          return {
            success: false,
            error: "Cannot change the role of the primary Managing Director (at least one active Owner is required).",
          };
        }
      }

      // Safeguard: Do not permit suspending the last active owner
      if (target.role === "owner" && input.isActive === false) {
        const activeOwners = current.members.filter((m) => m.role === "owner" && m.isActive);
        if (activeOwners.length <= 1) {
          return {
            success: false,
            error: "Cannot suspend the primary Managing Director (at least one active Owner is required).",
          };
        }
      }

      const newRole = input.role || target.role;

      const updated: TeamState = {
        ...current,
        members: current.members.map((m) => {
          if (m.id !== id) return m;
          return {
            ...m,
            fullName: input.fullName?.trim() || m.fullName,
            role: newRole,
            roleTitle: ROLE_TITLES[newRole],
            department: input.department?.trim() || m.department,
            isActive: input.isActive !== undefined ? input.isActive : m.isActive,
            mfaEnforced: input.mfaEnforced !== undefined ? input.mfaEnforced : m.mfaEnforced,
          };
        }),
      };

      persist(updated);
      return { success: true };
    },
    [persist]
  );

  const toggleStaffActive = useCallback(
    (id: string): { success: boolean; error?: string } => {
      const current = loadTeamStateFromStorage();
      const target = current.members.find((m) => m.id === id);
      if (!target) return { success: false, error: "Staff member not found." };

      // Safeguard: Cannot deactivate last active owner
      if (target.role === "owner" && target.isActive) {
        const activeOwners = current.members.filter((m) => m.role === "owner" && m.isActive);
        if (activeOwners.length <= 1) {
          return {
            success: false,
            error: "Cannot deactivate the primary Managing Director (at least one active Owner is required).",
          };
        }
      }

      const updated: TeamState = {
        ...current,
        members: current.members.map((m) =>
          m.id === id ? { ...m, isActive: !m.isActive } : m
        ),
      };

      persist(updated);
      return { success: true };
    },
    [persist]
  );

  const toggleMfaEnforced = useCallback(
    (id: string) => {
      const current = loadTeamStateFromStorage();
      const updated: TeamState = {
        ...current,
        members: current.members.map((m) =>
          m.id === id ? { ...m, mfaEnforced: !m.mfaEnforced } : m
        ),
      };
      persist(updated);
    },
    [persist]
  );

  const deleteStaffMember = useCallback(
    (id: string): { success: boolean; error?: string } => {
      const current = loadTeamStateFromStorage();
      const target = current.members.find((m) => m.id === id);
      if (!target) return { success: false, error: "Staff member not found." };

      if (target.role === "owner") {
        const activeOwners = current.members.filter((m) => m.role === "owner");
        if (activeOwners.length <= 1) {
          return {
            success: false,
            error: "Cannot delete the primary Managing Director (at least one Owner account is required).",
          };
        }
      }

      const updated: TeamState = {
        ...current,
        members: current.members.filter((m) => m.id !== id),
      };

      persist(updated);
      return { success: true };
    },
    [persist]
  );

  const resetToInitialTeam = useCallback(() => {
    const initial = createInitialTeamState();
    persist(initial);
  }, [persist]);

  const activeCount = teamState.members.filter((m) => m.isActive).length;
  const mfaEnforcedCount = teamState.members.filter((m) => m.mfaEnforced).length;

  return {
    members: teamState.members,
    invitations: teamState.invitations,
    getMemberById,
    inviteStaff,
    resendInvitation,
    revokeInvitation,
    updateStaffMember,
    toggleStaffActive,
    toggleMfaEnforced,
    deleteStaffMember,
    resetToInitialTeam,
    activeCount,
    mfaEnforcedCount,
  };
}

export { ROLE_PERMISSIONS_MAP, ROLE_TITLES, type StaffRoleName };
