import React, { useState } from "react";
import { Eyebrow } from "@/components/patterns";
import { submitInquiry } from "@/lib/inquiries";
import { ArrowRight, CheckCircle2, FileUp, Loader2, Sparkles, AlertCircle } from "lucide-react";

export interface OemArtworkIntakeProps {
  onSuccess?: (inquiryId: string) => void;
}

const FINISH_OPTIONS = [
  { id: "satin", label: "Satin Matte (Anti-Glare / Bead Blasted)" },
  { id: "mirror", label: "High-Luster Mirror Polish" },
  { id: "tin-gold", label: "Titanium Nitride (TiN Gold Accents)" },
  { id: "ceramic-black", label: "TiAlN Black Ceramic Coated" },
];

const QUANTITY_OPTIONS = [
  { id: "50-100", label: "50 – 100 Units (Launch Tier)" },
  { id: "100-500", label: "100 – 500 Units (Distributor Standard)" },
  { id: "500-2500", label: "500 – 2,500 Units (Hospital Procurement)" },
  { id: "2500+", label: "2,500+ Units (Container / Tender Volume)" },
];

export function OemArtworkIntake({ onSuccess }: OemArtworkIntakeProps): React.JSX.Element {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company_name: "",
    country_code: "GB",
    brand_name: "",
    finish: "satin",
    quantity: "100-500",
    attachment_url: "",
    notes: "",
  });

  const [isLoading, setIsLoading] = useState(false);
  const [submittedInquiryId, setSubmittedInquiryId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setIsLoading(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const compiledMessage = [
        `[PRIVATE LABEL / OEM SPECIFICATION DOSSIER]`,
        `Brand Name: ${formData.brand_name || "Not Specified"}`,
        `Surface Finish: ${formData.finish}`,
        `Volume Tier: ${formData.quantity}`,
        `Artwork / Drawing URL: ${formData.attachment_url || "Will provide via email"}`,
        `Technical Notes: ${formData.notes || "Standard catalog OEM branding"}`,
      ].join("\n");

      const result = await submitInquiry({
        name: formData.name,
        email: formData.email,
        company_name: formData.company_name,
        country_code: formData.country_code.toUpperCase(),
        inquiry_type: "private_label_oem",
        message: compiledMessage,
        attachment_url: formData.attachment_url ? formData.attachment_url : null,
      });

      if (result.success && result.inquiryId) {
        setSubmittedInquiryId(result.inquiryId);
        if (onSuccess) {
          onSuccess(result.inquiryId);
        }
      } else {
        setFormError(result.error ?? "Failed to submit OEM intake dossier. Please check fields.");
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
      }
    } catch {
      setFormError("A network error occurred. Please contact export@wranglersurgical.com directly.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div data-testid="oem-artwork-intake" className="p-6 sm:p-10 bg-[var(--surface)] border border-[var(--border-default)] shadow-sm space-y-8">
      <div className="space-y-2 border-b border-[var(--border-subtle)] pb-6">
        <Eyebrow variant="tungsten">OEM SPECIFICATION & ARTWORK INTAKE</Eyebrow>
        <h3 className="text-xl sm:text-2xl font-bold font-heading text-[var(--text-primary)]">
          Submit Your Brand Artwork & Custom Tooling Request.
        </h3>
        <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-2xl">
          Attach your vector logo (AI, EPS, SVG, PDF) or CAD drawing (STEP, DWG, DXF). Our master tooling engineer will review tolerances within 24 hours.
        </p>
      </div>

      {submittedInquiryId ? (
        <div
          data-testid="oem-artwork-success"
          className="p-8 bg-[var(--color-success-tint)] border border-[var(--color-success-solid)]/30 text-center space-y-4"
        >
          <div className="w-12 h-12 rounded-full bg-[var(--color-success-solid)] text-white flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-lg font-bold font-heading text-[var(--text-primary)]">
              OEM Specification Dossier Successfully Received.
            </h4>
            <p className="text-xs text-[var(--text-muted)] max-w-md mx-auto">
              Our engineering office has received your branding and volume parameters. An OEM project manager will reply with tooling feasibility and proforma pricing.
            </p>
          </div>
          <div className="p-3 bg-[var(--surface)] border border-[var(--border-default)] inline-block text-xs font-mono">
            <span className="text-[var(--text-muted)]">REFERENCE CODE: </span>
            <span className="font-bold text-[var(--color-petrol-700)]">{submittedInquiryId}</span>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                setSubmittedInquiryId(null);
                setFormData({
                  name: "",
                  email: "",
                  company_name: "",
                  country_code: "GB",
                  brand_name: "",
                  finish: "satin",
                  quantity: "100-500",
                  attachment_url: "",
                  notes: "",
                });
              }}
              className="text-xs text-[var(--primary)] font-mono hover:underline focus-visible"
            >
              Submit Another OEM Request
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="oem-form">
          {formError && (
            <div className="p-4 bg-[var(--color-error-tint)] border-l-2 border-[var(--color-error-solid)] text-xs text-[var(--color-error-solid)] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Full Name */}
            <div className="space-y-1.5">
              <label htmlFor="oem-name" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Representative Name *
              </label>
              <input
                id="oem-name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Dr. Alistair Vance"
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              />
              {fieldErrors.name && (
                <p className="text-[11px] text-[var(--color-error-solid)] font-mono">{fieldErrors.name[0]}</p>
              )}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label htmlFor="oem-email" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Work / Company Email *
              </label>
              <input
                id="oem-email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="procurement@medicaldistributor.com"
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              />
              {fieldErrors.email && (
                <p className="text-[11px] text-[var(--color-error-solid)] font-mono">{fieldErrors.email[0]}</p>
              )}
            </div>

            {/* Company Name */}
            <div className="space-y-1.5">
              <label htmlFor="oem-company" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Company / Medical Brand Name *
              </label>
              <input
                id="oem-company"
                name="company_name"
                type="text"
                required
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Vance Surgical Ltd"
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              />
            </div>

            {/* Country Code */}
            <div className="space-y-1.5">
              <label htmlFor="oem-country" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Country ISO Code (2 Letters) *
              </label>
              <input
                id="oem-country"
                name="country_code"
                type="text"
                required
                maxLength={2}
                value={formData.country_code}
                onChange={handleChange}
                placeholder="GB, DE, US, FR, AE"
                className="w-full px-3.5 py-2.5 text-xs uppercase font-mono bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              />
              {fieldErrors.country_code && (
                <p className="text-[11px] text-[var(--color-error-solid)] font-mono">{fieldErrors.country_code[0]}</p>
              )}
            </div>

            {/* Brand Marking Text */}
            <div className="space-y-1.5">
              <label htmlFor="oem-brand" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Laser Etching Mark / Brand Name
              </label>
              <input
                id="oem-brand"
                name="brand_name"
                type="text"
                value={formData.brand_name}
                onChange={handleChange}
                placeholder="e.g. VANCE SURGICAL • CE 2797"
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              />
            </div>

            {/* Finish Selection */}
            <div className="space-y-1.5">
              <label htmlFor="oem-finish" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Desired Surface Finish
              </label>
              <select
                id="oem-finish"
                name="finish"
                value={formData.finish}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              >
                {FINISH_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Quantity Tier */}
            <div className="space-y-1.5">
              <label htmlFor="oem-quantity" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Estimated Volume Tier
              </label>
              <select
                id="oem-quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
              >
                {QUANTITY_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Attachment URL */}
            <div className="space-y-1.5">
              <label htmlFor="oem-attachment" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
                Vector Logo / CAD Blueprint URL
              </label>
              <div className="relative">
                <input
                  id="oem-attachment"
                  name="attachment_url"
                  type="url"
                  value={formData.attachment_url}
                  onChange={handleChange}
                  placeholder="https://wranglersurgical.com/uploads/your-drawing.step"
                  className="w-full pl-9 pr-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
                />
                <FileUp className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-3" />
              </div>
              {fieldErrors.attachment_url ? (
                <p className="text-[11px] text-[var(--color-error-solid)] font-mono">{fieldErrors.attachment_url[0]}</p>
              ) : (
                <p className="text-[10px] text-[var(--text-muted)] font-mono">
                  Provide HTTPS link hosted on *.wranglersurgical.com or *.supabase.co (or reply via email later).
                </p>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1.5">
            <label htmlFor="oem-notes" className="text-xs font-mono uppercase tracking-wider text-[var(--text-primary)] block font-semibold">
              Instrument Types & Special Requirements
            </label>
            <textarea
              id="oem-notes"
              name="notes"
              rows={3}
              value={formData.notes}
              onChange={handleChange}
              placeholder="List SKUs or categories (e.g. 200 units Metzenbaum scissors 14cm with TC gold ring handles, individual sterile Tyvek pouches)..."
              className="w-full px-3.5 py-2.5 text-xs bg-[var(--canvas)] border border-[var(--border-strong)] rounded-sm focus-visible"
            />
          </div>

          {/* Submit Action Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-[11px] text-[var(--text-muted)] font-mono">
              Protected by notified body ISO 13485:2016 non-disclosure protocol.
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono uppercase font-bold tracking-wider rounded-sm transition-colors shadow-sm focus-visible disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Transmitting Dossier...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                  <span>Transmit OEM Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
