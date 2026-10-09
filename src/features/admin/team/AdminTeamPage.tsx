/**
 * Master Admin Staff Roster & Governance Console
 * Wrangler Surgical Instruments · P6-10
 * Matches HIFI-ADMIN-SPEC.md §2 & §5, PRD §8 & §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  Users,
  ShieldCheck,
  UserPlus,
  Mail,
  RotateCcw,
  Download,
  Search,
  Grid,
  List,
  Edit2,
  Trash2,
  Lock,
  Clock,
  AlertTriangle,
  Send,
  Ban,
} from "lucide-react";
import {
  useAdminTeamStore,
  TeamStaffMember,
  TeamStaffInvitation,
  StaffRoleName,
  ROLE_TITLES,
} from "./admin-team-store";
import { InviteStaffModal } from "./InviteStaffModal";
import { EditStaffModal } from "./EditStaffModal";
import { PermissionMatrixView } from "./PermissionMatrixView";
import { downloadCsv, CsvColumn } from "../table/csv-export";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

type TeamViewMode = "roster" | "matrix";

const ROLE_BADGE_STYLES: Record<StaffRoleName, { bg: string; text: string; border: string }> = {
  owner: {
    bg: "bg-gold-50",
    text: "text-gold-700 font-bold",
    border: "border-gold-300",
  },
  admin: {
    bg: "bg-petrol-50",
    text: "text-petrol-800 font-bold",
    border: "border-petrol-300",
  },
  sales: {
    bg: "bg-emerald-50",
    text: "text-emerald-700 font-semibold",
    border: "border-emerald-300",
  },
  catalog_manager: {
    bg: "bg-blue-50",
    text: "text-blue-700 font-semibold",
    border: "border-blue-300",
  },
  content_editor: {
    bg: "bg-purple-50",
    text: "text-purple-700 font-semibold",
    border: "border-purple-300",
  },
  viewer: {
    bg: "bg-steel-100",
    text: "text-steel-700 font-medium",
    border: "border-steel-300",
  },
};

export function AdminTeamPage(): React.JSX.Element {
  const {
    members,
    invitations,
    toggleStaffActive,
    deleteStaffMember,
    resendInvitation,
    revokeInvitation,
    resetToInitialTeam,
    activeCount,
    mfaEnforcedCount,
  } = useAdminTeamStore();
  const toast = useOptionalAdminToast();

  const [viewMode, setViewMode] = useState<TeamViewMode>("roster");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modal States
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamStaffMember | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<TeamStaffMember | null>(null);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Filtered Roster
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = member.fullName.toLowerCase().includes(q);
        const matchesEmail = member.email.toLowerCase().includes(q);
        const matchesDept = member.department.toLowerCase().includes(q);
        const matchesRole = member.role.toLowerCase().includes(q);
        if (!matchesName && !matchesEmail && !matchesDept && !matchesRole) {
          return false;
        }
      }

      if (roleFilter !== "all" && member.role !== roleFilter) {
        return false;
      }

      if (statusFilter !== "all") {
        const isActive = statusFilter === "active";
        if (member.isActive !== isActive) {
          return false;
        }
      }

      return true;
    });
  }, [members, searchQuery, roleFilter, statusFilter]);

  // Aggregate Metrics
  const leadershipCount = useMemo(() => {
    return members.filter((m) => m.role === "owner" || m.role === "admin").length;
  }, [members]);

  const pendingInvitationsCount = useMemo(() => {
    return invitations.filter((inv) => inv.status === "pending").length;
  }, [invitations]);

  const mfaPercentage = useMemo(() => {
    if (members.length === 0) return 0;
    return Math.round((mfaEnforcedCount / members.length) * 100);
  }, [members.length, mfaEnforcedCount]);

  // CSV Export Action
  const handleExportCsv = () => {
    const columns: CsvColumn<TeamStaffMember>[] = [
      { header: "Full Name", accessor: "fullName" },
      { header: "Institutional Email", accessor: "email" },
      { header: "Assigned Role", accessor: "role" },
      { header: "Department / Facility", accessor: "department" },
      {
        header: "Status",
        accessor: (row) => (row.isActive ? "Active" : "Suspended"),
      },
      {
        header: "MFA Enforced",
        accessor: (row) => (row.mfaEnforced ? "Yes" : "No"),
      },
      {
        header: "Last Active",
        accessor: (row) => row.lastLoginAt || "Never",
      },
      { header: "Registered Date", accessor: "createdAt" },
    ];

    downloadCsv(
      members,
      columns,
      `wrangler-staff-roster-${new Date().toISOString().split("T")[0]}.csv`
    );
    toast?.showSuccessToast("Exported staff audit roster as CSV.");
  };

  const handleToggleStatus = (member: TeamStaffMember) => {
    const res = toggleStaffActive(member.id);
    if (!res.success) {
      toast?.showErrorToast(res.error || "Action prohibited.");
      return;
    }
    toast?.showSuccessToast(
      `${member.isActive ? "Suspended" : "Reactivated"} account for ${member.fullName}.`
    );
  };

  const handleDeleteMember = (member: TeamStaffMember) => {
    setMemberToDelete(member);
  };

  const handleConfirmDelete = () => {
    if (!memberToDelete) return;
    const res = deleteStaffMember(memberToDelete.id);
    if (!res.success) {
      toast?.showErrorToast(res.error || "Cannot remove staff member.");
      setMemberToDelete(null);
      return;
    }
    toast?.showSuccessToast(`Removed staff member ${memberToDelete.fullName}.`);
    setMemberToDelete(null);
  };

  const handleResendInv = (inv: TeamStaffInvitation) => {
    resendInvitation(inv.id);
    toast?.showSuccessToast(`Re-dispatched invitation to ${inv.email}.`);
  };

  const handleRevokeInv = (inv: TeamStaffInvitation) => {
    revokeInvitation(inv.id);
    toast?.showToast({
      title: `Revoked invitation for ${inv.email}.`,
      type: "info",
    });
  };

  const handleConfirmReset = () => {
    resetToInitialTeam();
    setIsResetConfirmOpen(false);
    toast?.showSuccessToast("Restored initial factory staff directory.");
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif flex items-center gap-2.5">
            <Users className="w-6 h-6 text-petrol-700" />
            Staff Directory & Access Governance
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            Institutional directory of surgical operations staff, RBAC access roles, TOTP multi-factor authentication, and invitations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-steel-300 bg-white text-steel-700 hover:bg-steel-50 transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-steel-500" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-steel-300 bg-white text-ink-950 hover:bg-steel-50 transition-colors shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-steel-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsInviteOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-petrol-700 hover:bg-petrol-600 text-white transition-colors shadow-2xs"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Invite Staff</span>
          </button>
        </div>
      </div>

      {/* 4 Governance KPI Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-2xs">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Active Staff
            </span>
            <Users className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {activeCount}
          </p>
          <p className="text-[10px] text-steel-500 mt-1">
            Total active workforce
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-2xs">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Executive Directors
            </span>
            <ShieldCheck className="w-4 h-4 text-gold-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {leadershipCount}
          </p>
          <p className="text-[10px] text-steel-500 mt-1">
            Super admin & plant directors
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-2xs">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              MFA Protection Rate
            </span>
            <Lock className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {mfaPercentage}%
          </p>
          <p className="text-[10px] text-emerald-700 mt-1 font-medium">
            {mfaEnforcedCount} of {members.length} accounts enforced
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-2xs">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Pending Invitations
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {pendingInvitationsCount}
          </p>
          <p className="text-[10px] text-amber-700 mt-1 font-medium">
            Awaiting email onboarding
          </p>
        </div>
      </div>

      {/* View Mode Toggle & Filter Toolbar */}
      <div className="bg-white border border-steel-200 rounded-lg p-3 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-2xs">
        {/* Left: View Mode Pills */}
        <div className="flex items-center bg-steel-100 p-0.5 rounded border border-steel-200 w-fit">
          <button
            type="button"
            onClick={() => setViewMode("roster")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors ${
              viewMode === "roster"
                ? "bg-white text-ink-950 shadow-2xs"
                : "text-steel-600 hover:text-ink-950"
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span>Staff Roster ({filteredMembers.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("matrix")}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded transition-colors ${
              viewMode === "matrix"
                ? "bg-white text-ink-950 shadow-2xs"
                : "text-steel-600 hover:text-ink-950"
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Permission Matrix</span>
          </button>
        </div>

        {/* Right: Search & Facets (Only in Roster view) */}
        {viewMode === "roster" && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-steel-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff by name, email, department..."
                className="w-full pl-8 pr-3 py-1.5 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>

            {/* Role Facet */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="p-1.5 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              aria-label="Filter by Role"
            >
              <option value="all">All Roles</option>
              <option value="owner">Owner / Super Admin</option>
              <option value="admin">Operations Admin</option>
              <option value="sales">Sales Estimator</option>
              <option value="catalog_manager">Catalog Manager</option>
              <option value="content_editor">Content Editor</option>
              <option value="viewer">Auditor / Viewer</option>
            </select>

            {/* Status Facet */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-1.5 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              aria-label="Filter by Status"
            >
              <option value="all">All Status</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>
        )}
      </div>

      {/* Main Content Area */}
      {viewMode === "matrix" ? (
        <PermissionMatrixView />
      ) : (
        <div className="space-y-6">
          {/* 40px Compact Table */}
          <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-ink-950 text-white font-sans text-[11px] uppercase tracking-wider">
                    <th className="py-2.5 px-4">Staff Member</th>
                    <th className="py-2.5 px-3">Role</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3 text-center">TOTP MFA</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                    <th className="py-2.5 px-3 whitespace-nowrap">Last Active</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-200 text-ink-950 font-sans">
                  {filteredMembers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-steel-500">
                        No staff members found matching the specified search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredMembers.map((member) => {
                      const badge =
                        ROLE_BADGE_STYLES[member.role] ||
                        ROLE_BADGE_STYLES.viewer;
                      return (
                        <tr
                          key={member.id}
                          className="h-10 hover:bg-steel-50/60 transition-colors"
                        >
                          {/* Name & Email */}
                          <td className="py-2 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-petrol-800 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                {member.fullName.charAt(0)}
                              </div>
                              <div>
                                <div className="font-semibold text-ink-950 leading-tight">
                                  {member.fullName}
                                </div>
                                <div className="text-[10px] text-steel-500 font-mono">
                                  {member.email}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="py-2 px-3 whitespace-nowrap">
                            <span
                              className={`inline-block text-[10px] px-2 py-0.5 rounded border ${badge.bg} ${badge.text} ${badge.border}`}
                            >
                              {member.roleTitle}
                            </span>
                          </td>

                          {/* Department */}
                          <td className="py-2 px-3 text-steel-700 whitespace-nowrap">
                            {member.department}
                          </td>

                          {/* MFA Status */}
                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            {member.mfaEnforced ? (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium"
                                title="TOTP Multi-Factor Authentication Active"
                              >
                                <Lock className="w-3 h-3" />
                                <span>Enforced</span>
                              </span>
                            ) : (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-steel-100 text-steel-500 border border-steel-200"
                                title="Multi-Factor Authentication Optional"
                              >
                                <span>Optional</span>
                              </span>
                            )}
                          </td>

                          {/* Account Active Status */}
                          <td className="py-2 px-3 text-center whitespace-nowrap">
                            {member.isActive ? (
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                                Active
                              </span>
                            ) : (
                              <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                                Suspended
                              </span>
                            )}
                          </td>

                          {/* Last Active Timestamp */}
                          <td className="py-2 px-3 font-mono text-[11px] text-steel-500 whitespace-nowrap">
                            {member.lastLoginAt
                              ? member.lastLoginAt.split("T")[0]
                              : "Never"}
                          </td>

                          {/* Actions */}
                          <td className="py-2 px-3 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setEditingMember(member)}
                                title="Edit Staff Role"
                                className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleStatus(member)}
                                title={
                                  member.isActive
                                    ? "Suspend Account"
                                    : "Reactivate Account"
                                }
                                className={`p-1 rounded hover:bg-steel-100 ${
                                  member.isActive
                                    ? "text-steel-500 hover:text-amber-600"
                                    : "text-emerald-600 hover:text-emerald-700"
                                }`}
                              >
                                <Ban className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteMember(member)}
                                title="Remove Staff Member"
                                className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pending Invitations Sub-table */}
          {invitations.length > 0 && (
            <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-3 shadow-sm">
              <div className="flex items-center justify-between pb-2 border-b border-steel-100">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-petrol-700" />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-steel-700">
                    Pending Staff Onboarding Invitations ({invitations.length})
                  </h3>
                </div>
              </div>

              <div className="divide-y divide-steel-100 text-xs">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-ink-950 flex items-center gap-2">
                        <span>{inv.fullName}</span>
                        <span className="font-mono text-steel-500 text-[11px]">
                          ({inv.email})
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-50 text-amber-700 border border-amber-200">
                          {inv.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-[10px] text-steel-500 mt-0.5">
                        Role: {ROLE_TITLES[inv.role]} • Dept: {inv.department} • Dispatched: {inv.invitedAt.split("T")[0]}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleResendInv(inv)}
                        className="px-2.5 py-1 text-[11px] font-medium text-petrol-800 bg-steel-100 hover:bg-steel-200 rounded transition-colors flex items-center gap-1"
                      >
                        <Send className="w-3 h-3" />
                        <span>Resend Email</span>
                      </button>

                      {inv.status !== "revoked" && (
                        <button
                          type="button"
                          onClick={() => handleRevokeInv(inv)}
                          className="px-2.5 py-1 text-[11px] font-medium text-rose-600 hover:bg-rose-50 rounded transition-colors"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Invite Staff Modal */}
      <InviteStaffModal
        isOpen={isInviteOpen}
        onClose={() => setIsInviteOpen(false)}
      />

      {/* Edit Staff Modal */}
      <EditStaffModal
        member={editingMember}
        isOpen={Boolean(editingMember)}
        onClose={() => setEditingMember(null)}
      />

      {/* Delete Member Confirmation Safeguard Modal */}
      {memberToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm"
        >
          <div className="bg-white border border-steel-300 rounded-lg p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-sm text-ink-950">
                Confirm Staff Account Removal
              </h3>
            </div>
            <p className="text-xs text-steel-600 leading-relaxed">
              Are you sure you want to remove <strong className="text-ink-950">{memberToDelete.fullName}</strong> ({memberToDelete.email}) from the Operations Directorate? This will permanently revoke all access permissions to the catalog, quotes, and order records.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-steel-200">
              <button
                type="button"
                onClick={() => setMemberToDelete(null)}
                className="px-3 py-1.5 border border-steel-300 rounded text-xs text-steel-700 hover:bg-steel-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-semibold shadow-sm"
              >
                Remove Staff Member
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Safeguard Modal */}
      {isResetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm"
        >
          <div className="bg-white border border-steel-300 rounded-lg p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-sm text-ink-950">
                Reset Staff Roster to Factory Baseline?
              </h3>
            </div>
            <p className="text-xs text-steel-600 leading-relaxed">
              This will restore the 6 initial institutional personas (Dr. Alistair Vance, Farooq Qureshi, Zainab Malik, Engr. Tariq Mehmood, Ayesha Noor, Dr. Elena Rossi) and discard any custom invited accounts.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-steel-200">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3 py-1.5 border border-steel-300 rounded text-xs text-steel-700 hover:bg-steel-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold shadow-sm"
              >
                Restore Initial Roster
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
