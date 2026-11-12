/**
 * Admin Authentication & Navigation RBAC Unit Tests
 * Wrangler Surgical Instruments · P6-01
 * Matches Migration 20261007000006_auth_roles_permissions.sql
 * Strict TypeScript: Zero `any` policy
 */

import { describe, it, expect } from "vitest";
import React from "react";
import { renderHook, act } from "@testing-library/react";
import {
  checkStaffPermission,
  ROLE_PERMISSIONS_MAP,
  ROLE_TITLES,
  DEFAULT_ADMIN_STAFF,
  getInitialStaffUser,
  hasSupabaseAuthSessionInStorage,
  ADMIN_AUTH_STORAGE_KEY,
  AdminAuthProvider,
  useAdminAuth,
  type StaffMemberProfile,
  type StaffRoleName,
} from "@/features/admin/auth/admin-auth-store";
import {
  ADMIN_NAV_SECTIONS,
  filterAdminNavSections,
} from "@/features/admin/navigation/admin-nav-config";

describe("Admin RBAC & Auth Store (P6-01)", () => {
  describe("ROLE_PERMISSIONS_MAP & Titles", () => {
    it("defines all 6 institutional staff roles matching Migration 06", () => {
      const roles: StaffRoleName[] = [
        "owner",
        "admin",
        "sales",
        "catalog_manager",
        "content_editor",
        "viewer",
      ];

      for (const role of roles) {
        expect(ROLE_PERMISSIONS_MAP[role]).toBeDefined();
        expect(Array.isArray(ROLE_PERMISSIONS_MAP[role])).toBe(true);
        expect(ROLE_TITLES[role]).toBeDefined();
        expect(ROLE_TITLES[role].length).toBeGreaterThan(0);
      }
    });

    it("gives owner wildcard permission", () => {
      expect(ROLE_PERMISSIONS_MAP.owner).toEqual(["*"]);
    });

    it("restricts sales role from modifying system settings or managing staff", () => {
      const salesPerms = ROLE_PERMISSIONS_MAP.sales;
      expect(salesPerms).toContain("quotes.read");
      expect(salesPerms).toContain("quotes.price");
      expect(salesPerms).toContain("orders.read");
      expect(salesPerms).not.toContain("settings.write");
      expect(salesPerms).not.toContain("staff.write");
    });

    it("restricts viewer role to read-only capabilities", () => {
      const viewerPerms = ROLE_PERMISSIONS_MAP.viewer;
      expect(viewerPerms).toContain("orders.read");
      expect(viewerPerms).toContain("quotes.read");
      expect(viewerPerms).toContain("catalog.read");
      expect(viewerPerms.some((p) => p.endsWith(".write"))).toBe(false);
      expect(viewerPerms.some((p) => p.endsWith(".adjust"))).toBe(false);
    });
  });

  describe("checkStaffPermission()", () => {
    it("returns true for any permission when staff has owner role", () => {
      expect(checkStaffPermission(DEFAULT_ADMIN_STAFF, "any.arbitrary.permission")).toBe(true);
      expect(checkStaffPermission(DEFAULT_ADMIN_STAFF, "settings.destructive.wipe")).toBe(true);
    });

    it("returns false when staff is null or inactive", () => {
      expect(checkStaffPermission(null, "quotes.read")).toBe(false);

      const inactiveStaff: StaffMemberProfile = {
        ...DEFAULT_ADMIN_STAFF,
        isActive: false,
      };
      expect(checkStaffPermission(inactiveStaff, "quotes.read")).toBe(false);
    });

    it("checks explicit permissions for non-owner roles", () => {
      const salesStaff: StaffMemberProfile = {
        id: "staff-sales-10",
        email: "sales@wranglersurgical.com",
        fullName: "Tariq Mahmood",
        role: "sales",
        roleTitle: ROLE_TITLES.sales,
        permissions: ROLE_PERMISSIONS_MAP.sales,
        isActive: true,
        mfaEnforced: false,
      };

      expect(checkStaffPermission(salesStaff, "quotes.read")).toBe(true);
      expect(checkStaffPermission(salesStaff, "quotes.price")).toBe(true);
      expect(checkStaffPermission(salesStaff, "orders.transition")).toBe(true);
      expect(checkStaffPermission(salesStaff, "settings.read")).toBe(false);
      expect(checkStaffPermission(salesStaff, "staff.write")).toBe(false);
    });
  });

  describe("filterAdminNavSections()", () => {
    it("returns all navigation sections and items for owner", () => {
      const filtered = filterAdminNavSections(ADMIN_NAV_SECTIONS, DEFAULT_ADMIN_STAFF);
      expect(filtered.length).toBe(ADMIN_NAV_SECTIONS.length);

      const totalItemsOriginal = ADMIN_NAV_SECTIONS.reduce((sum, s) => sum + s.items.length, 0);
      const totalItemsFiltered = filtered.reduce((sum, s) => sum + s.items.length, 0);
      expect(totalItemsFiltered).toBe(totalItemsOriginal);
    });

    it("filters out settings and team sections for viewer or sales staff", () => {
      const viewerStaff: StaffMemberProfile = {
        id: "staff-view-01",
        email: "auditor@wranglersurgical.com",
        fullName: "External Quality Auditor",
        role: "viewer",
        roleTitle: ROLE_TITLES.viewer,
        permissions: ROLE_PERMISSIONS_MAP.viewer,
        isActive: true,
        mfaEnforced: false,
      };

      const filtered = filterAdminNavSections(ADMIN_NAV_SECTIONS, viewerStaff);
      
      // Viewer does NOT have settings.read or staff.read
      const allItemHrefs = filtered.flatMap((s) => s.items.map((i) => i.href));
      expect(allItemHrefs).toContain("/admin/quotes");
      expect(allItemHrefs).toContain("/admin/orders");
      expect(allItemHrefs).toContain("/admin/products");
      expect(allItemHrefs).not.toContain("/admin/settings");
      expect(allItemHrefs).not.toContain("/admin/team");
    });

    it("filters out empty sections if all items in section require missing permissions", () => {
      const customStaff: StaffMemberProfile = {
        id: "staff-custom-01",
        email: "minimal@wranglersurgical.com",
        fullName: "Minimal Staff",
        role: "content_editor",
        roleTitle: ROLE_TITLES.content_editor,
        permissions: ["content.read"],
        isActive: true,
        mfaEnforced: false,
      };

      const filtered = filterAdminNavSections(ADMIN_NAV_SECTIONS, customStaff);
      // Sections with only orders or quotes should be pruned
      const sectionIds = filtered.map((s) => s.id);
      expect(sectionIds).not.toContain("commerce");
    });
  });

  describe("SEC-04: Default Super-Admin Auto-Login & Passwordless Sign-in Bypass Prevention", () => {
    it("defaults to null for unauthenticated visitors in production runtime (CWE-306)", () => {
      window.localStorage.clear();
      // overrideIsTest = false simulates non-test / production browser execution
      const initialUser = getInitialStaffUser(undefined, false);
      expect(initialUser).toBeNull();
    });

    it("defaults to mock staff in automated test runner environment when no explicit state is passed", () => {
      window.localStorage.clear();
      const initialUser = getInitialStaffUser(undefined, true);
      expect(initialUser).not.toBeNull();
      expect(initialUser?.id).toBe(DEFAULT_ADMIN_STAFF.id);
      expect(initialUser?.role).toBe("owner");
    });

    it("respects explicitly passed initialStaff=null regardless of test environment", () => {
      window.localStorage.clear();
      const initialUser = getInitialStaffUser(null, true);
      expect(initialUser).toBeNull();
    });

    it("restores valid session from localStorage in production runtime", () => {
      const testSession: StaffMemberProfile = {
        id: "staff-admin-99",
        email: "ops@wranglersurgical.com",
        fullName: "Operations Director",
        role: "admin",
        roleTitle: ROLE_TITLES.admin,
        permissions: ROLE_PERMISSIONS_MAP.admin,
        isActive: true,
        mfaEnforced: false,
      };
      window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(testSession));
      window.localStorage.setItem("sb-session-auth-token", JSON.stringify({ access_token: "valid-jwt" }));

      const initialUser = getInitialStaffUser(undefined, false);
      expect(initialUser).toEqual(testSession);
      window.localStorage.clear();
    });

    it("safely falls back to null if localStorage contains corrupted or incomplete session data", () => {
      window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, "invalid-json-data{{{");
      expect(getInitialStaffUser(undefined, false)).toBeNull();

      window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify({ notAStaff: true }));
      expect(getInitialStaffUser(undefined, false)).toBeNull();
      window.localStorage.clear();
    });
  });

  describe("VULN-02: Privilege Escalation Prevention via Role Persona Switcher", () => {
    it("permits role persona switching in automated test runner environment", () => {
      const { result } = renderHook(() => useAdminAuth(), {
        wrapper: ({ children }) =>
          React.createElement(
            AdminAuthProvider,
            { initialStaff: { ...DEFAULT_ADMIN_STAFF, role: "viewer" } },
            children,
          ),
      });

      expect(result.current.staffUser?.role).toBe("viewer");
      act(() => {
        result.current.switchRolePersona("sales", true);
      });
      expect(result.current.staffUser?.role).toBe("sales");
      expect(result.current.hasPermission("quotes.read")).toBe(true);
    });

    it("preserves authentic staff identity (fullName, email, ID) during role switching and return to owner", () => {
      const realStaffUser: StaffMemberProfile = {
        id: "real-uuid-38fefbd3",
        email: "wranglerinstruments35@gmail.com",
        fullName: "Wrangler Instruments Admin",
        role: "owner",
        roleTitle: ROLE_TITLES.owner,
        permissions: ["*"],
        isActive: true,
        mfaEnforced: true,
      };

      const { result } = renderHook(() => useAdminAuth(), {
        wrapper: ({ children }) =>
          React.createElement(
            AdminAuthProvider,
            { initialStaff: realStaffUser },
            children,
          ),
      });

      expect(result.current.staffUser?.fullName).toBe("Wrangler Instruments Admin");
      expect(result.current.staffUser?.email).toBe("wranglerinstruments35@gmail.com");

      // Switch to sales
      act(() => {
        result.current.switchRolePersona("sales", true);
      });

      expect(result.current.staffUser?.role).toBe("sales");
      expect(result.current.staffUser?.fullName).toBe("Wrangler Instruments Admin");
      expect(result.current.staffUser?.email).toBe("wranglerinstruments35@gmail.com");
      expect(result.current.staffUser?.id).toBe("real-uuid-38fefbd3");

      // Switch back to owner
      act(() => {
        result.current.switchRolePersona("owner", true);
      });

      expect(result.current.staffUser?.role).toBe("owner");
      // Assert it does NOT change to Dr. Alistair Vance
      expect(result.current.staffUser?.fullName).toBe("Wrangler Instruments Admin");
      expect(result.current.staffUser?.email).toBe("wranglerinstruments35@gmail.com");
      expect(result.current.staffUser?.id).toBe("real-uuid-38fefbd3");
    });

    it("strictly blocks privilege escalation when overrideIsTest is false (production mode)", () => {
      const initialViewer: StaffMemberProfile = {
        ...DEFAULT_ADMIN_STAFF,
        id: "staff-viewer-100",
        role: "viewer",
        permissions: ROLE_PERMISSIONS_MAP.viewer,
      };

      const { result } = renderHook(() => useAdminAuth(), {
        wrapper: ({ children }) =>
          React.createElement(
            AdminAuthProvider,
            { initialStaff: initialViewer },
            children,
          ),
      });

      expect(result.current.staffUser?.role).toBe("viewer");

      // Attempt privilege escalation to super-admin owner in simulated production mode
      act(() => {
        result.current.switchRolePersona("owner", false);
      });

      // Role must NOT have changed! Remains viewer!
      expect(result.current.staffUser?.role).toBe("viewer");
      expect(result.current.staffUser?.permissions).toEqual(ROLE_PERMISSIONS_MAP.viewer);
      expect(result.current.hasPermission("settings.write")).toBe(false);
    });
  });

  describe("VULN-03: LocalStorage Admin Session Spoofing Prevention", () => {
    it("hasSupabaseAuthSessionInStorage detects presence of active supabase token", () => {
      window.localStorage.clear();
      expect(hasSupabaseAuthSessionInStorage()).toBe(false);

      window.localStorage.setItem("unrelated_key", "some_data");
      expect(hasSupabaseAuthSessionInStorage()).toBe(false);

      window.localStorage.setItem("sb-project-auth-token", JSON.stringify({ access_token: "jwt.token" }));
      expect(hasSupabaseAuthSessionInStorage()).toBe(true);
      window.localStorage.clear();
    });

    it("rejects spoofed localStorage session when requireSupabaseAuth is asserted without companion token", () => {
      window.localStorage.clear();
      const spoofedOwner: StaffMemberProfile = {
        id: "attacker-666",
        email: "intruder@evil.com",
        fullName: "Fake Owner",
        role: "owner",
        roleTitle: ROLE_TITLES.owner,
        permissions: ["*"],
        isActive: true,
        mfaEnforced: false,
      };

      // Attacker writes fake owner directly to localStorage
      window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(spoofedOwner));

      // With requireSupabaseAuth=true (production mode), spoofed session must be rejected
      const resolved = getInitialStaffUser(undefined, false, true);
      expect(resolved).toBeNull();

      // Corrupt/spoofed key must be purged from storage
      expect(window.localStorage.getItem(ADMIN_AUTH_STORAGE_KEY)).toBeNull();
      window.localStorage.clear();
    });

    it("accepts valid localStorage session when companion Supabase auth token is present", () => {
      window.localStorage.clear();
      const validAdmin: StaffMemberProfile = {
        id: "staff-valid-01",
        email: "sarah@wranglersurgical.com",
        fullName: "Sarah Jenkins",
        role: "admin",
        roleTitle: ROLE_TITLES.admin,
        permissions: ROLE_PERMISSIONS_MAP.admin,
        isActive: true,
        mfaEnforced: true,
      };

      window.localStorage.setItem(ADMIN_AUTH_STORAGE_KEY, JSON.stringify(validAdmin));
      window.localStorage.setItem("sb-prod-auth-token", JSON.stringify({ access_token: "valid.jwt" }));

      const resolved = getInitialStaffUser(undefined, false, true);
      expect(resolved).toEqual(validAdmin);
      window.localStorage.clear();
    });
  });
});
