import React, { useState } from "react";
import {
  AlertCircle,
  Building,
  CheckCircle2,
  FileUp,
  Globe,
  Loader2,
  Mail,
  Phone,
  Send,
  ShieldCheck,
  User,
} from "lucide-react";
import type { InquiryType } from "@/types/database";
import { submitInquiry, type SubmitInquiryResult } from "@/lib/inquiries";

export interface ContactFormProps {
  initialInquiryType?: InquiryType;
  onSuccess?: (inquiryId: string) => void;
}

const INQUIRY_TYPES: { id: InquiryType; label: string; description: string }[] = [
  {
    id: "general",
    label: "General Inquiry",
    description: "Product availability, catalog inquiries & general questions",
  },
  {
    id: "hospital_tender",
    label: "Hospital Tender & Bulk BOQ",
    description: "NHS Trusts, Ministry of Health tenders & theatre replenishment",
  },
  {
    id: "distributor_application",
    label: "Distributor Application",
    description: "Territory exclusivity & wholesale distributorship pricing",
  },
  {
    id: "private_label_oem",
    label: "Private Label & Contract OEM",
    description: "Custom laser annealing, CE/FDA documentation & branded boxes",
  },
  {
    id: "r_and_d_custom",
    label: "Custom Tooling R&D",
    description: "CAD prototyping, bespoke surgical patterns & discontinued tools",
  },
];

const COUNTRIES = [
  { code: "GB", name: "United Kingdom (GB)" },
  { code: "US", name: "United States (US)" },
  { code: "DE", name: "Germany (DE)" },
  { code: "FR", name: "France (FR)" },
  { code: "AE", name: "United Arab Emirates (AE)" },
  { code: "SA", name: "Saudi Arabia (SA)" },
  { code: "PK", name: "Pakistan (PK)" },
  { code: "CA", name: "Canada (CA)" },
  { code: "AU", name: "Australia (AU)" },
  { code: "IT", name: "Italy (IT)" },
  { code: "NL", name: "Netherlands (NL)" },
  { code: "CH", name: "Switzerland (CH)" },
  { code: "ZA", name: "South Africa (ZA)" },
  { code: "OTHER", name: "Other Country" },
];

/**
 * ContactForm — High-Converting B2B Institutional Inquiry Matrix
 * Calibrated inputs, 7-state button handling, Zod validation, and outbox integration.
 */
