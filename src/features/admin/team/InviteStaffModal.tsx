/**
 * Invite Staff Member Modal Dialog
 * Wrangler Surgical Instruments · P6-10
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { UserPlus, X, Mail, ShieldAlert } from "lucide-react";
import {
  useAdminTeamStore,
  StaffRoleName,
  ROLE_TITLES,
  TeamStaffInvitation,
} from "./admin-team-store";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface InviteStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInvited?: (invitation: TeamStaffInvitation) => void;
}

export function InviteStaffModal({
  isOpen,
  onClose,
  onInvited,
}: InviteStaffModalProps): React.JSX.Element | null {
  const { inviteStaff } = useAdminTeamStore();
  const toast = useOptionalAdminToast();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("Export Sales & Quotations");
  const [role, setRole] = useState<StaffRoleName>("sales");
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      setFullName("");
      setEmail("");
      setDepartment("Export Sales & Quotations");
      setRole("sales");
      setMfaEnforced(true);
      setErrors({});
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!fullName.trim()) newErrors.fullName = "Full name is required.";
    if (!email.trim()) {
      newErrors.email = "Institutional email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (!department.trim()) newErrors.department = "Department is required.";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const res = inviteStaff({
      fullName: fullName.trim(),
      email: email.trim(),
      department: department.trim(),
      role,
      mfaEnforced,
    });

    if (!res.success) {
      setErrors({ form: res.error || "Failed to dispatch invitation." });
      return;
    }

    toast?.showSuccessToast(
      `Invitation dispatched to ${email.trim()} with role ${ROLE_TITLES[role]}.`
    );

    if (res.invitation) {
      onInvited?.(res.invitation);
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-lg my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-ink-950 text-white">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-gold-400" />
            <h2
              id="invite-modal-title"
              className="text-sm font-bold tracking-tight text-white uppercase font-sans"
            >
              Invite Staff Member to Operations Directorate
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
          {errors.form && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded text-rose-700 text-xs">
              {errors.form}
            </div>
          )}

          {/* Full Name */}
          <div>
            <label
              htmlFor="invite-full-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Full Name *
            </label>
            <input
              id="invite-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Dr. Babar Khalil"
              className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                errors.fullName ? "border-rose-500" : "border-steel-300"
              }`}
            />
            {errors.fullName && (
              <p className="text-[10px] text-rose-600 mt-1">
                {errors.fullName}
              </p>
            )}
          </div>

          {/* Institutional Email */}
          <div>
            <label
              htmlFor="invite-email"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Institutional Email Address *
            </label>
            <input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. b.khalil@wranglersurgical.com"
              className={`w-full font-mono p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                errors.email ? "border-rose-500" : "border-steel-300"
              }`}
            />
            {errors.email && (
              <p className="text-[10px] text-rose-600 mt-1">{errors.email}</p>
            )}
          </div>

          {/* Department & Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="invite-department"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Department / Facility *
              </label>
              <input
                id="invite-department"
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Export Sales & Quotations"
                className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                  errors.department ? "border-rose-500" : "border-steel-300"
                }`}
              />
              {errors.department && (
                <p className="text-[10px] text-rose-600 mt-1">
                  {errors.department}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="invite-role"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                RBAC Access Role *
              </label>
              <select
                id="invite-role"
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

          {/* Enforce MFA Toggle */}
          <div className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between">
            <div>
              <label
                htmlFor="invite-mfa"
                className="text-xs font-bold text-ink-950 cursor-pointer flex items-center gap-1.5"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-petrol-700" />
                Enforce Multi-Factor Authentication (TOTP MFA)
              </label>
              <p className="text-[10px] text-steel-500 mt-0.5">
                Staff member will be prompted to link an Authenticator app (Google Auth, 1Password) upon onboarding.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                id="invite-mfa"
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
              <Mail className="w-3.5 h-3.5" />
              <span>Send Invitation</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
