/**
 * Customer 360 Dossier & Institutional CRM Slide-over Drawer
 * Wrangler Surgical Instruments · P6-13
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 03
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  X,
  Building2,
  Mail,
  Phone,
  Globe2,
  FileCheck2,
  CreditCard,
  MessageSquare,
  Plus,
  CheckCircle2,
  Clock,
  ShieldCheck,
  ShieldAlert,
  MapPin,
} from "lucide-react";
import {
  type CustomerRecord,
  SEGMENT_CONFIG,
} from "./admin-customers-store";

export interface CustomerDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  customer: CustomerRecord | null;
  onAddCrmNote: (customerId: string, note: string) => void;
  onToggleVerification: (customerId: string) => void;
  onUpdatePaymentTerms: (customerId: string, terms: string) => void;
}

export const CustomerDetailDrawer: React.FC<CustomerDetailDrawerProps> = ({
  isOpen,
  onClose,
  customer,
  onAddCrmNote,
  onToggleVerification,
  onUpdatePaymentTerms,
}) => {
  const [newNote, setNewNote] = useState<string>("");
  const [isEditingTerms, setIsEditingTerms] = useState<boolean>(false);
  const [editedTerms, setEditedTerms] = useState<string>("");

  if (!isOpen || !customer) return null;

  const segmentConfig = SEGMENT_CONFIG[customer.segment];

  const handleAddNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    onAddCrmNote(customer.id, newNote.trim());
    setNewNote("");
  };

  const handleSaveTerms = () => {
    if (editedTerms.trim()) {
      onUpdatePaymentTerms(customer.id, editedTerms.trim());
    }
    setIsEditingTerms(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-dossier-title"
    >
      <div className="w-full max-w-2xl bg-white shadow-2xl h-full flex flex-col border-l border-[var(--color-steel-200)] overflow-y-auto">
        {/* 1. Drawer Header */}
        <div className="p-6 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4 sticky top-0 z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--color-ink-950)] text-white">
                {customer.customerCode}
              </span>

              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${segmentConfig.badgeClass}`}
              >
                {segmentConfig.label}
              </span>

              {customer.isVerified ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified Institutional</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  <span>Pending Audit</span>
                </span>
              )}
            </div>

            <h2
              id="customer-dossier-title"
              className="text-xl font-bold tracking-tight text-[var(--color-ink-950)]"
            >
              {customer.companyName}
            </h2>

            <div className="text-xs text-[var(--color-steel-600)] flex items-center gap-2">
              <span className="font-semibold text-[var(--color-ink-950)]">
                {customer.fullName}
              </span>
              <span>·</span>
              <span className="font-mono text-[var(--color-steel-500)]">
                {customer.clinicalSpecialty}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close dossier"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2. Drawer Content Body */}
        <div className="p-6 space-y-6 flex-1">
          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-[var(--color-steel-50)] rounded-sm border border-[var(--color-steel-200)] text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--color-steel-500)]">
                Lifetime Spend
              </div>
              <div className="text-sm sm:text-base font-bold text-[var(--color-ink-950)] font-sans mt-0.5 tabular-nums">
                PKR {customer.totalSpendPkr.toLocaleString()}
              </div>
            </div>

            <div className="p-3 bg-[var(--color-steel-50)] rounded-sm border border-[var(--color-steel-200)] text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--color-steel-500)]">
                Orders Completed
              </div>
              <div className="text-sm sm:text-base font-bold text-emerald-700 font-mono mt-0.5 tabular-nums">
                {customer.totalOrdersCount}
              </div>
            </div>

            <div className="p-3 bg-[var(--color-steel-50)] rounded-sm border border-[var(--color-steel-200)] text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--color-steel-500)]">
                RFQs Issued
              </div>
              <div className="text-sm sm:text-base font-bold text-[var(--color-petrol-700)] font-mono mt-0.5 tabular-nums">
                {customer.totalQuotesCount}
              </div>
            </div>

            <div className="p-3 bg-[var(--color-steel-50)] rounded-sm border border-[var(--color-steel-200)] text-center">
              <div className="text-[10px] font-mono uppercase text-[var(--color-steel-500)]">
                Verification
              </div>
              <div className="text-xs font-bold font-mono mt-1">
                {customer.isVerified ? (
                  <span className="text-emerald-700">ACTIVE</span>
                ) : (
                  <span className="text-amber-700">UNVERIFIED</span>
                )}
              </div>
            </div>
          </div>

          {/* Contact & Tax Details Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Contact & Institutional Credentials</span>
            </h3>

            <div className="bg-white rounded border border-[var(--color-steel-200)] p-4 space-y-2.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[var(--color-steel-400)] shrink-0" />
                  <a
                    href={`mailto:${customer.email}`}
                    className="text-[var(--color-petrol-700)] hover:underline font-mono truncate"
                  >
                    {customer.email}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[var(--color-steel-400)] shrink-0" />
                  <a
                    href={`tel:${customer.phone}`}
                    className="text-[var(--color-ink-950)] font-mono"
                  >
                    {customer.phone}
                  </a>
                </div>

                <div className="flex items-center gap-2">
                  <Globe2 className="w-4 h-4 text-[var(--color-steel-400)] shrink-0" />
                  <span className="text-[var(--color-steel-700)]">
                    {customer.countryName} ({customer.countryCode})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-[var(--color-steel-400)] shrink-0" />
                  <span className="font-mono text-[var(--color-steel-700)]">
                    Tax / VAT / NTN: <strong>{customer.taxId || "Not Registered"}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Commercial & Payment Terms Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[var(--color-tungsten-600)]" />
                <span>Agreed Commercial Terms</span>
              </h3>

              {!isEditingTerms && (
                <button
                  type="button"
                  onClick={() => {
                    setEditedTerms(customer.paymentTerms);
                    setIsEditingTerms(true);
                  }}
                  className="text-[11px] font-mono text-[var(--color-petrol-700)] hover:underline"
                >
                  Edit Terms
                </button>
              )}
            </div>

            <div className="bg-white rounded border border-[var(--color-steel-200)] p-4 text-xs font-mono">
              {isEditingTerms ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={editedTerms}
                    onChange={(e) => setEditedTerms(e.target.value)}
                    className="w-full text-xs font-mono px-3 py-1.5 border border-[var(--color-steel-300)] rounded focus:outline-none focus:border-[var(--color-petrol-700)]"
                    placeholder="e.g. Net 30 Days / CIF London"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setIsEditingTerms(false)}
                      className="px-2.5 py-1 rounded text-[11px] text-[var(--color-steel-600)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveTerms}
                      className="px-2.5 py-1 rounded text-[11px] bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)]"
                    >
                      Save Terms
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <span className="text-[var(--color-ink-950)] font-semibold">
                    {customer.paymentTerms}
                  </span>
                  <span className="text-[10px] text-[var(--color-steel-500)]">
                    Validated for Export & COD
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Registered Delivery Addresses */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              <span>Registered Consignment Addresses</span>
            </h3>

            <div className="space-y-2">
              {customer.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-3 rounded bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-xs flex items-start justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[var(--color-ink-950)] flex items-center gap-2">
                      <span className="uppercase text-[10px] font-mono px-1.5 py-0.2 rounded bg-white border border-[var(--color-steel-200)]">
                        {addr.type}
                      </span>
                      <span>{addr.street}</span>
                    </div>
                    <div className="text-[var(--color-steel-600)] font-mono text-[11px]">
                      {addr.city}, {addr.provinceState} {addr.postalCode} ({addr.countryCode})
                    </div>
                  </div>

                  {addr.isDefault && (
                    <span className="text-[10px] font-mono text-emerald-700 font-bold px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                      DEFAULT
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Internal CRM Staff Notes Ledger */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Institutional CRM Notes ({customer.crmNotes.length})</span>
            </h3>

            {/* Add Note Form */}
            <form onSubmit={handleAddNoteSubmit} className="space-y-2">
              <textarea
                rows={2}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Log internal conversation, custom laser etching requirements, or SLA notes..."
                className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!newNote.trim()}
                  className="px-3 py-1.5 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] disabled:opacity-50 transition-colors flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Staff Note</span>
                </button>
              </div>
            </form>

            {/* Notes Stream */}
            <div className="space-y-2.5 pt-2">
              {customer.crmNotes.length === 0 ? (
                <div className="text-xs text-[var(--color-steel-500)] text-center py-4 bg-[var(--color-steel-50)] rounded border border-dashed border-[var(--color-steel-200)]">
                  No internal staff notes logged yet for this account.
                </div>
              ) : (
                customer.crmNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-white rounded border border-[var(--color-steel-200)] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div className="flex items-center gap-1.5 font-semibold text-[var(--color-ink-950)]">
                        <span>{note.author}</span>
                        <span className="text-[10px] font-mono text-[var(--color-steel-500)] px-1 py-0.2 rounded bg-[var(--color-steel-100)]">
                          {note.authorRole}
                        </span>
                      </div>
                      <div className="text-[10px] font-mono text-[var(--color-steel-400)] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(note.timestamp).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                    <p className="text-[var(--color-steel-700)] leading-relaxed">
                      {note.comment}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* 3. Drawer Bottom Action Footer */}
        <div className="p-4 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between gap-3 sticky bottom-0">
          <button
            type="button"
            onClick={() => onToggleVerification(customer.id)}
            className={`px-3 py-1.5 rounded text-xs font-mono font-semibold transition-colors flex items-center gap-1.5 border ${
              customer.isVerified
                ? "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                : "bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100"
            }`}
          >
            {customer.isVerified ? (
              <>
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Revoke Verification</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Mark Account Verified</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};
