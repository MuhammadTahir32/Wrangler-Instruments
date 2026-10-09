/**
 * Regulatory Certificate CRUD Editor & Upload Modal
 * Wrangler Surgical Instruments · P6-08
 * Matches HIFI-ADMIN-SPEC.md §4 & §8
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  ShieldCheck,
  Save,
} from "lucide-react";
import {
  AdminCertificate,
  CertificateRegion,
  useAdminCertificatesStore,
} from "./admin-certificates-store";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface CertificateEditorModalProps {
  certificate: AdminCertificate | null;
  isOpen: boolean;
  onClose: () => void;
  onSaved?: (cert: AdminCertificate) => void;
}

export function CertificateEditorModal({
  certificate,
  isOpen,
  onClose,
  onSaved,
}: CertificateEditorModalProps): React.JSX.Element | null {
  const { createCertificate, updateCertificate } = useAdminCertificatesStore();
  const toast = useOptionalAdminToast();

  const isEditing = Boolean(certificate);

  // Form Fields
  const [name, setName] = useState("");
  const [issuingBody, setIssuingBody] = useState("");
  const [notifiedBodyNumber, setNotifiedBodyNumber] = useState("");
  const [certificateNumber, setCertificateNumber] = useState("");
  const [validFrom, setValidFrom] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [region, setRegion] = useState<CertificateRegion>("GLOBAL");
  const [scopeDescription, setScopeDescription] = useState("");
  const [deviceClassesInput, setDeviceClassesInput] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [nextSurveillanceAudit, setNextSurveillanceAudit] = useState("");
  const [leadAuditorNotes, setLeadAuditorNotes] = useState("");

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (certificate) {
      setName(certificate.name);
      setIssuingBody(certificate.issuingBody);
      setNotifiedBodyNumber(certificate.notifiedBodyNumber || "");
      setCertificateNumber(certificate.certificateNumber);
      setValidFrom(certificate.validFrom);
      setValidUntil(certificate.validUntil);
      setRegion(certificate.region);
      setScopeDescription(certificate.scopeDescription);
      setDeviceClassesInput(certificate.deviceClasses.join(", "));
      setDocumentUrl(certificate.documentUrl);
      setNextSurveillanceAudit(certificate.nextSurveillanceAudit || "");
      setLeadAuditorNotes(certificate.leadAuditorNotes || "");
    } else {
      setName("");
      setIssuingBody("");
      setNotifiedBodyNumber("");
      setCertificateNumber("");
      setValidFrom("");
      setValidUntil("");
      setRegion("GLOBAL");
      setScopeDescription("");
      setDeviceClassesInput("Class I, Class Ir");
      setDocumentUrl("/certificates/sample-certificate.pdf");
      setNextSurveillanceAudit("");
      setLeadAuditorNotes("");
    }
    setErrors({});
  }, [certificate, isOpen]);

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

    if (!name.trim()) newErrors.name = "Certificate title is required";
    if (!certificateNumber.trim())
      newErrors.certificateNumber = "Certificate identifier is required";
    if (!issuingBody.trim())
      newErrors.issuingBody = "Accredited issuing body is required";
    if (!validFrom) newErrors.validFrom = "Issue date is required";
    if (!validUntil) newErrors.validUntil = "Expiration date is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const deviceClasses = deviceClassesInput
      .split(",")
      .map((c) => c.trim())
      .filter(Boolean);

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    if (isEditing && certificate) {
      updateCertificate(certificate.id, {
        name: name.trim(),
        slug: certificate.slug || slug,
        issuingBody: issuingBody.trim(),
        notifiedBodyNumber: notifiedBodyNumber.trim() || undefined,
        certificateNumber: certificateNumber.trim(),
        validFrom,
        validUntil,
        region,
        scopeDescription: scopeDescription.trim(),
        deviceClasses,
        documentUrl: documentUrl.trim() || `/certificates/${slug}.pdf`,
        nextSurveillanceAudit: nextSurveillanceAudit || undefined,
        leadAuditorNotes: leadAuditorNotes.trim() || undefined,
      });
      toast?.showSuccessToast(`Updated certificate "${name.trim()}".`);
      onSaved?.({
        ...certificate,
        name: name.trim(),
        issuingBody: issuingBody.trim(),
        certificateNumber: certificateNumber.trim(),
        validFrom,
        validUntil,
        region,
        scopeDescription: scopeDescription.trim(),
        deviceClasses,
        documentUrl,
        updatedAt: new Date().toISOString(),
      });
    } else {
      const created = createCertificate({
        name: name.trim(),
        slug,
        issuingBody: issuingBody.trim(),
        notifiedBodyNumber: notifiedBodyNumber.trim() || undefined,
        certificateNumber: certificateNumber.trim(),
        validFrom,
        validUntil,
        region,
        scopeDescription: scopeDescription.trim(),
        deviceClasses,
        documentUrl: documentUrl.trim() || `/certificates/${slug}.pdf`,
        fileSizeBytes: 2100000,
        associatedSkuCount: 140,
        nextSurveillanceAudit: nextSurveillanceAudit || undefined,
        leadAuditorNotes: leadAuditorNotes.trim() || undefined,
      });
      toast?.showSuccessToast(
        `Added new certificate "${name.trim()}" to registry.`
      );
      onSaved?.(created);
    }

    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 bg-ink-950 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-gold-400" />
            <h2
              id="cert-editor-title"
              className="text-sm font-bold tracking-tight text-white uppercase font-sans"
            >
              {isEditing
                ? "Edit Regulatory Certificate Dossier"
                : "Register New Compliance Certificate"}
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
          {/* Certificate Name */}
          <div>
            <label
              htmlFor="cert-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Certificate Standard / Title *
            </label>
            <input
              id="cert-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. ISO 13485:2016 Medical Devices Quality Management System"
              className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                errors.name ? "border-rose-500" : "border-steel-300"
              }`}
            />
            {errors.name && (
              <p className="text-[10px] text-rose-600 mt-1">{errors.name}</p>
            )}
          </div>

          {/* Certificate Number & Notified Body Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cert-number"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Certificate / Registration # *
              </label>
              <input
                id="cert-number"
                type="text"
                value={certificateNumber}
                onChange={(e) => setCertificateNumber(e.target.value)}
                placeholder="e.g. Q5 092734 0012 Rev. 02"
                className={`w-full font-mono p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                  errors.certificateNumber
                    ? "border-rose-500"
                    : "border-steel-300"
                }`}
              />
              {errors.certificateNumber && (
                <p className="text-[10px] text-rose-600 mt-1">
                  {errors.certificateNumber}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cert-notified-body-num"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Notified / Approved Body #
              </label>
              <input
                id="cert-notified-body-num"
                type="text"
                value={notifiedBodyNumber}
                onChange={(e) => setNotifiedBodyNumber(e.target.value)}
                placeholder="e.g. 2797 (BSI) or 0123 (TÜV SÜD)"
                className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Issuing Body & Jurisdiction Region */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cert-issuing-body"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Accredited Issuing Body *
              </label>
              <input
                id="cert-issuing-body"
                type="text"
                value={issuingBody}
                onChange={(e) => setIssuingBody(e.target.value)}
                placeholder="e.g. TÜV SÜD Product Service GmbH"
                className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                  errors.issuingBody ? "border-rose-500" : "border-steel-300"
                }`}
              />
              {errors.issuingBody && (
                <p className="text-[10px] text-rose-600 mt-1">
                  {errors.issuingBody}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cert-region"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Regulatory Jurisdiction Region
              </label>
              <select
                id="cert-region"
                value={region}
                onChange={(e) => setRegion(e.target.value as CertificateRegion)}
                className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              >
                <option value="GLOBAL">GLOBAL — International Standard</option>
                <option value="EU">EU — European Union (CE Mark / MDR)</option>
                <option value="UK">UK — United Kingdom (UKCA)</option>
                <option value="US">US — United States (FDA / CDRH)</option>
                <option value="PK">PK — Pakistan (SCCI / DRAP)</option>
              </select>
            </div>
          </div>

          {/* Validity Range: Valid From & Valid Until */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cert-valid-from"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Valid From (Issue Date) *
              </label>
              <input
                id="cert-valid-from"
                type="date"
                value={validFrom}
                onChange={(e) => setValidFrom(e.target.value)}
                className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                  errors.validFrom ? "border-rose-500" : "border-steel-300"
                }`}
              />
              {errors.validFrom && (
                <p className="text-[10px] text-rose-600 mt-1">
                  {errors.validFrom}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cert-valid-until"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Valid Until (Expiration Date) *
              </label>
              <input
                id="cert-valid-until"
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className={`w-full p-2 bg-white border rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none ${
                  errors.validUntil ? "border-rose-500" : "border-steel-300"
                }`}
              />
              {errors.validUntil && (
                <p className="text-[10px] text-rose-600 mt-1">
                  {errors.validUntil}
                </p>
              )}
            </div>
          </div>

          {/* Device Classes */}
          <div>
            <label
              htmlFor="cert-device-classes"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Covered Device Classes (Comma Separated)
            </label>
            <input
              id="cert-device-classes"
              type="text"
              value={deviceClassesInput}
              onChange={(e) => setDeviceClassesInput(e.target.value)}
              placeholder="e.g. Class I, Class Ir, Class Is, Class IIa"
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Scope Description */}
          <div>
            <label
              htmlFor="cert-scope"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Accredited Scope Description
            </label>
            <textarea
              id="cert-scope"
              rows={3}
              value={scopeDescription}
              onChange={(e) => setScopeDescription(e.target.value)}
              placeholder="Detailed description of certified manufacturing steps, drop-forging, cleanroom packaging..."
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Document URL & Next Surveillance Audit */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cert-document-url"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Document PDF Path / Download URL
              </label>
              <input
                id="cert-document-url"
                type="text"
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="/certificates/iso-13485.pdf"
                className="w-full font-mono text-[11px] p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="cert-surveillance-audit"
                className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
              >
                Next Surveillance Audit Date
              </label>
              <input
                id="cert-surveillance-audit"
                type="date"
                value={nextSurveillanceAudit}
                onChange={(e) => setNextSurveillanceAudit(e.target.value)}
                className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
            </div>
          </div>

          {/* Lead Auditor Notes */}
          <div>
            <label
              htmlFor="cert-auditor-notes"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Lead Auditor Notes & Non-Conformance Log
            </label>
            <input
              id="cert-auditor-notes"
              type="text"
              value={leadAuditorNotes}
              onChange={(e) => setLeadAuditorNotes(e.target.value)}
              placeholder="e.g. Annual audit zero findings; passivation ASTM A967 verified."
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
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
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-petrol-700 hover:bg-petrol-600 text-white font-semibold rounded shadow-sm transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {isEditing ? "Save Changes" : "Create Certificate"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
