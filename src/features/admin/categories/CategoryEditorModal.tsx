/**
 * Category Clinical Dossier & SEO Modal Editor
 * Wrangler Surgical Instruments · P6-04
 * Matches HIFI-ADMIN-SPEC.md §3 & TAXONOMY-AND-FACETS.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  Sparkles,
  Save,
  Trash2,
  Globe,
  FileText,
  Activity,
  Layers,
  ExternalLink,
} from "lucide-react";
import type { AdminCategory } from "./admin-categories-store";

export interface CategoryEditorModalProps {
  isOpen: boolean;
  category: AdminCategory | null;
  allCategories: AdminCategory[];
  onClose: () => void;
  onSave: (slug: string, updates: Partial<AdminCategory>) => void;
  onDelete?: (category: AdminCategory) => void;
}

export function CategoryEditorModal({
  isOpen,
  category,
  allCategories,
  onClose,
  onSave,
  onDelete,
}: CategoryEditorModalProps): React.JSX.Element | null {
  const [formData, setFormData] = useState<Partial<AdminCategory>>({});
  const [newIndication, setNewIndication] = useState("");

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name,
        slug: category.slug,
        column: category.column,
        headline: category.headline,
        shortDescription: category.shortDescription,
        clinicalIndications: [...category.clinicalIndications],
        metallurgySpec: category.metallurgySpec,
        autoclaveReprocessing: category.autoclaveReprocessing,
        siblingSlugs: [...category.siblingSlugs],
        metaTitle: category.metaTitle,
        metaDescription: category.metaDescription,
        isActive: category.isActive,
      });
    }
  }, [category]);

  if (!isOpen || !category) return null;

  const handleAddIndication = (): void => {
    const val = newIndication.trim();
    if (!val) return;
    const current = formData.clinicalIndications || [];
    if (!current.includes(val)) {
      setFormData((prev) => ({
        ...prev,
        clinicalIndications: [...current, val],
      }));
    }
    setNewIndication("");
  };

  const handleRemoveIndication = (tag: string): void => {
    setFormData((prev) => ({
      ...prev,
      clinicalIndications: (prev.clinicalIndications || []).filter((t) => t !== tag),
    }));
  };

  const toggleSibling = (slug: string): void => {
    const current = formData.siblingSlugs || [];
    if (current.includes(slug)) {
      setFormData((prev) => ({
        ...prev,
        siblingSlugs: current.filter((s) => s !== slug),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        siblingSlugs: [...current, slug],
      }));
    }
  };

  const handleSave = (e: React.FormEvent): void => {
    e.preventDefault();
    onSave(category.slug, formData);
    onClose();
  };

  const titleLength = formData.metaTitle?.length || 0;
  const descLength = formData.metaDescription?.length || 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="category-editor-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog Card */}
      <div className="relative bg-white border border-[var(--color-steel-200)] rounded-sm shadow-2xl max-w-3xl w-full my-8 overflow-hidden z-10 flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] border border-[var(--color-petrol-200)] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2
                  id="category-editor-title"
                  className="text-base font-bold text-[var(--color-ink-950)]"
                >
                  Edit Category: {category.name}
                </h2>
                <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--color-steel-200)] text-[var(--color-steel-700)]">
                  Column {category.column}
                </span>
              </div>
              <p className="text-xs text-[var(--color-steel-600)] font-mono">
                /categories/{category.slug}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xs text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Taxonomy & Quadrant */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Taxonomy Classification & Quadrant</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  Category Name
                </label>
                <input
                  type="text"
                  value={formData.name || ""}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)] outline-none"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  MegaMenu Column
                </label>
                <select
                  value={formData.column || 1}
                  onChange={(e) =>
                    setFormData({ ...formData, column: Number(e.target.value) })
                  }
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none font-mono"
                >
                  <option value={1}>Column 1 (Biopsy..Sounds)</option>
                  <option value={2}>Column 2 (Calipers..Rongeurs)</option>
                  <option value={3}>Column 3 (Chisel..Suction)</option>
                  <option value={4}>Column 4 (Clamps..Tongue)</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                Clinical Headline
              </label>
              <input
                type="text"
                value={formData.headline || ""}
                onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
                className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                placeholder="e.g. Hemostatic, Tissue & Dressing Surgical Forceps"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                Intro & Catalog Technical Description
              </label>
              <textarea
                value={formData.shortDescription || ""}
                onChange={(e) =>
                  setFormData({ ...formData, shortDescription: e.target.value })
                }
                rows={3}
                className="w-full p-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none resize-none leading-relaxed"
                placeholder="Describe surgical design, ergonomics, and manufacturing tolerance..."
              />
            </div>
          </div>

          {/* Section 2: Clinical Indications */}
          <div className="space-y-3 pt-4 border-t border-[var(--color-steel-200)]">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Target Clinical Indications</span>
            </h3>

            <div className="flex flex-wrap gap-2">
              {(formData.clinicalIndications || []).map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-900)] border border-[var(--color-petrol-200)] text-xs"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveIndication(tag)}
                    className="hover:text-red-700 text-[var(--color-petrol-700)]"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newIndication}
                onChange={(e) => setNewIndication(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddIndication();
                  }
                }}
                placeholder="Add surgical indication (e.g. Cardiovascular Bypass)..."
                className="flex-1 h-8 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
              />
              <button
                type="button"
                onClick={handleAddIndication}
                className="px-3 h-8 rounded-xs text-xs font-mono font-semibold bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-[var(--color-ink-950)] border border-[var(--color-steel-300)]"
              >
                + Add
              </button>
            </div>
          </div>

          {/* Section 3: Technical & Reprocessing Standards */}
          <div className="space-y-4 pt-4 border-t border-[var(--color-steel-200)]">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Technical Metallurgy & Reprocessing</span>
            </h3>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  Metallurgical Alloy Specification
                </label>
                <input
                  type="text"
                  value={formData.metallurgySpec || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, metallurgySpec: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xs text-xs font-mono bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  Autoclave Sterilization Protocol
                </label>
                <input
                  type="text"
                  value={formData.autoclaveReprocessing || ""}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      autoclaveReprocessing: e.target.value,
                    })
                  }
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Sibling Categories */}
          <div className="space-y-3 pt-4 border-t border-[var(--color-steel-200)]">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)]">
              Cross-Linked Sibling Categories
            </h3>
            <p className="text-xs text-[var(--color-steel-600)]">
              Select related categories displayed in the storefront quick-switch rail.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-36 overflow-y-auto p-2 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)]">
              {allCategories
                .filter((c) => c.slug !== category.slug)
                .map((sibling) => {
                  const isChecked = (formData.siblingSlugs || []).includes(
                    sibling.slug
                  );
                  return (
                    <label
                      key={sibling.slug}
                      className="flex items-center gap-1.5 text-xs text-[var(--color-steel-800)] hover:text-[var(--color-ink-950)] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleSibling(sibling.slug)}
                        className="rounded-xs text-[var(--color-petrol-700)] focus:ring-[var(--color-petrol-600)]"
                      />
                      <span className="truncate">{sibling.name}</span>
                    </label>
                  );
                })}
            </div>
          </div>

          {/* Section 5: Search Engine Optimization & SERP */}
          <div className="space-y-4 pt-4 border-t border-[var(--color-steel-200)]">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Search Engine Optimization & SERP Preview</span>
            </h3>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-[var(--color-ink-950)]">
                    SEO Meta Title
                  </label>
                  <span
                    className={`font-mono ${
                      titleLength > 60
                        ? "text-amber-600 font-bold"
                        : "text-[var(--color-steel-500)]"
                    }`}
                  >
                    {titleLength}/60
                  </span>
                </div>
                <input
                  type="text"
                  value={formData.metaTitle || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, metaTitle: e.target.value })
                  }
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-semibold text-[var(--color-ink-950)]">
                    SEO Meta Description
                  </label>
                  <span
                    className={`font-mono ${
                      descLength > 160
                        ? "text-amber-600 font-bold"
                        : "text-[var(--color-steel-500)]"
                    }`}
                  >
                    {descLength}/160
                  </span>
                </div>
                <textarea
                  value={formData.metaDescription || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, metaDescription: e.target.value })
                  }
                  rows={2}
                  className="w-full p-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Google SERP Live Simulation Card */}
              <div className="p-4 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)] space-y-1">
                <div className="text-[11px] font-mono text-[var(--color-steel-500)] flex items-center gap-1">
                  <span>wranglerinstruments.com › categories › {category.slug}</span>
                </div>
                <div className="text-sm font-medium text-blue-700 hover:underline cursor-pointer truncate">
                  {formData.metaTitle || `${category.name} | Wrangler Surgical Instruments`}
                </div>
                <p className="text-xs text-[var(--color-steel-700)] line-clamp-2">
                  {formData.metaDescription || category.shortDescription}
                </p>
              </div>
            </div>
          </div>

          {/* Modal Footer Save Bar */}
          <div className="pt-4 border-t border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <a
                href={`/categories/${category.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-petrol-700)] hover:underline"
              >
                <span>View live storefront</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onDelete(category);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-mono text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
                  data-testid="editor-delete-category-btn"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Delete Category</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xs text-xs font-semibold bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white flex items-center gap-2 shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Category Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
