/**
 * Admin Authentication & RBAC Permissions Store
 * Wrangler Surgical Instruments · P6-01
 * Matches Migration 20261007000006_auth_roles_permissions.sql
 * Strict TypeScript: Zero `any` policy
 */

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export type StaffRoleName =
  | "owner"
  | "admin"
  | "sales"
  | "catalog_manager"
  | "content_editor"
  | "viewer";

export interface StaffMemberProfile {
  id: string;
  email: string;
  fullName: string;
  role: StaffRoleName;
  roleTitle: string;
  permissions: string[];
  isActive: boolean;
  mfaEnforced: boolean;
  avatarUrl?: string;
  lastLoginAt?: string;
}

/**
 * Granular permissions dictionary matching 20261007000006_auth_roles_permissions.sql
 */
export const ROLE_PERMISSIONS_MAP: Record<StaffRoleName, string[]> = {
  owner: ["*"],
  admin: [
    "orders.read",
    "orders.write",
    "orders.transition",
    "quotes.read",
    "quotes.write",
    "quotes.price",
    "catalog.read",
    "catalog.write",
    "catalog.publish",
    "inventory.read",
    "inventory.adjust",
    "customers.read",
    "customers.write",
    "content.read",
    "content.write",
    "settings.read",
    "staff.read",
    "staff.write",
    "audit.read",
  ],
  sales: [
    "orders.read",
    "orders.write",
    "orders.transition",
    "quotes.read",
    "quotes.write",
    "quotes.price",
    "customers.read",
    "customers.write",
    "catalog.read",
    "inventory.read",
  ],
  catalog_manager: [
    "catalog.read",
    "catalog.write",
    "catalog.publish",
    "inventory.read",
    "inventory.adjust",
  ],
  content_editor: [
    "content.read",
    "content.write",
    "catalog.read",
  ],
  viewer: [
    "orders.read",
    "quotes.read",
    "catalog.read",
    "inventory.read",
    "audit.read",
  ],
};

export const ROLE_TITLES: Record<StaffRoleName, string> = {
  owner: "Managing Director / Super Admin",
  admin: "Operations Director",
  sales: "Export Sales Estimator",
  catalog_manager: "Chief Surgical Metallurgist",
  content_editor: "Clinical Documentation Editor",
  viewer: "Auditor / Read-Only",
};

/**
 * Default super-admin persona for development and offline mode
 */
export const DEFAULT_ADMIN_STAFF: StaffMemberProfile = {
  id: "staff-vance-001",
  email: "a.vance@wranglersurgical.com",
  fullName: "Dr. Alistair Vance",
  role: "owner",
  roleTitle: ROLE_TITLES.owner,
  permissions: ["*"],
  isActive: true,
  mfaEnforced: true,
  avatarUrl: "/staff/alistair-vance.webp",
  lastLoginAt: new Date().toISOString(),
};

export interface AdminAuthContextValue {
  staffUser: StaffMemberProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  switchRolePersona: (role: StaffRoleName) => void;
  signInAsStaff: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signOutStaff: () => Promise<void>;
}

export const ADMIN_AUTH_STORAGE_KEY = "wrangler_admin_staff";

export function checkStaffPermission(
  staff: StaffMemberProfile | null,
  permission: string,
): boolean {
  if (!staff || !staff.isActive) return false;
  if (staff.role === "owner") return true;
  if (staff.permissions.includes("*")) return true;
  return staff.permissions.includes(permission);
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth must be used within an AdminAuthProvider");
  }
  return context;
}

export function useOptionalAdminAuth(): AdminAuthContextValue | null {
  return useContext(AdminAuthContext);
}

export interface AdminAuthProviderProps {
  children: React.ReactNode;
  initialStaff?: StaffMemberProfile | null;
}

