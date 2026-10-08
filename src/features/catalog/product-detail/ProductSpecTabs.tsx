import React, { useState } from "react";
import {
  FileText,
  ShieldCheck,
  Sparkles,
  Download,
} from "lucide-react";
import type { ProductDetailView, ProductVariantItem } from "@/lib/catalog";

export interface ProductSpecTabsProps {
  product: ProductDetailView;
  currentVariant: ProductVariantItem;
}

export function ProductSpecTabs({
  product,
  currentVariant,
}: ProductSpecTabsProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<"specs" | "regulatory" | "ifu">("specs");

  const specRows = [
    {
      param: "Catalog SKU",
      value: currentVariant.sku,
      reference: "Wrangler Calibrated Index",
    },
    {
      param: "Total Instrument Length",
      value: `${currentVariant.length_mm} mm (${currentVariant.length_inch} in)`,
      reference: product.tolerance_mm,
    },
    {
      param: "Metallurgical Alloy",
      value: product.material_grade,
      reference: "DIN EN ISO 7153-1 Material 1.4021",
    },
    {
      param: "Rockwell Hardness Rating",
      value: product.hardness_hrc,
      reference: "Rockwell C Scale (HRC)",
    },
    {
      param: "Tip Geometry & Configuration",
      value: currentVariant.tip_style,
      reference: "Laser-Milled Working Ends",
    },
    {
      param: "Surface Passivation & Finish",
      value: product.finish_type,
      reference: "ASTM A967 Theatre Anti-Glare",
    },
    {
      param: "Hinge & Joint Mechanism",
      value: product.joint_mechanism,
      reference: "Fatigue & Resilience Cycle Tested",
    },
    {
      param: "Reprocessing & Autoclave Life",
      value: product.autoclave_cycles,
      reference: "EN 285 Steam Sterilization",
    },
    {
      param: "Manufacturing Facility",
      value: product.country_of_origin,
      reference: "ISO 13485:2016 Certified Cleanroom",
    },
  ];

  return (
    <section className="rounded-sm border border-[var(--color-steel-200)] bg-white overflow-hidden shadow-2xs">
      {/* Tab Switcher Headers */}
      <div
        role="tablist"
        aria-label="Technical instrument documentation"
        className="flex border-b border-[var(--color-steel-200)] bg-[var(--color-steel-50)] overflow-x-auto"
      >
        <button
          type="button"
          role="tab"
          id="tab-specs"
          aria-selected={activeTab === "specs"}
          aria-controls="panel-specs"
          onClick={() => setActiveTab("specs")}
          className={`px-5 py-3.5 text-xs font-mono font-medium whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 -mb-px ${
            activeTab === "specs"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-800)] bg-white font-semibold"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span>1. Metallurgical Specifications</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-regulatory"
          aria-selected={activeTab === "regulatory"}
          aria-controls="panel-regulatory"
          onClick={() => setActiveTab("regulatory")}
          className={`px-5 py-3.5 text-xs font-mono font-medium whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 -mb-px ${
            activeTab === "regulatory"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-800)] bg-white font-semibold"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span>2. Regulatory & QA ({product.documents.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          id="tab-ifu"
          aria-selected={activeTab === "ifu"}
          aria-controls="panel-ifu"
          onClick={() => setActiveTab("ifu")}
          className={`px-5 py-3.5 text-xs font-mono font-medium whitespace-nowrap transition-colors flex items-center gap-2 border-b-2 -mb-px ${
            activeTab === "ifu"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-800)] bg-white font-semibold"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          <span>3. IFU & Sterilization Care</span>
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-5 sm:p-6">
        {/* Panel 1: Metallurgical Specifications Matrix */}
        {activeTab === "specs" && (
          <div
            id="panel-specs"
            role="tabpanel"
            aria-labelledby="tab-specs"
            className="space-y-4 animate-in fade-in duration-150"
          >
            <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-500)] pb-2 border-b border-[var(--color-steel-100)]">
              <span>Standard Specification Parameter</span>
              <span>Tolerance / ASTM Reference</span>
            </div>

            <div className="divide-y divide-[var(--color-steel-100)]">
              {specRows.map((row) => (
                <div
                  key={row.param}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs"
                >
                  <span className="font-mono text-[var(--color-steel-600)] sm:w-1/3">
                    {row.param}
                  </span>
                  <span className="font-semibold text-[var(--color-ink-950)] sm:w-1/3">
                    {row.value}
                  </span>
                  <span className="font-mono text-[var(--color-petrol-700)] text-right sm:w-1/3 text-[11px]">
                    {row.reference}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Panel 2: Regulatory & QA Certifications */}
        {activeTab === "regulatory" && (
          <div
            id="panel-regulatory"
            role="tabpanel"
            aria-labelledby="tab-regulatory"
            className="space-y-4 animate-in fade-in duration-150"
          >
            <p className="text-xs text-[var(--color-steel-600)]">
              Official institutional certification records verified under European Union MDR 2017/745 and ISO 13485:2016 quality management systems.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
              {product.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded border border-[var(--color-steel-200)] p-4 bg-[var(--color-steel-50)]/60 hover:bg-white hover:border-[var(--color-petrol-400)] transition-all flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-[var(--color-petrol-100)] text-[var(--color-petrol-800)]">
                        {doc.file_size_formatted}
                      </span>
                      <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
                    </div>
                    <h3 className="text-xs font-bold text-[var(--color-ink-950)] pt-1">
                      {doc.title}
                    </h3>
                    <p className="text-[11px] font-mono text-[var(--color-steel-500)]">
                      Authority: {doc.issuer}
                    </p>
                  </div>

                  <a
                    href={doc.file_url}
                    download
                    className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-900)] pt-1"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Audit Certificate</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Panel 3: Instructions for Use (IFU) & Care */}
        {activeTab === "ifu" && (
          <div
            id="panel-ifu"
            role="tabpanel"
            aria-labelledby="tab-ifu"
            className="space-y-5 animate-in fade-in duration-150"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Step 1: Decontamination */}
              <div className="rounded border border-[var(--color-steel-200)] p-4 bg-white space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink-950)]">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center font-mono text-xs">
                    1
                  </div>
                  <span>Enzymatic Ultrasonic Decontamination</span>
                </div>
                <p className="text-xs text-[var(--color-steel-600)] leading-relaxed pl-8">
                  {product.ifu_summary.ultrasonic_ph}. Submerge completely with jaws in the open unlocked position to ensure solution penetration into box joints.
                </p>
              </div>

              {/* Step 2: Lubrication */}
              <div className="rounded border border-[var(--color-steel-200)] p-4 bg-white space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink-950)]">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center font-mono text-xs">
                    2
                  </div>
                  <span>Hinge & Friction Lubrication</span>
                </div>
                <p className="text-xs text-[var(--color-steel-600)] leading-relaxed pl-8">
                  {product.ifu_summary.lubrication}. Prevents metal-on-metal micro-fretting and electrolytic pitting during thermal autoclave expansion.
                </p>
              </div>

              {/* Step 3: Sterilization */}
              <div className="rounded border border-[var(--color-steel-200)] p-4 bg-white space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink-950)]">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center font-mono text-xs">
                    3
                  </div>
                  <span>Pre-Vacuum Steam Autoclave Cycle</span>
                </div>
                <p className="text-xs text-[var(--color-steel-600)] leading-relaxed pl-8">
                  {product.ifu_summary.autoclave_temp}. Allow full drying phase before packaging removal to prevent condensate stain formation.
                </p>
              </div>

              {/* Step 4: Quality Inspection */}
              <div className="rounded border border-[var(--color-steel-200)] p-4 bg-white space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-ink-950)]">
                  <div className="w-6 h-6 rounded-full bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] flex items-center justify-center font-mono text-xs">
                    4
                  </div>
                  <span>Microscopic Visual Inspection</span>
                </div>
                <p className="text-xs text-[var(--color-steel-600)] leading-relaxed pl-8">
                  {product.ifu_summary.inspection}. Test cutting edges on latex testing tape or tissue simulants prior to surgical tray placement.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