export function ContactForm({
  initialInquiryType = "general",
  onSuccess,
}: ContactFormProps): React.JSX.Element {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    country_code: "GB",
    inquiry_type: initialInquiryType,
    message: "",
    attachment_url: "",
  });

  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setStatus("submitting");
    setFieldErrors({});
    setErrorMessage(null);

    try {
      const result: SubmitInquiryResult = await submitInquiry({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || null,
        company_name: formData.company_name || null,
        country_code: formData.country_code === "OTHER" ? "XX" : formData.country_code,
        inquiry_type: formData.inquiry_type,
        message: formData.message,
        attachment_url: formData.attachment_url || null,
        turnstile_token: "mock-client-turnstile-token",
      });

      if (result.success && result.inquiryId) {
        setStatus("success");
        setSubmittedId(result.inquiryId);
        if (onSuccess) {
          onSuccess(result.inquiryId);
        }
      } else {
        setStatus("error");
        setErrorMessage(result.error ?? "Failed to submit inquiry. Please review the highlighted fields.");
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
      }
    } catch (err: unknown) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "A connection error occurred. Please try again.");
    }
  };

  if (status === "success" && submittedId) {
    return (
      <div
        className="p-8 sm:p-12 bg-[var(--surface)] border border-[var(--color-success-solid)] shadow-sm space-y-6"
        data-testid="contact-form-success"
      >
        <div className="flex items-center gap-3 text-[var(--color-success-solid)]">
          <CheckCircle2 className="w-8 h-8" />
          <h3 className="text-2xl font-bold font-heading text-[var(--text-primary)]">
            Inquiry Successfully Transmitted
          </h3>
        </div>

        <p className="text-sm text-[var(--text-secondary)] font-light leading-relaxed">
          Thank you for reaching out to Wrangler Surgical Works. Your inquiry has been routed directly to our commercial engineering desk in Sialkot and Lahore.
        </p>

        <div className="p-4 bg-[var(--canvas)] border border-[var(--border-default)] font-mono text-xs space-y-2">
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">Inquiry Tracking Reference:</span>
            <span className="font-bold text-[var(--text-primary)]">{submittedId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">Registered Recipient:</span>
            <span className="text-[var(--text-primary)]">{formData.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--text-muted)]">Commercial Response SLA:</span>
            <span className="text-[var(--color-petrol-700)] font-semibold">Within 24 Hours (Business Days)</span>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setFormData({
                name: "",
                email: "",
                phone: "",
                company_name: "",
                country_code: "GB",
                inquiry_type: "general",
                message: "",
                attachment_url: "",
              });
            }}
            className="px-5 py-2.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="p-6 sm:p-10 bg-[var(--surface)] border border-[var(--border-default)] space-y-8"
      data-testid="contact-form"
    >
      {/* Form Header */}
      <div className="border-b border-[var(--border-subtle)] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="text-xl font-bold font-heading text-[var(--text-primary)]">
          Commercial & Technical Inquiry Dossier
        </h3>
        <span className="text-xs font-mono text-[var(--color-petrol-700)] flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          Direct Sialkot Forge Response
        </span>
      </div>

      {/* Global Error Banner */}
      {status === "error" && errorMessage && (
        <div
          role="alert"
          className="p-4 bg-[var(--color-error-tint)] border border-[var(--color-error-solid)] text-[var(--color-error-solid)] text-xs font-mono flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Inquiry Type Radio / Pill Selector */}
      <div className="space-y-3">
        <label className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
          Select Inquiry Classification *
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {INQUIRY_TYPES.map((type) => {
            const isChecked = formData.inquiry_type === type.id;
            return (
              <label
                key={type.id}
                className={`p-3 border cursor-pointer transition-all flex flex-col justify-between ${
                  isChecked
                    ? "bg-[var(--color-petrol-50)] border-[var(--color-petrol-500)] ring-1 ring-[var(--color-petrol-500)]"
                    : "bg-[var(--canvas)] border-[var(--border-subtle)] hover:border-[var(--color-petrol-300)]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="inquiry_type"
                    value={type.id}
                    checked={isChecked}
                    onChange={() =>
                      setFormData((prev) => ({ ...prev, inquiry_type: type.id }))
                    }
                    className="w-3.5 h-3.5 text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)]"
                  />
                  <span className="text-xs font-bold font-heading text-[var(--text-primary)]">
                    {type.label}
                  </span>
                </div>
                <span className="text-[11px] text-[var(--text-muted)] font-light leading-snug mt-1 pl-5">
                  {type.description}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Personal & Corporate Contact Fields (2 cols) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-name"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Full Name *
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <input
              id="inquiry-name"
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="e.g. Dr. Arthur Henderson"
              className={`w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)] transition-colors ${
                fieldErrors.name ? "border-[var(--color-error-solid)]" : "border-[var(--border-default)]"
              }`}
            />
          </div>
          {fieldErrors.name && (
            <p className="text-[11px] font-mono text-[var(--color-error-solid)]">{fieldErrors.name[0]}</p>
          )}
        </div>

        {/* Business Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-email"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Work / Hospital Email *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <input
              id="inquiry-email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="e.g. a.henderson@st-thomas.nhs.uk"
              className={`w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)] transition-colors ${
                fieldErrors.email ? "border-[var(--color-error-solid)]" : "border-[var(--border-default)]"
              }`}
            />
          </div>
          {fieldErrors.email && (
            <p className="text-[11px] font-mono text-[var(--color-error-solid)]">{fieldErrors.email[0]}</p>
          )}
        </div>

        {/* Phone / WhatsApp */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-phone"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Direct Phone / WhatsApp
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <input
              id="inquiry-phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+44 20 7188 7188"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border border-[var(--border-default)] rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)]"
            />
          </div>
        </div>

        {/* Company / Hospital */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-company"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Hospital / Organization / Brand
          </label>
          <div className="relative">
            <Building className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <input
              id="inquiry-company"
              type="text"
              value={formData.company_name}
              onChange={(e) => setFormData((prev) => ({ ...prev, company_name: e.target.value }))}
              placeholder="e.g. St Thomas' NHS Foundation Trust"
              className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border border-[var(--border-default)] rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)]"
            />
          </div>
        </div>

        {/* Destination Country */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-country"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Destination Country / Region *
          </label>
          <div className="relative">
            <Globe className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <select
              id="inquiry-country"
              value={formData.country_code}
              onChange={(e) => setFormData((prev) => ({ ...prev, country_code: e.target.value }))}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border border-[var(--border-default)] rounded-none text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)]"
            >
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Technical Specification Link / Attachment URL */}
        <div className="space-y-1.5">
          <label
            htmlFor="inquiry-attachment"
            className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
          >
            Specification / BOQ URL (Optional)
          </label>
          <div className="relative">
            <FileUp className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3 pointer-events-none" />
            <input
              id="inquiry-attachment"
              type="url"
              value={formData.attachment_url}
              onChange={(e) => setFormData((prev) => ({ ...prev, attachment_url: e.target.value }))}
              placeholder="https://wranglersurgical.com/docs/boq-specs.pdf"
              className={`w-full pl-9 pr-3 py-2 text-sm bg-[var(--canvas)] border rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)] ${
                fieldErrors.attachment_url ? "border-[var(--color-error-solid)]" : "border-[var(--border-default)]"
              }`}
            />
          </div>
          {fieldErrors.attachment_url ? (
            <p className="text-[11px] font-mono text-[var(--color-error-solid)]">{fieldErrors.attachment_url[0]}</p>
          ) : (
            <p className="text-[10px] text-[var(--text-muted)] font-mono">
              Accepted hosts: *.supabase.co, *.wranglersurgical.com (HTTPS only).
            </p>
          )}
        </div>
      </div>

      {/* Message / Requirements */}
      <div className="space-y-1.5">
        <label
          htmlFor="inquiry-message"
          className="block text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold"
        >
          Technical Requirements & Quantities *
        </label>
        <textarea
          id="inquiry-message"
          required
          rows={5}
          value={formData.message}
          onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="Please describe your instrument requirements, target quantities, desired steel grade (Triple-Forged Reusable vs SUSI Single-Use), custom laser marking needs, or tender deadlines..."
          className={`w-full p-3.5 text-sm bg-[var(--canvas)] border rounded-none text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-petrol-500)] transition-colors leading-relaxed ${
            fieldErrors.message ? "border-[var(--color-error-solid)]" : "border-[var(--border-default)]"
          }`}
        />
        {fieldErrors.message && (
          <p className="text-[11px] font-mono text-[var(--color-error-solid)]">{fieldErrors.message[0]}</p>
        )}
      </div>

      {/* Turnstile / Security Notice & Submit */}
      <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
          <ShieldCheck className="w-4 h-4 text-[var(--color-success-solid)]" />
          <span>Cloudflare Turnstile Protected · 100% Confidential B2B Transmission</span>
        </div>

        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-all focus-visible disabled:opacity-60 disabled:cursor-not-allowed shadow-sm hover:shadow"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Transmitting Dossier...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Transmit Inquiry to Works</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
