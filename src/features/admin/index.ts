/**
 * Admin Feature Module Barrel Export
 * Wrangler Surgical Instruments · P6-01
 * Strict TypeScript: Zero `any` policy
 */

// Auth & Permissions
export {
  useAdminAuth,
  useOptionalAdminAuth,
  AdminAuthProvider,
  checkStaffPermission,
  ROLE_PERMISSIONS_MAP,
  ROLE_TITLES,
  DEFAULT_ADMIN_STAFF,
  ADMIN_AUTH_STORAGE_KEY,
  type StaffRoleName,
  type StaffMemberProfile,
  type AdminAuthContextValue,
  type AdminAuthProviderProps,
} from "./auth/admin-auth-store";

// Navigation & Config
export {
  ADMIN_NAV_SECTIONS,
  DEFAULT_ADMIN_BADGES,
  filterAdminNavSections,
  type AdminNavItem,
  type AdminNavSection,
  type AdminBadgeCounts,
} from "./navigation/admin-nav-config";

// Shell & UI Components
export { AdminShell, type AdminShellProps } from "./components/AdminShell";
export { InkSidebar, type InkSidebarProps } from "./components/InkSidebar";
export { AdminHeader, type AdminHeaderProps } from "./components/AdminHeader";
export {
  AdminCommandModal,
  type AdminCommandModalProps,
} from "./components/AdminCommandModal";
export {
  AdminShortcutSheet,
  type AdminShortcutSheetProps,
} from "./components/AdminShortcutSheet";
export { AdminLoginView } from "./components/AdminLoginView";
