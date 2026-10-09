/**
 * Interactive RBAC Permission Matrix View
 * Wrangler Surgical Instruments · P6-10
 * Matches Migration 20261007000006_auth_roles_permissions.sql
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import { Check, X, Shield, Lock, Filter } from "lucide-react";
import {
  StaffRoleName,
  ROLE_TITLES,
  ROLE_PERMISSIONS_MAP,
} from "./admin-team-store";

interface PermissionRow {
  domain: string;
  code: string;
  label: string;
  description: string;
}

const PERMISSION_ROWS: PermissionRow[] = [
  {
    domain: "Orders & Fulfillment",
    code: "orders.read",
    label: "View Orders",
    description: "Read domestic COD orders, tracking codes, and delivery statuses.",
  },
  {
    domain: "Orders & Fulfillment",
    code: "orders.write",
    label: "Manage Orders",
    description: "Update shipping addresses, tracking codes, and courier allocations.",
  },
  {
    domain: "Orders & Fulfillment",
    code: "orders.transition",
    label: "Advance Order State",
    description: "Progress orders through pending, confirmed, dispatched, delivered, returned.",
  },
  {
    domain: "Quotes & RFQ Pipeline",
    code: "quotes.read",
    label: "View RFQ Dossiers",
    description: "Read international RFQ inquiries, magic links, and hospital inquiries.",
  },
  {
    domain: "Quotes & RFQ Pipeline",
    code: "quotes.write",
    label: "Edit RFQ Inquiries",
    description: "Manage buyer thread communications, assign specialists, and add notes.",
  },
  {
    domain: "Quotes & RFQ Pipeline",
    code: "quotes.price",
    label: "Price Proforma Proposals",
    description: "Set wholesale unit prices, laser etch fees, FOB discounts, and bank wire terms.",
  },
  {
    domain: "Surgical Catalog",
    code: "catalog.read",
    label: "Read Instruments",
    description: "Browse 140 surgical SKUs, metallurgical specifications, and categories.",
  },
  {
    domain: "Surgical Catalog",
    code: "catalog.write",
    label: "Edit Instruments",
    description: "Modify DIN measurements, blade bevel angles, steel grades, and images.",
  },
  {
    domain: "Surgical Catalog",
    code: "catalog.publish",
    label: "Publish Products Live",
    description: "Promote draft instruments to live production catalog.",
  },
  {
    domain: "Inventory & Warehouses",
    code: "inventory.read",
    label: "View Stock Levels",
    description: "Inspect on-hand inventory across Sialkot Central and Lahore Hub.",
  },
  {
    domain: "Inventory & Warehouses",
    code: "inventory.adjust",
    label: "Adjust Inventory",
    description: "Log drop-forged lot increments, quarantine damaged items, and cycle-count.",
  },
  {
    domain: "Customer Accounts",
    code: "customers.read",
    label: "View Customer Profiles",
    description: "Access institutional hospital client records and order history.",
  },
  {
    domain: "Customer Accounts",
    code: "customers.write",
    label: "Manage Customer Accounts",
    description: "Update hospital tax exemption statuses, credit limits, and contact details.",
  },
  {
    domain: "Clinical Content",
    code: "content.read",
    label: "View Clinical Guides",
    description: "Read resources, reprocessing guides, and CSR documentation.",
  },
  {
    domain: "Clinical Content",
    code: "content.write",
    label: "Publish Publications",
    description: "Create and edit clinical sterilization protocols and materials articles.",
  },
  {
    domain: "System Governance",
    code: "settings.read",
    label: "View Settings",
    description: "Inspect company identity, delivery zones, SLA timers, and SEO defaults.",
  },
  {
    domain: "System Governance",
    code: "settings.write",
    label: "Modify Settings",
    description: "Change domestic COD thresholds, courier fees, and banking wire SWIFT data.",
  },
  {
    domain: "Team & Staff Access",
    code: "staff.read",
    label: "View Staff Roster",
    description: "Inspect employee profiles, roles, and MFA enrollment status.",
  },
  {
    domain: "Team & Staff Access",
    code: "staff.write",
    label: "Manage Team Access",
    description: "Invite staff, assign roles, enforce MFA, and revoke administrative credentials.",
  },
  {
    domain: "Security Audit Trail",
    code: "audit.read",
    label: "View Audit Log",
    description: "Inspect tamper-evident system logs, actor actions, and diff snapshots.",
  },
];

const ROLES_ORDER: StaffRoleName[] = [
  "owner",
  "admin",
  "sales",
  "catalog_manager",
  "content_editor",
  "viewer",
];

export function PermissionMatrixView(): React.JSX.Element {
  const [selectedRole, setSelectedRole] = useState<string>("all");

  const hasPerm = (role: StaffRoleName, permCode: string): boolean => {
    const list = ROLE_PERMISSIONS_MAP[role];
    if (!list) return false;
    if (role === "owner" || list.includes("*")) return true;
    return list.includes(permCode);
  };

  const displayedRoles =
    selectedRole === "all"
      ? ROLES_ORDER
      : ROLES_ORDER.filter((r) => r === selectedRole);

  return (
    <div className="space-y-6">
      {/* Matrix Controls & Explanatory Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white border border-steel-200 rounded-lg shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-petrol-50 rounded text-petrol-800">
            <Shield className="w-5 h-5 text-petrol-700" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-ink-950 font-serif">
              Granular Role-Based Access Control (RBAC) Architecture
            </h3>
            <p className="text-xs text-steel-600 mt-0.5">
              Derived strictly from PostgreSQL database migration 06 with Row-Level Security (RLS) enforcement.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-steel-400" />
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="text-xs p-1.5 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            aria-label="Filter Matrix by Role"
          >
            <option value="all">All Roles (Full Matrix)</option>
            {ROLES_ORDER.map((r) => (
              <option key={r} value={r}>
                {ROLE_TITLES[r]} ({r})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Permission Table */}
      <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-ink-950 text-white font-sans text-[11px] uppercase tracking-wider">
                <th className="py-3 px-4 w-72">Operational Capability</th>
                <th className="py-3 px-3 w-40 font-mono">Code</th>
                {displayedRoles.map((role) => (
                  <th
                    key={role}
                    className="py-3 px-3 text-center min-w-[110px]"
                  >
                    <div>{role.replace("_", " ")}</div>
                    <div className="text-[9px] text-steel-400 font-normal lowercase tracking-normal">
                      {role === "owner" ? "Super Admin" : "Specialist"}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-200 text-ink-950 font-sans">
              {PERMISSION_ROWS.map((perm, idx) => {
                const prevDomain = idx > 0 ? PERMISSION_ROWS[idx - 1]?.domain : null;
                const isNewDomain = perm.domain !== prevDomain;

                return (
                  <React.Fragment key={perm.code}>
                    {isNewDomain && (
                      <tr className="bg-steel-100/70 border-t-2 border-steel-300">
                        <td
                          colSpan={2 + displayedRoles.length}
                          className="py-1.5 px-4 font-bold text-[11px] uppercase tracking-wider text-petrol-800"
                        >
                          {perm.domain}
                        </td>
                      </tr>
                    )}
                    <tr className="h-10 hover:bg-steel-50/60 transition-colors">
                      {/* Capability Name & Description */}
                      <td className="py-2 px-4">
                        <div className="font-semibold text-ink-950">
                          {perm.label}
                        </div>
                        <div className="text-[10px] text-steel-500 leading-tight">
                          {perm.description}
                        </div>
                      </td>

                      {/* Code */}
                      <td className="py-2 px-3 font-mono text-[11px] text-steel-600">
                        {perm.code}
                      </td>

                      {/* Checks for each role */}
                      {displayedRoles.map((role) => {
                        const permitted = hasPerm(role, perm.code);

                        return (
                          <td
                            key={role}
                            className="py-2 px-3 text-center whitespace-nowrap"
                          >
                            {role === "owner" ? (
                              <span className="inline-flex items-center justify-center w-5 h-5 bg-gold-100 text-gold-700 rounded-full font-mono text-xs font-bold" title="Super Administrator has wildcard (*) full access">
                                ★
                              </span>
                            ) : permitted ? (
                              <span
                                className="inline-flex items-center justify-center w-5 h-5 bg-emerald-50 text-emerald-600 rounded-full"
                                title={`Permitted for ${role}`}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center justify-center w-5 h-5 text-steel-300"
                                title={`Restricted for ${role}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend & Compliance Footer */}
      <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg flex flex-wrap items-center justify-between gap-4 text-xs text-steel-600">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-4 h-4 bg-gold-100 text-gold-700 rounded-full text-xs font-bold font-mono">
              ★
            </span>
            <span>Wildcard All Authority (Owner)</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-4 h-4 bg-emerald-50 text-emerald-600 rounded-full">
              <Check className="w-3 h-3" />
            </span>
            <span>Explicitly Granted</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-4 h-4 text-steel-300">
              <X className="w-3 h-3" />
            </span>
            <span>Access Denied (RLS Enforced)</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-steel-500 font-mono text-[11px]">
          <Lock className="w-3.5 h-3.5" />
          <span>Security Model: Supabase auth.uid() + pgTAP Checked</span>
        </div>
      </div>
    </div>
  );
}
