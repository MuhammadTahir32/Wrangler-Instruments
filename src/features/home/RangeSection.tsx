import React, { useState } from "react";
import { ArrowRight, ChevronRight, Layers, Sparkles } from "lucide-react";
import { Eyebrow, Plate, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { CLINICAL_SPECIALTY_COLUMNS } from "@/components/layout/nav-data";

// Flatten all 28 categories with their zero-padded numbering
const ALL_28_CATEGORIES = CLINICAL_SPECIALTY_COLUMNS.flatMap(
  (col) => col.items
).map((cat, idx) => ({
  ...cat,
  indexNumber: String(idx + 1).padStart(2, "0"),
  skuCount: "05 SKUs",
  specimenName: `Master ${cat.name} Specimen`,
  grade: "German AISI 420 Martensitic",
  size: "140 mm – 220 mm",
}));

const DEFAULT_CATEGORY = ALL_28_CATEGORIES[0]!;

/**
 * Section 02: The Range — Typographic Index & Specimen Preview
 * 28 authentic clinical categories presented as an engineering catalogue index.
 */
export function RangeSection(): React.JSX.Element {
  const [activeCategory, setActiveCategory] = useState(DEFAULT_CATEGORY);
  const currentCategory = activeCategory ?? DEFAULT_CATEGORY;

  return (
    <SectionFrame
      id="range"
      surface="light"
      indexNumber="02 / 08"
      eyebrow={
        <Eyebrow index="02" variant="petrol">
          MASTER SPECIMEN INDEX · 28 CATEGORIES
        </Eyebrow>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
          <div>28 Clinical Specialties · 140 Verified Instrument SKUs</div>
          <a
            href="/products"
            className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Open Complete Filterable Catalog</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left Column: Typographic Index List (Occupies 7 columns) */}
        <div className="lg:col-span-7 space-y-5">
          <Reveal variant="up" delay={0.1}>
            <div className="space-y-2">
              <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
                The 28 Clinical Categories.
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-xl">
                From delicate ophthalmic micro-calipers to heavy orthopedic bone rongeurs,
                every instrument is engineered to exacting tolerances.
              </p>
            </div>
          </Reveal>

          {/* 2-Column Responsive Category Matrix */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 max-h-[18rem] sm:max-h-[22rem] lg:max-h-[26rem] overflow-y-auto pr-2 border-y border-[var(--border-default)] py-3">
            {ALL_28_CATEGORIES.map((cat) => {
              const isSelected = activeCategory.slug === cat.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onMouseEnter={() => setActiveCategory(cat)}
                  onClick={() => setActiveCategory(cat)}
                  className={`group flex items-center justify-between py-2 px-2.5 rounded-sm text-left transition-all ${
                    isSelected
                      ? "bg-[var(--surface)] shadow-sm border border-[var(--color-petrol-500)] text-[var(--color-petrol-700)] font-semibold"
                      : "hover:bg-[var(--surface)] text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  <div className="flex items-center gap-2.5 truncate">
                    <span className="font-mono text-[11px] text-[var(--text-muted)] group-hover:text-[var(--color-petrol-600)]">
                      {cat.indexNumber}.
                    </span>
                    <span className="text-xs truncate">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px] text-[var(--color-steel-500)] shrink-0 ml-2">
                    <span>{cat.skuCount}</span>
                    <ChevronRight
                      className={`w-3 h-3 transition-transform ${
                        isSelected ? "text-[var(--color-petrol-600)] translate-x-0.5" : "opacity-0 group-hover:opacity-100"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Specimen Plate Preview (Occupies 5 columns) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="w-full max-w-sm">
            <div className="mb-2 flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
              <span className="flex items-center gap-1 text-[var(--color-tungsten-700)]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>SPECIMEN PREVIEW</span>
              </span>
              <span>INDEX #{currentCategory.indexNumber}</span>
            </div>

            <Plate
              aspectRatio="4/5"
              sku={`WS-${currentCategory.code}`}
              indexNumber={currentCategory.indexNumber}
              dimension={currentCategory.size}
              className="bg-[var(--surface)] border-[var(--border-default)] shadow-lg"
            >
              <div className="flex flex-col items-center justify-center p-4 text-center space-y-4">
                <div className="w-40 h-48 rounded bg-[var(--color-steel-50)] border border-[var(--border-default)] flex flex-col items-center justify-center p-4 shadow-inner">
                  <Layers className="w-12 h-12 text-[var(--color-petrol-600)] stroke-[1.25]" />
                  <span className="font-mono text-[10px] text-[var(--text-muted)] mt-3 uppercase tracking-wider">
                    {currentCategory.code}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                    {currentCategory.name}
                  </h4>
                  <div className="text-xs font-mono text-[var(--color-petrol-600)]">
                    {currentCategory.grade}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    Calibrated tolerance: ±0.05 mm · Passivated ASTM A967
                  </div>
                </div>

                <a
                  href={`/products?category=${currentCategory.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm focus-visible"
                >
                  <span>Explore {currentCategory.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </Plate>
          </div>
        </div>
      </div>
    </SectionFrame>
  );
}
