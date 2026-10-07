import React, { useState } from "react";
import {
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  MessageSquare,
  Minus,
  Paperclip,
  Plus,
  RotateCcw,
  Send,
  ShieldCheck,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { QuoteFormData, QuoteItem, QuoteSubmissionResult } from "./types";
import sampleCatalog from "@/../data/sample-catalog.json";

interface QuoteBuilderProps {
  initialEmail?: string;
  initialSku?: string;
  initialQuery?: string;
}

const DEFAULT_SAMPLE_ITEMS: QuoteItem[] = [
  {
    id: "item-1",
    sku: "WR-101-120",
    name: "Adson Tissue Forceps 120mm (1x2 Teeth)",
    category: "forceps",
    quantity: 50,
    finish: "satin_matte",
    laserEtching: "Standard Hospital Batch",
    packaging: "bulk_polybag",
  },
  {
    id: "item-2",
    sku: "WR-204-145",
    name: "Metzenbaum Dissecting Scissors 145mm Curved (Triple-Forged)",
    category: "scissors-shears",
    quantity: 100,
    finish: "satin_matte",
    laserEtching: "None / Factory Default",
    packaging: "sterile_pouch",
  },
];

export function QuoteBuilder({
  initialEmail = "",
  initialSku = "",
  initialQuery = "",
}: QuoteBuilderProps): React.JSX.Element {
  // Line items state
  const [items, setItems] = useState<QuoteItem[]>(() => {
    if (initialSku) {
      const found = sampleCatalog.find(
        (p) => p.sku.toLowerCase() === initialSku.toLowerCase()
      );
      if (found) {
        return [
          {
            id: `item-${Date.now()}`,
            sku: found.sku,
            name: found.name,
            category: found.category_slug,
            quantity: 25,
            finish: "satin_matte",
            laserEtching: "",
            packaging: "bulk_polybag",
          },
        ];
      }
    }
    if (initialQuery) {
      return [
        {
          id: `item-${Date.now()}`,
          sku: "CUSTOM-SPEC",
          name: `Custom Forged Instrument: ${initialQuery}`,
          category: "custom",
          quantity: 20,
          finish: "satin_matte",
          laserEtching: "",
          packaging: "bulk_polybag",
        },
      ];
    }
    return DEFAULT_SAMPLE_ITEMS;
  });

  // Selected new catalog SKU to add
  const [selectedSkuToAdd, setSelectedSkuToAdd] = useState("");

  // Form parameters state
  const [formData, setFormData] = useState<QuoteFormData>({
    procurementType: "hospital_clinic",
    organizationName: "",
    contactName: "",
    email: initialEmail,
    phone: "",
    country: "United Kingdom",
    destinationPort: "London Heathrow Air Cargo (LHR)",
    incoterm: "FOB (Free on Board - Sialkot / Karachi Airport)",
    targetDate: "",
    notes: "",
    lawfulUseAgreed: true,
    uploadedFiles: [],
  });

  const [simulatedFiles, setSimulatedFiles] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<QuoteSubmissionResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Line item manipulation handlers
  const updateQuantity = (id: string, delta: number): void => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const newQty = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      })
    );
  };

  const removeItem = (id: string): void => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const updateItemFinish = (
    id: string,
    finish: QuoteItem["finish"]
  ): void => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, finish } : item))
    );
  };

  const updateItemEtching = (id: string, laserEtching: string): void => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, laserEtching } : item))
    );
  };

  const updateItemPackaging = (
    id: string,
    packaging: QuoteItem["packaging"]
  ): void => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, packaging } : item))
    );
  };

  const handleAddCatalogItem = (): void => {
    if (!selectedSkuToAdd) return;
    const prod = sampleCatalog.find((p) => p.sku === selectedSkuToAdd);
    if (!prod) return;

    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${Math.random()}`,
        sku: prod.sku,
        name: prod.name,
        category: prod.category_slug,
        quantity: prod.moq || 10,
        finish: "satin_matte",
        laserEtching: "",
        packaging: "bulk_polybag",
      },
    ]);
    setSelectedSkuToAdd("");
  };

  const handleAddCustomLine = (): void => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        sku: "CUSTOM-SPEC",
        name: "Custom Forged Specialty Pattern / OEM Specification",
        category: "custom",
        quantity: 50,
        finish: "satin_matte",
        laserEtching: "Custom Laser Marking",
        packaging: "bulk_polybag",
      },
    ]);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const fileNames = Array.from(files).map((f) => f.name);
      setSimulatedFiles((prev) => [...prev, ...fileNames]);
    }
  };

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (items.length === 0) {
      alert("Please include at least one instrument in your RFQ basket.");
      return;
    }
    if (!formData.email) {
      alert("Please provide a corporate or institutional email address.");
      return;
    }
    if (!formData.lawfulUseAgreed) {
      alert("Please verify lawful medical supply compliance.");
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const generatedRef = `RFQ-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmissionResult({
        referenceId: generatedRef,
        submittedAt: new Date().toISOString(),
        data: {
          ...formData,
          uploadedFiles: simulatedFiles,
        },
        items,
      });
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 400);
  };

  const copyRefToClipboard = (): void => {
    if (!submissionResult) return;
    navigator.clipboard.writeText(submissionResult.referenceId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const totalUnits = items.reduce((acc, curr) => acc + curr.quantity, 0);

  // If already submitted, render confirmation view
  if (submissionResult) {
    const directorWhatsapp = `https://wa.me/923001234567?text=${encodeURIComponent(
      `Hello Wrangler Surgical Export Director, I have submitted RFQ Dossier ${submissionResult.referenceId} for ${totalUnits} units (${submissionResult.data.organizationName || submissionResult.data.contactName}). Please confirm receipt.`
    )}`;

    return (
      <div className="py-12 sm:py-16">
        <div className="container-page max-w-4xl space-y-8">
          {/* Confirmation Header Card */}
          <div className="bg-[var(--color-ink-950)] text-white p-8 sm:p-10 rounded-sm border border-[var(--color-ink-800)] shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-petrol-600)]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-start gap-4">
              <div className="p-3 rounded-sm bg-[var(--color-petrol-900)] text-[var(--color-petrol-300)] border border-[var(--color-petrol-700)]">
                <CheckCircle2 className="w-8 h-8 text-[var(--color-tungsten-400)]" />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-widest text-[var(--color-tungsten-400)]">
                  FORMAL RFQ DOSSIER TRANSMITTED
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold font-heading">
                  Request for Quotation Successfully Lodged
                </h1>
                <p className="text-sm text-[var(--color-steel-300)] max-w-2xl leading-relaxed">
                  Your instrument schedule has been routed directly to the Sialkot Forge Export Directorate and Commercial Quotation Desk. An official Proforma Invoice with unit costs, Incoterms freight charges, and CE MDR batch documentation will be dispatched within ≤ 24 Hours.
                </p>
              </div>
            </div>

            {/* Reference Identifier Box */}
            <div className="mt-8 pt-6 border-t border-[var(--color-ink-800)] flex flex-wrap items-center justify-between gap-4 bg-[var(--color-ink-900)] p-5 rounded-sm">
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--color-steel-400)]">
                  OFFICIAL RFQ REFERENCE IDENTIFIER
                </div>
                <div className="text-xl sm:text-2xl font-mono font-bold text-white tracking-wider">
                  {submissionResult.referenceId}
                </div>
              </div>
              <button
                type="button"
                onClick={copyRefToClipboard}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-[var(--color-ink-800)] hover:bg-[var(--color-ink-700)] text-xs font-mono uppercase tracking-wider text-[var(--color-steel-200)] hover:text-white transition-colors focus-visible"
              >
                <Copy className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                <span>{copied ? "Copied to Clipboard" : "Copy Reference"}</span>
              </button>
            </div>

            {/* Direct Escalation CTAs */}
            <div className="mt-6 flex flex-wrap gap-4">
              <a
                href={directorWhatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Connect with Export Director on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] border border-[var(--color-ink-800)] text-white text-xs font-semibold uppercase tracking-wider transition-colors focus-visible"
              >
                <Download className="w-4 h-4 text-[var(--color-steel-400)]" />
                <span>Print RFQ Dossier Summary</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSubmissionResult(null);
                  setItems(DEFAULT_SAMPLE_ITEMS);
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-sm text-xs font-mono uppercase text-[var(--color-steel-400)] hover:text-white transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start New Quote</span>
              </button>
            </div>
          </div>

          {/* Dossier Summary Breakdown */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <h2 className="text-base font-bold font-heading text-[var(--color-ink-950)] flex items-center justify-between">
              <span>Dossier Line Items ({items.length} SKUs · {totalUnits} Units)</span>
              <span className="text-xs font-mono text-[var(--color-steel-500)] font-normal">
                Destination: {submissionResult.data.destinationPort}
              </span>
            </h2>

            <div className="divide-y divide-[var(--color-steel-200)]">
              {items.map((item) => (
                <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-mono font-bold text-[var(--color-ink-950)]">
                      {item.sku} — {item.name}
                    </div>
                    <div className="text-[var(--color-steel-600)] text-[11px] mt-0.5">
                      Finish: {item.finish} · Packaging: {item.packaging} · Etching: {item.laserEtching || "None"}
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-3 py-1 rounded-sm w-fit">
                    Qty: {item.quantity} units
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[var(--color-steel-200)] grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono text-[var(--color-steel-600)]">
              <div>
                <span className="text-[var(--color-steel-400)] block">ORGANIZATION:</span>
                <span className="font-semibold text-[var(--color-ink-900)]">
                  {submissionResult.data.organizationName || "Direct Procurement"}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-steel-400)] block">CONTACT EMAIL:</span>
                <span className="font-semibold text-[var(--color-ink-900)]">
                  {submissionResult.data.email}
                </span>
              </div>
              <div>
                <span className="text-[var(--color-steel-400)] block">REQUESTED INCOTERM:</span>
                <span className="font-semibold text-[var(--color-ink-900)]">
                  {submissionResult.data.incoterm}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12">
      <div className="container-page max-w-5xl space-y-8">
        {/* Header Eyebrow & Hero Callout */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-tungsten-600)] font-semibold uppercase tracking-wider">
            <FileSpreadsheet className="w-4 h-4 text-[var(--color-tungsten-500)]" />
            <span>OFFICIAL REQUEST FOR QUOTATION (RFQ) · FACTORY-DIRECT SIALKOT INTAKE</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--color-ink-950)] tracking-tight">
            Institutional RFQ Dossier & Custom Forge Quotation
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-steel-600)] max-w-3xl leading-relaxed">
            Construct your tender schedule or private-label instrument line. Every quote includes factory-direct unit pricing, Incoterms 2020 cargo schedules, and verifiable CE MDR / ISO 13485:2016 compliance declarations within ≤ 24 Hours.
          </p>
        </div>

        {/* 3-Step Guided Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Step 1: Selected Instruments & Specifications */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-steel-200)] pb-4">
              <div>
                <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                  STEP 01 OF 03
                </div>
                <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)]">
                  Selected Instruments & Specifications ({items.length} SKUs · {totalUnits} Units)
                </h2>
              </div>

              {/* Add instrument controls */}
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedSkuToAdd}
                  onChange={(e) => setSelectedSkuToAdd(e.target.value)}
                  aria-label="Select catalog SKU to add"
                  className="text-xs px-3 py-1.5 rounded-sm border border-[var(--color-steel-300)] bg-[var(--color-steel-50)] text-[var(--color-ink-900)] focus:ring-1 focus:ring-[var(--color-petrol-500)]"
                >
                  <option value="">+ Add SKU from Catalog...</option>
                  {sampleCatalog.map((p) => (
                    <option key={p.sku} value={p.sku}>
                      {p.sku} — {p.name}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAddCatalogItem}
                  disabled={!selectedSkuToAdd}
                  className="px-3 py-1.5 rounded-sm bg-[var(--color-steel-800)] hover:bg-[var(--color-steel-900)] disabled:opacity-40 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Add
                </button>

                <button
                  type="button"
                  onClick={handleAddCustomLine}
                  className="px-3 py-1.5 rounded-sm bg-[var(--color-petrol-50)] hover:bg-[var(--color-petrol-100)] border border-[var(--color-petrol-300)] text-[var(--color-petrol-700)] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  + Custom Line
                </button>
              </div>
            </div>

            {/* Line items list */}
            {items.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-[var(--color-steel-300)] rounded-sm space-y-3">
                <FileSpreadsheet className="w-8 h-8 mx-auto text-[var(--color-steel-400)]" />
                <p className="text-sm font-medium text-[var(--color-steel-600)]">
                  Your RFQ basket is currently empty.
                </p>
                <p className="text-xs text-[var(--color-steel-500)]">
                  Select a product from the dropdown above or add custom blueprint requirements.
                </p>
                <button
                  type="button"
                  onClick={() => setItems(DEFAULT_SAMPLE_ITEMS)}
                  className="px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Load Recommended Clinical Set
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--color-steel-200)]">
                {items.map((item) => (
                  <div key={item.id} data-testid={`quote-item-${item.sku}`} className="py-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 rounded border border-[var(--color-petrol-200)]">
                            {item.sku}
                          </span>
                          <span className="text-xs font-semibold text-[var(--color-ink-950)]">
                            {item.name}
                          </span>
                        </div>
                      </div>

                      {/* Quantity counter */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center border border-[var(--color-steel-300)] rounded-sm bg-[var(--color-steel-50)] overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, -10)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="p-1.5 hover:bg-[var(--color-steel-200)] text-[var(--color-steel-600)] transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span
                            data-testid={`quantity-${item.sku}`}
                            className="px-3 text-xs font-mono font-bold text-[var(--color-ink-900)] min-w-14 text-center"
                          >
                            {item.quantity} units
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, 10)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="p-1.5 hover:bg-[var(--color-steel-200)] text-[var(--color-steel-600)] transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          aria-label={`Remove ${item.name} from quote`}
                          className="p-1.5 text-[var(--color-steel-400)] hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Specification Options Bar */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[var(--color-steel-50)] p-3 rounded-sm border border-[var(--color-steel-200)] text-xs">
                      <div>
                        <label className="block text-[10px] font-mono text-[var(--color-steel-500)] uppercase mb-1">
                          Surface Finish
                        </label>
                        <select
                          value={item.finish}
                          onChange={(e) =>
                            updateItemFinish(
                              item.id,
                              e.target.value as QuoteItem["finish"]
                            )
                          }
                          aria-label="Surface Finish"
                          className="w-full text-xs p-1.5 rounded-sm border border-[var(--color-steel-300)] bg-white text-[var(--color-ink-900)]"
                        >
                          <option value="satin_matte">Satin Anti-Glare (Standard)</option>
                          <option value="mirror_polish">Mirror Polish</option>
                          <option value="titanium_nitride_gold">Titanium Nitride TC Gold</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-[var(--color-steel-500)] uppercase mb-1">
                          Custom Laser Etching
                        </label>
                        <input
                          type="text"
                          value={item.laserEtching}
                          onChange={(e) => updateItemEtching(item.id, e.target.value)}
                          placeholder="e.g. NHS Trust / Clinic Code"
                          aria-label="Laser Etching Text"
                          className="w-full text-xs p-1.5 rounded-sm border border-[var(--color-steel-300)] bg-white text-[var(--color-ink-900)] placeholder:text-[var(--color-steel-400)]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono text-[var(--color-steel-500)] uppercase mb-1">
                          Unit Packaging
                        </label>
                        <select
                          value={item.packaging}
                          onChange={(e) =>
                            updateItemPackaging(
                              item.id,
                              e.target.value as QuoteItem["packaging"]
                            )
                          }
                          aria-label="Unit Packaging"
                          className="w-full text-xs p-1.5 rounded-sm border border-[var(--color-steel-300)] bg-white text-[var(--color-ink-900)]"
                        >
                          <option value="bulk_polybag">Bulk Export Polybag</option>
                          <option value="sterile_pouch">Sterile Peel Pouch (ISO 11607)</option>
                          <option value="custom_rigid_box">Custom Printed Brand Box</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Step 2: Institutional & Freight Parameters */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="border-b border-[var(--color-steel-200)] pb-4">
              <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                STEP 02 OF 03
              </div>
              <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)]">
                Institutional & Freight Parameters
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Procurement Classification *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "hospital_clinic", label: "Hospital / Clinic" },
                    { id: "distributor_importer", label: "Medical Distributor" },
                    { id: "oem_private_label", label: "OEM Private Label" },
                    { id: "individual_practice", label: "Private Practice" },
                  ].map((type) => (
                    <label
                      key={type.id}
                      className={`flex items-center gap-2 p-2.5 rounded-sm border cursor-pointer text-xs transition-colors ${
                        formData.procurementType === type.id
                          ? "border-[var(--color-petrol-600)] bg-[var(--color-petrol-50)] text-[var(--color-petrol-900)] font-semibold"
                          : "border-[var(--color-steel-200)] hover:bg-[var(--color-steel-50)] text-[var(--color-steel-700)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="procurementType"
                        checked={formData.procurementType === type.id}
                        onChange={() =>
                          setFormData((prev) => ({
                            ...prev,
                            procurementType: type.id as QuoteFormData["procurementType"],
                          }))
                        }
                        className="text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)]"
                      />
                      <span>{type.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Institution / Company Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.organizationName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, organizationName: e.target.value }))
                  }
                  placeholder="e.g. St. Thomas Hospital NHS Trust"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Procurement Officer / Contact Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contactName}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, contactName: e.target.value }))
                  }
                  placeholder="e.g. Dr. Jonathan Davies / Procurement Director"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Institutional Email Address * (Proforma Invoice destination)
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="procurement@hospital.org"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Direct Phone / WhatsApp (with country code)
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+44 7911 123456"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Destination Country *
                </label>
                <select
                  value={formData.country}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, country: e.target.value }))
                  }
                  aria-label="Destination Country"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] bg-white"
                >
                  <option value="United Kingdom">United Kingdom</option>
                  <option value="United States">United States</option>
                  <option value="Germany">Germany (EU)</option>
                  <option value="Saudi Arabia">Saudi Arabia (KSA)</option>
                  <option value="United Arab Emirates">United Arab Emirates (UAE)</option>
                  <option value="Pakistan">Pakistan (Domestic Direct)</option>
                  <option value="Other International">Other Global Corridor</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Requested Incoterm (Incoterms® 2020)
                </label>
                <select
                  value={formData.incoterm}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      incoterm: e.target.value as QuoteFormData["incoterm"],
                    }))
                  }
                  aria-label="Requested Incoterm"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] bg-white"
                >
                  <option value="FOB (Free on Board - Sialkot / Karachi Airport)">
                    FOB (Free on Board - Sialkot / Karachi Airport)
                  </option>
                  <option value="CIF (Cost, Insurance & Freight)">
                    CIF (Cost, Insurance & Freight)
                  </option>
                  <option value="CFR (Cost and Freight)">CFR (Cost and Freight)</option>
                  <option value="EXW (Ex Works Sialkot Factory)">
                    EXW (Ex Works Sialkot Factory)
                  </option>
                  <option value="DDP (Delivered Duty Paid)">
                    DDP (Delivered Duty Paid - Select Destinations)
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-[var(--color-ink-900)] mb-1">
                  Destination Cargo Port / Dry Port
                </label>
                <input
                  type="text"
                  value={formData.destinationPort}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, destinationPort: e.target.value }))
                  }
                  placeholder="e.g. London Heathrow (LHR) / JFK Cargo / Dubai (DXB)"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>
            </div>
          </div>

          {/* Step 3: Drawings, Specifications & Uploads */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="border-b border-[var(--color-steel-200)] pb-4">
              <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                STEP 03 OF 03
              </div>
              <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)]">
                Drawings, Blueprints & Tender Documents (Optional)
              </h2>
            </div>

            {/* Drag & Drop Upload Zone */}
            <div className="border-2 border-dashed border-[var(--color-steel-300)] hover:border-[var(--color-petrol-500)] rounded-sm p-6 text-center space-y-3 bg-[var(--color-steel-50)]/50 transition-colors relative">
              <input
                type="file"
                multiple
                onChange={handleFileUpload}
                accept=".pdf,.dwg,.dxf,.step,.xlsx,.csv,.zip,.png,.jpg,.svg"
                aria-label="Upload BOQ or blueprints"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <UploadCloud className="w-8 h-8 mx-auto text-[var(--color-petrol-600)]" />
              <div>
                <p className="text-xs font-semibold text-[var(--color-ink-900)]">
                  Click or drag CAD blueprints, tender BOQ (.xlsx), or custom specs here
                </p>
                <p className="text-[11px] text-[var(--color-steel-500)] mt-0.5">
                  Accepts PDF, DWG, DXF, XLSX, CSV, STEP, SVG, ZIP (up to 50 MB per file)
                </p>
              </div>

              {simulatedFiles.length > 0 && (
                <div className="pt-3 flex flex-wrap gap-2 justify-center">
                  {simulatedFiles.map((fn, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-petrol-100)] text-[var(--color-petrol-800)] text-[11px] font-mono font-medium"
                    >
                      <Paperclip className="w-3 h-3" />
                      <span>{fn}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Special technical notes */}
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink-900)] mb-1">
                Metallurgical Specifications, Tolerances, or Delivery Directives
              </label>
              <textarea
                rows={3}
                value={formData.notes}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, notes: e.target.value }))
                }
                placeholder="Mention any custom hardness requirements (e.g. 52-54 HRC), special titanium coatings, sterile pouch label requirements, or tender deadline..."
                className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
              />
            </div>

            {/* Lawful medical supply compliance check */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.lawfulUseAgreed}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      lawfulUseAgreed: e.target.checked,
                    }))
                  }
                  className="mt-0.5 text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)] rounded-sm"
                />
                <span className="text-xs text-[var(--color-steel-600)] leading-normal">
                  I certify that these instruments are intended for lawful healthcare, clinical research, or medical device distribution. I request formal factory-direct pricing with ISO 13485:2016 and CE MDR conformity certificates.
                </span>
              </label>
            </div>

            {/* Submit Action Strip */}
            <div className="pt-4 border-t border-[var(--color-steel-200)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-4 text-xs font-mono text-[var(--color-steel-500)]">
                <span className="flex items-center gap-1.5 text-[var(--color-petrol-700)]">
                  <ShieldCheck className="w-4 h-4 text-[var(--color-tungsten-500)]" />
                  <span>ISO 13485:2016 Verified Forge</span>
                </span>
                <span>·</span>
                <span>Response SLA: ≤ 24 Hours</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || items.length === 0}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
              >
                <span>{isSubmitting ? "Transmitting Dossier..." : "Submit Official RFQ Dossier"}</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
