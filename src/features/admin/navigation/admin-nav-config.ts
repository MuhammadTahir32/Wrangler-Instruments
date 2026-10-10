/**
 * Navigation Tree & Permission-Filtered Structure
 * Wrangler Surgical Instruments · P6-01
 * Strict TypeScript: Zero `any` policy
 */

import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  FileText,
  Package,
  Users,
  Layers,
  FolderTree,
  Image,
  UploadCloud,
  Sliders,
  ShieldCheck,
  Settings,
  Key,
  Activity,
  BookOpen,
} from "lucide-react";
import type { StaffMemberProfile } from "../auth/admin-auth-store";
import { checkStaffPermission } from "../auth/admin-auth-store";

export type AdminBadgeKey =
  | "pendingQuotes"
  | "pendingOrders"
  | "totalProducts"
  | "lowStock"
  | "certExpiry";

export interface AdminNavItem {
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
  badgeKey?: AdminBadgeKey;
  exact?: boolean;
  description?: string;
  shortcut?: string;
}

export interface AdminNavSection {
  id: string;
  title: string;
  items: AdminNavItem[];
}

export interface AdminBadgeCounts {
  pendingQuotes: number;
  pendingOrders: number;
  totalProducts: number;
  lowStock: number;
  certExpiry: number;
}

export const DEFAULT_ADMIN_BADGES: AdminBadgeCounts = {
  pendingQuotes: 4,
  pendingOrders: 12,
  totalProducts: 140,
  lowStock: 3,
  certExpiry: 0,
};

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    id: "overview",
    title: "Overview",
    items: [
      {
        id: "dashboard",
        label: "Executive Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
        permission: "audit.read",
        description: "B2B performance KPIs, COD volume, and RFQ analytics",
        shortcut: "G then D",
      },
    ],
  },
  {
    id: "commerce",
    title: "Commerce Operations",
    items: [
      {
        id: "quotes",
        label: "Quotes & RFQ Dossiers",
        href: "/admin/quotes",
        icon: FileText,
        permission: "quotes.read",
        badgeKey: "pendingQuotes",
        description: "International export proformas, SLAs, and pricing review",
        shortcut: "G then Q",
      },
      {
        id: "orders",
        label: "Domestic Orders (COD)",
        href: "/admin/orders",
        icon: Package,
        permission: "orders.read",
        badgeKey: "pendingOrders",
        description: "Pakistan domestic couriers, verification, and remittances",
        shortcut: "G then O",
      },
      {
        id: "customers",
        label: "Institutional Accounts",
        href: "/admin/customers",
        icon: Users,
        permission: "customers.read",
        description: "Hospitals, procurement officers, and surgical clinics",
        shortcut: "G then C",
      },
    ],
  },
  {
    id: "catalog",
    title: "Catalog Management",
    items: [
      {
        id: "products",
        label: "Surgical Instruments",
        href: "/admin/products",
        icon: Layers,
        permission: "catalog.read",
        badgeKey: "totalProducts",
        description: "Drop-forged instruments, metallurgy, and dimension profiles",
        shortcut: "G then P",
      },
      {
        id: "categories",
        label: "Categories & Facets",
        href: "/admin/categories",
        icon: FolderTree,
        permission: "catalog.read",
        description: "28 surgical categories, anatomical specialties, and filters",
      },
      {
        id: "media",
        label: "Media & Specimen Plates",
        href: "/admin/media",
        icon: Image,
        permission: "catalog.read",
        description: "4:5 specimen plates, macro tip loupes, and PDF blueprints",
      },
      {
        id: "importer",
        label: "CSV & BOM Importer",
        href: "/admin/importer",
        icon: UploadCloud,
        permission: "catalog.write",
        description: "Batch import products, attributes, and stock tiers",
      },
      {
        id: "content",
        label: "Content & Editorial CMS",
        href: "/admin/content",
        icon: BookOpen,
        permission: "catalog.read",
        description: "Clinical guides, pages, site blocks, vouchers & facilities",
        shortcut: "G then K",
      },
    ],
  },
  {
    id: "factory",
    title: "Stock & Quality Assurance",
    items: [
      {
        id: "inventory",
        label: "Inventory & Lot Tracking",
        href: "/admin/inventory",
        icon: Sliders,
        permission: "inventory.read",
        badgeKey: "lowStock",
        description: "Stock levels, reorder points, and factory forge ledger",
        shortcut: "G then I",
      },
      {
        id: "certificates",
        label: "Certificates & QA Matrix",
        href: "/admin/certificates",
        icon: ShieldCheck,
        permission: "catalog.read",
        badgeKey: "certExpiry",
        description: "ISO 13485:2016, CE MDR Class Ir, and mill audit documents",
      },
    ],
  },
  {
    id: "governance",
    title: "System & Governance",
    items: [
      {
        id: "settings",
        label: "Store Settings",
        href: "/admin/settings",
        icon: Settings,
        permission: "settings.read",
        description: "Delivery zones, COD caps, Incoterms, and transactional email",
        shortcut: "G then S",
      },
      {
        id: "team",
        label: "Staff & RBAC Roles",
        href: "/admin/team",
        icon: Key,
        permission: "staff.read",
        description: "Internal personnel, permission matrices, and MFA security",
        shortcut: "G then T",
      },
      {
        id: "audit",
        label: "Security Audit Trail",
        href: "/admin/audit",
        icon: Activity,
        permission: "audit.read",
        description: "Immutable ledger of admin edits, status shifts, and logins",
        shortcut: "G then A",
      },
    ],
  },
];

/**
 * Prunes navigation sections based on staff user's assigned RBAC permissions
 */
export function filterAdminNavSections(
  sections: AdminNavSection[],
  staff: StaffMemberProfile | null,
): AdminNavSection[] {
  if (!staff || !staff.isActive) {
    return [];
  }

  return sections
    .map((section) => {
      const allowedItems = section.items.filter((item) => {
        if (!item.permission) return true;
        return checkStaffPermission(staff, item.permission);
      });

      return {
        ...section,
        items: allowedItems,
      };
    })
    .filter((section) => section.items.length > 0);
}
