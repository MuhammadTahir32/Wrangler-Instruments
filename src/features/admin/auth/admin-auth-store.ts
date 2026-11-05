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
  switchRolePersona: (role: StaffRoleName, overrideIsTest?: boolean) => void;
  signInAsStaff: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  signOutStaff: () => Promise<void>;
}

export const ADMIN_AUTH_STORAGE_KEY = "wrangler_admin_staff";

/**
 * Checks whether client storage contains an active Supabase authentication token session.
 * Defends against manual localStorage spoofing of unverified admin profiles (VULN-03).
 */
export function hasSupabaseAuthSessionInStorage(): boolean {
  if (typeof window === "undefined") return false;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith("sb-") && key.endsWith("-auth-token")) {
        const val = window.localStorage.getItem(key);
        if (val && (val.includes("access_token") || val.includes("user"))) {
          return true;
        }
      }
    }
  } catch {
    return false;
  }
  return false;
}

/**
 * Resolves initial staff session defensively (SEC-04 / CWE-306 & VULN-03).
 * Unauthenticated users in production default strictly to null.
 * Mock super-admin persona is restricted strictly to automated test runners (VITEST).
 * Stored localStorage sessions require companion Supabase auth credentials in production.
 */
export function getInitialStaffUser(
  initialStaff?: StaffMemberProfile | null,
  overrideIsTest?: boolean,
  requireSupabaseAuth?: boolean,
): StaffMemberProfile | null {
  if (initialStaff !== undefined) return initialStaff;

  const isTestRunner =
    overrideIsTest !== undefined
      ? overrideIsTest
      : typeof process !== "undefined" &&
        (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

  if (typeof window !== "undefined") {
    try {
      const stored = window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as StaffMemberProfile;
        if (parsed && typeof parsed === "object" && parsed.id && parsed.email) {
          // In production or when requireSupabaseAuth is asserted, require an authentic
          // companion Supabase token in storage to prevent unauthorized localStorage spoofing (VULN-03).
          const mustValidateToken =
            requireSupabaseAuth !== undefined
              ? requireSupabaseAuth
              : !isTestRunner && isSupabaseConfigured();

          if (mustValidateToken && !hasSupabaseAuthSessionInStorage()) {
            console.warn(
              "Unverified staff session in localStorage rejected: Missing authentic Supabase credentials (VULN-03).",
            );
            window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
            return null;
          }

          return parsed;
        }
      }
    } catch {
      // Fall back
    }
  }

  // In automated test runners, default to mock staff so existing component test harnesses pass
  if (isTestRunner) {
    return DEFAULT_ADMIN_STAFF;
  }

  // In production / browser runtime, default strictly to null to enforce authentication (CWE-306)
  return null;
}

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
  const [staffUser, setStaffUser] = useState<StaffMemberProfile | null>(() =>
    getInitialStaffUser(initialStaff),
  );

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

  // Mount verification & real-time auth state subscription (VULN-03)
  useEffect(() => {
    let isMounted = true;

    const isTestRunner =
      typeof process !== "undefined" &&
      (Boolean(process.env.VITEST) || process.env.NODE_ENV === "test");

    if (isTestRunner) return;

    if (isSupabaseConfigured() && supabase) {
      // 1. Verify active cryptographic Supabase session integrity on mount (VULN-03)
      supabase.auth
        .getSession()
        .then(({ data: { session }, error }) => {
          if (!isMounted) return;
          if (error || !session || !session.user) {
            if (staffUser) {
              console.warn(
                "Session integrity failure: No active Supabase token found. Purging unverified staff session (VULN-03).",
              );
              setStaffUser(null);
              if (typeof window !== "undefined") {
                window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
              }
            }
          } else if (staffUser && staffUser.id !== session.user.id) {
            console.warn(
              "Session user mismatch: Synchronizing staff profile with active token (VULN-03).",
            );
            setStaffUser(null);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
            }
          }
        })
        .catch(() => {
          if (isMounted) {
            setStaffUser(null);
            if (typeof window !== "undefined") {
              window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
            }
          }
        });

      // 2. Real-time subscription to auth state changes (sign-out, token refresh, user update)
      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        if (!isMounted) return;
        if (event === "SIGNED_OUT" || !session) {
          setStaffUser(null);
          if (typeof window !== "undefined") {
            window.localStorage.removeItem(ADMIN_AUTH_STORAGE_KEY);
          }
        }
      });

      return () => {
        isMounted = false;
        subscription.unsubscribe();
      };
    }
  }, []);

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

  const switchRolePersona = useCallback(
    (role: StaffRoleName, overrideIsTest?: boolean) => {
      const isDevOrTest =
        overrideIsTest !== undefined
          ? overrideIsTest
          : (typeof import.meta !== "undefined" &&
              import.meta.env &&
              (import.meta.env.DEV || import.meta.env.MODE === "development")) ||
            (typeof process !== "undefined" &&
              (process.env.NODE_ENV === "development" ||
                process.env.NODE_ENV === "test" ||
                Boolean(process.env.VITEST)));

      if (!isDevOrTest) {
        console.warn(
          "Privilege escalation blocked: Role persona switching is strictly disabled in production (VULN-02).",
        );
        return;
      }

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
    },
    [],
  );

  const signInAsStaff = useCallback(
    async (email: string, password?: string): Promise<{ success: boolean; error?: string }> => {
      setIsLoading(true);
      try {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail) {
          setIsLoading(false);
          return {
            success: false,
            error: "Please enter your institutional staff email address.",
          };
        }

        const isTestEnv =
          typeof process !== "undefined" &&
          (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST));

        // When Supabase is configured in non-test runtime, authenticate with password (SEC-04 / CWE-306)
        if (!isTestEnv && isSupabaseConfigured() && supabase) {
          if (!password) {
            setIsLoading(false);
            return {
              success: false,
              error: "Please enter your password / access key.",
            };
          }

          // Step 1: Authenticate with Supabase Auth (verifies credentials securely)
          const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

          if (authErr || !authData.user) {
            setIsLoading(false);
            return {
              success: false,
              error: authErr?.message || "Invalid credentials.",
            };
          }

          // Step 2: Verify caller is an active staff member in staff_members
          const { data: memberRow, error: memberErr } = await supabase
            .from("staff_members")
            .select("*, roles(name)")
            .eq("id", authData.user.id)
            .single();

          if (memberErr || !memberRow || !(memberRow as { is_active: boolean }).is_active) {
            await supabase.auth.signOut();
            setIsLoading(false);
            return {
              success: false,
              error: "Account is not authorized or active for administrative access.",
            };
          }

          const roleName = ((memberRow as { roles?: { name?: string } }).roles?.name ||
            "viewer") as StaffRoleName;
          const permissions = ROLE_PERMISSIONS_MAP[roleName] || [];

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

        // Test runner behavior: allow simulated personas for test suites
        if (isTestEnv) {
          if (cleanEmail.includes("@")) {
            const role: StaffRoleName = cleanEmail.includes("sales")
              ? "sales"
              : cleanEmail.includes("catalog")
              ? "catalog_manager"
              : cleanEmail.includes("viewer")
              ? "viewer"
              : "owner";

            const profile: StaffMemberProfile = {
              id: `staff-${role}-${Date.now()}`,
              email: cleanEmail,
              fullName: role === "owner" ? "Dr. Alistair Vance" : "Institutional Staff Member",
              role,
              roleTitle: ROLE_TITLES[role],
              permissions: ROLE_PERMISSIONS_MAP[role] || ["*"],
              isActive: true,
              mfaEnforced: true,
              lastLoginAt: new Date().toISOString(),
            };

            setStaffUser(profile);
            setIsLoading(false);
            return { success: true };
          }
        }

        setIsLoading(false);
        return {
          success: false,
          error: "Authentication service unavailable or invalid credentials.",
        };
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
