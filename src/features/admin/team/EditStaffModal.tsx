/**
 * Edit Staff Member & Role Assignment Modal Dialog
 * Wrangler Surgical Instruments · P6-10
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { UserCheck, X, ShieldAlert, Save, AlertTriangle } from "lucide-react";
import {
  useAdminTeamStore,
  TeamStaffMember,
  StaffRoleName,
  ROLE_TITLES,
} from "./admin-team-store";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface EditStaffModalProps {
  member: TeamStaffMember | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (updated: TeamStaffMember) => void;
}

export function EditStaffModal({
  member,
  isOpen,
  onClose,
  onSaved,
}: EditStaffModalProps): React.JSX.Element | null {
  const { updateStaffMember } = useAdminTeamStore();
  const toast = useOptionalAdminToast();

  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState<StaffRoleName>("sales");
  const [isActive, setIsActive] = useState(true);
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (member && isOpen) {
      setFullName(member.fullName);
      setDepartment(member.department);
      setRole(member.role);
      setIsActive(member.isActive);
      setMfaEnforced(member.mfaEnforced);
      setErrorMessage(null);
    }
  }, [member, isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const res = updateStaffMember(member.id, {
      fullName: fullName.trim(),
      department: department.trim(),
      role,
      isActive,
      mfaEnforced,
    });

    if (!res.success) {
      setErrorMessage(res.error || "Failed to update staff member.");
      return;
    }

    toast?.showSuccessToast(
      `Updated staff profile for ${fullName.trim()} (${ROLE_TITLES[role]}).`
    );

    onSaved?.({
      ...member,
      fullName: fullName.trim(),
      department: department.trim(),
      role,
      roleTitle: ROLE_TITLES[role],
      isActive,
      mfaEnforced,
    });

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-staff-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-lg my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-ink-950 text-white">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-gold-400" />
            <h2
              id="edit-staff-modal-title"
              className="text-sm font-bold tracking-tight text-white uppercase font-sans"
            >
              Modify Staff Credentials & Role Assignment
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-steel-400 hover:text-white rounded hover:bg-steel-800 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded text-rose-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Readonly Email Banner */}
          <div className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-steel-500 block">
                Institutional Account Email
              </span>
              <span className="font-mono font-bold text-ink-950">
                {member.email}
              </span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-steel-200 rounded text-steel-700">
              {member.id}
            </span>
          </div>

          {/* Full Name */}
          <div>
            <label
              htmlFor="edit-full-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Full Name *
            </label>
            <input
              id="edit-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Department & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="edit-department"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Department / Facility *
              </label>
              <input
                id="edit-department"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-role"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                RBAC Access Role *
              </label>
              <select
                id="edit-role"
                value={role}
                onChange={(e) => setRole(e.target.value as StaffRoleName)}
                className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none font-medium"
              >
                <option value="sales">Sales Specialist (Export Quotes)</option>
                <option value="admin">Operations Admin (Factory Works)</option>
                <option value="catalog_manager">Catalog Manager (Metallurgy)</option>
                <option value="content_editor">Content Editor (Publications)</option>
                <option value="viewer">Viewer (Auditor / Read-Only)</option>
                <option value="owner">Super Admin / Owner (Managing Director)</option>
              </select>
            </div>
          </div>

          {/* Account Status Toggle */}
          <div className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between">
            <div>
              <label
                htmlFor="edit-active-status"
                className="text-xs font-bold text-ink-950 cursor-pointer"
              >
                Account Active & Authorized
              </label>
              <p className="text-[10px] text-steel-500 mt-0.5">
                When suspended, staff member is immediately blocked from logging into the console.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="edit-active-status"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-steel-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-steel-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
            </label>
          </div>

          {/* Enforce MFA Toggle */}
          <div className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between">
            <div>
              <label
                htmlFor="edit-mfa"
                className="text-xs font-bold text-ink-950 cursor-pointer flex items-center gap-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-petrol-700" />
                Enforce Multi-Factor Authentication (TOTP MFA)
              </label>
              <p className="text-[10px] text-steel-500 mt-0.5">
                Requires mandatory Authenticator passkey on every administrative sign-in session.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="edit-mfa"
                type="checkbox"
                checked={mfaEnforced}
                onChange={(e) => setMfaEnforced(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-steel-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-steel-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-petrol-700"></div>
            </label>
          </div>

          {/* Actions Bar */}
          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-steel-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-steel-300 rounded text-steel-700 hover:bg-steel-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-petrol-700 hover:bg-petrol-600 text-white rounded font-semibold shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