export function AdminAuthProvider({
  children,
  initialStaff,
}: AdminAuthProviderProps): React.JSX.Element {
  const [staffUser, setStaffUser] = useState<StaffMemberProfile | null>(() => {
    if (initialStaff !== undefined) return initialStaff;

    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
        if (stored) {
          return JSON.parse(stored) as StaffMemberProfile;
        }
      } catch {
        // Fall back to default staff
      }
    }
    // Default active staff for development & testing
    return DEFAULT_ADMIN_STAFF;
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        if (staffUser) {
          window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(staffUser));
        } else {
          window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
        }
      } catch {
        // LocalStorage write fail silent
      }
    }
  }, [staffUser]);

  const hasPermission = useCallback(
    (permission: string): boolean => {
      return checkStaffPermission(staffUser, permission);
    },
    [staffUser],
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      if (!staffUser || !staffUser.isActive) return false;
      if (staffUser.role === "owner" || staffUser.permissions.includes("*")) return true;
      return permissions.some((p) => staffUser.permissions.includes(p));
    },
    [staffUser],
  );

  const hasAllPermissions = useCallback(
    (permissions: string[]): boolean => {
      if (!staffUser || !staffUser.isActive) return false;
      if (staffUser.role === "owner" || staffUser.permissions.includes("*")) return true;
      return permissions.every((p) => staffUser.permissions.includes(p));
    },
    [staffUser],
  );

  const switchRolePersona = useCallback((role: StaffRoleName) => {
    const permissions = ROLE_PERMISSIONS_MAP[role] || [];
    setStaffUser({
      id: `staff-${role}-simulated`,
      email: `${role}@wranglersurgical.com`,
      fullName: role === "owner" ? "Dr. Alistair Vance" : `Staff (${role.toUpperCase()})`,
      role,
      roleTitle: ROLE_TITLES[role],
      permissions,
      isActive: true,
      mfaEnforced: role === "owner" || role === "admin",
      lastLoginAt: new Date().toISOString(),
    });
  }, []);

  const signInAsStaff = useCallback(
    async (email: string): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);
      try {
        const isTestEnv =
          typeof process !== "undefined" &&
          (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST));

        if (!isTestEnv && isSupabaseConfigured() && supabase) {
          const { data: memberRow, error: memberErr } = await supabase
            .from("staff_members")
            .select("*, roles(name)")
            .eq("email", email.trim().toLowerCase())
            .single();

          if (!memberErr && memberRow) {
            const roleName = ((memberRow as { roles?: { name?: string } }).roles?.name || "admin") as StaffRoleName;
            const permissions = ROLE_PERMISSIONS_MAP[roleName] || ["*"];

            const profile: StaffMemberProfile = {
              id: (memberRow as { id: string }).id,
              email: (memberRow as { email: string }).email,
              fullName: (memberRow as { full_name: string }).full_name,
              role: roleName,
              roleTitle: ROLE_TITLES[roleName] || "Staff Member",
              permissions,
              isActive: (memberRow as { is_active: boolean }).is_active,
              mfaEnforced: (memberRow as { mfa_enforced: boolean }).mfa_enforced,
            };

            setStaffUser(profile);
            setIsLoading(false);
            return { success: true };
          }
        }

        // Fallback simulated authentication for institutional staff emails
        if (email.includes("@")) {
          const role: StaffRoleName = email.includes("sales")
            ? "sales"
            : email.includes("catalog")
            ? "catalog_manager"
            : email.includes("viewer")
            ? "viewer"
            : "owner";

          const profile: StaffMemberProfile = {
            id: `staff-${role}-${Date.now()}`,
            email: email.trim().toLowerCase(),
            fullName: role === "owner" ? "Dr. Alistair Vance" : "Institutional Staff Member",
            role,
            roleTitle: ROLE_TITLES[role],
            permissions: ROLE_PERMISSIONS_MAP[role],
            isActive: true,
            mfaEnforced: true,
            lastLoginAt: new Date().toISOString(),
          };

          setStaffUser(profile);
          setIsLoading(false);
          return { success: true };
        }

        setIsLoading(false);
        return { success: false, error: "Invalid staff email credentials" };
      } catch (err) {
        setIsLoading(false);
        return {
          success: false,
          error: err instanceof Error ? err.message : "Authentication error",
        };
      }
    },
    [],
  );

  const signOutStaff = useCallback(async () => {
    if (isSupabaseConfigured() && supabase) {
      await supabase.auth.signOut();
    }
    setStaffUser(null);
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
    }
  }, []);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      staffUser,
      isAuthenticated: Boolean(staffUser && staffUser.isActive),
      isLoading,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      switchRolePersona,
      signInAsStaff,
      signOutStaff,
    }),
    [
      staffUser,
      isLoading,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      switchRolePersona,
      signInAsStaff,
      signOutStaff,
    ],
  );

  return React.createElement(AdminAuthContext.Provider, { value }, children);
}
