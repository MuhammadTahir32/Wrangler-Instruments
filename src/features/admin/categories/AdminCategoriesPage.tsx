/**
 * Categories & Facets Admin Management Console
 * Wrangler Surgical Instruments · P6-04
 * Matches HIFI-ADMIN-SPEC.md §3 & TAXONOMY-AND-FACETS.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  FolderTree,
  SlidersHorizontal,
  Search,
  Plus,
  RotateCcw,
  Download,
  Sparkles,
} from "lucide-react";
import {
  useAdminCategoriesStore,
  type AdminCategory,
} from "./admin-categories-store";
import { CategoryTreePanel } from "./CategoryTreePanel";
import { FacetMatrixPanel } from "./FacetMatrixPanel";
import { CategoryEditorModal } from "./CategoryEditorModal";
import { useAdminToast } from "../feedback/AdminToastContext";

export function AdminCategoriesPage(): React.JSX.Element {
  const {
    categories,
    facets,
    categoriesByColumn,
    productCountsByCategory,
    productCountsByFacet,
    updateCategory,
    moveCategory,
    reorderCategory,
    setCategoryColumn,
    addCategory,
    addFacetValue,
    removeFacetValue,
    reorderFacetValue,
    resetToDefaultTaxonomy,
    exportTaxonomyJson,
  } = useAdminCategoriesStore();

  const { showSuccessToast, showUndoToast } = useAdminToast();

  const [activeTab, setActiveTab] = useState<"tree" | "facets">("tree");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [isCreatingModalOpen, setIsCreatingModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatCol, setNewCatCol] = useState(1);

  const handleSaveCategory = (slug: string, updates: Partial<AdminCategory>): void => {
    updateCategory(slug, updates);
    showSuccessToast(
      "Category Updated",
      `Saved specifications and SEO settings for ${updates.name || slug}.`
    );
  };

  const handleMoveCategory = (slug: string, direction: "up" | "down"): void => {
    moveCategory(slug, direction);
    showSuccessToast("Sequence Updated", `Moved category ${slug} ${direction}.`);
  };

  const handleReorderCategory = (sourceSlug: string, targetSlug: string): void => {
    reorderCategory(sourceSlug, targetSlug);
    showSuccessToast("Taxonomy Reordered", `Shifted ${sourceSlug} to position of ${targetSlug}.`);
  };

  const handleSetCategoryColumn = (slug: string, col: number): void => {
    setCategoryColumn(slug, col);
    showSuccessToast("Quadrant Reallocated", `Moved ${slug} to Column ${col}.`);
  };

  const handleAddFacetValue = (key: string, val: string): void => {
    addFacetValue(key, val);
    showSuccessToast("Facet Tag Added", `Added "${val}" to ${key} dictionary.`);
  };

  const handleRemoveFacetValue = (key: string, val: string): void => {
    removeFacetValue(key, val);
    showUndoToast(
      "Facet Tag Removed",
      () => addFacetValue(key, val),
      `Removed "${val}" from ${key}.`,
      "Undo"
    );
  };

  const handleExportJson = (): void => {
    const jsonStr = exportTaxonomyJson();
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wrangler-taxonomy-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showSuccessToast("Export Ready", "Downloaded current surgical taxonomy JSON.");
  };

  const handleResetConfirm = (): void => {
    if (
      window.confirm(
        "Are you sure you want to reset the taxonomy back to the 28 authentic categories and factory defaults? Custom category additions will be replaced."
      )
    ) {
      resetToDefaultTaxonomy();
      showSuccessToast("Taxonomy Reset", "Restored authentic Sialkot 28-category taxonomy.");
    }
  };

  const handleCreateNewCategory = (e: React.FormEvent): void => {
    e.preventDefault();
    const trimmed = newCatName.trim();
    if (!trimmed) return;

    const slug = trimmed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    addCategory({
      slug,
      name: trimmed,
      column: newCatCol,
      headline: `${trimmed} Surgical Instruments`,
      shortDescription: `Precision ${trimmed.toLowerCase()} manufactured for surgical theaters.`,
      clinicalIndications: ["General Surgery"],
      metallurgySpec: "German AISI 420 Martensitic Stainless Steel",
      autoclaveReprocessing: "Class B Pre-Vacuum Autoclave at 134°C for 18 minutes.",
      siblingSlugs: [],
      metaTitle: `${trimmed} | Wrangler Surgical Instruments`,
      metaDescription: `Buy high precision ${trimmed.toLowerCase()} direct from Sialkot factory.`,
      isActive: true,
    });

    setNewCatName("");
    setIsCreatingModalOpen(false);
    showSuccessToast("Category Created", `Added ${trimmed} to Column ${newCatCol}.`);
  };

  const totalCatalogInstruments = Object.values(productCountsByCategory).reduce(
    (acc, val) => acc + val,
    0
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header Toolbar */}
      <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <Sparkles className="w-3 h-3 text-[var(--color-petrol-600)]" />
              <span>TAXONOMY DIRECTORATE</span>
            </span>
            <span className="font-mono text-xs text-[var(--color-steel-500)]">
              {categories.length} Categories · {facets.length} Facets · {totalCatalogInstruments} SKUs
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Surgical Categories & Procurement Facets
          </h1>

          <p className="text-xs text-[var(--color-steel-600)] max-w-2xl">
            Configure the 4-column mega-menu taxonomy hierarchy, clinical indications, metallurgy specifications, and 11 procurement search facet dictionaries.
          </p>
        </div>

        {/* Global Toolbar Action Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-2 rounded-xs bg-[var(--color-steel-50)] hover:bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-300)] flex items-center gap-1.5 transition-colors"
            title="Download full JSON taxonomy"
          >
            <Download className="w-3.5 h-3.5 text-[var(--color-steel-600)]" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={handleResetConfirm}
            className="px-3 py-2 rounded-xs bg-[var(--color-steel-50)] hover:bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-300)] flex items-center gap-1.5 transition-colors"
            title="Restore original 28 authentic categories"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--color-steel-600)]" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreatingModalOpen(true)}
            className="px-3.5 py-2 rounded-xs bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Category</span>
          </button>
        </div>
      </div>

      {/* 2. Search & Segmented Workspace Navigation */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Workspace Segmented Tabs */}
        <div className="inline-flex p-1 rounded-xs bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] self-start">
          <button
            type="button"
            onClick={() => setActiveTab("tree")}
            className={`px-4 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === "tree"
                ? "bg-white text-[var(--color-ink-950)] shadow-xs"
                : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
            }`}
          >
            <FolderTree className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
            <span>Taxonomy & MegaMenu Tree</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[var(--color-steel-200)] text-[var(--color-steel-800)]">
              {categories.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("facets")}
            className={`px-4 py-1.5 rounded-xs text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === "facets"
                ? "bg-white text-[var(--color-ink-950)] shadow-xs"
                : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
            <span>Procurement Facet Dictionaries</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-[var(--color-steel-200)] text-[var(--color-steel-800)]">
              {facets.length}
            </span>
          </button>
        </div>

        {/* Search Filter Bar */}
        <div className="relative max-w-xs w-full">
          <Search className="w-3.5 h-3.5 text-[var(--color-steel-400)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter categories or tags..."
            className="w-full h-8 pl-8 pr-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
          />
        </div>
      </div>

      {/* 3. Primary Workspace Views */}
      {activeTab === "tree" ? (
        <CategoryTreePanel
          categoriesByColumn={categoriesByColumn}
          productCountsByCategory={productCountsByCategory}
          searchQuery={searchQuery}
          onEditCategory={(cat) => setEditingCategory(cat)}
          onMoveCategory={handleMoveCategory}
          onReorderCategory={handleReorderCategory}
          onSetCategoryColumn={handleSetCategoryColumn}
          onAddCategoryClick={() => setIsCreatingModalOpen(true)}
        />
      ) : (
        <FacetMatrixPanel
          facets={facets}
          productCountsByFacet={productCountsByFacet}
          onAddFacetValue={handleAddFacetValue}
          onRemoveFacetValue={handleRemoveFacetValue}
          onReorderFacetValue={reorderFacetValue}
        />
      )}

      {/* 4. Category Clinical Dossier & SEO Modal */}
      <CategoryEditorModal
        isOpen={Boolean(editingCategory)}
        category={editingCategory}
        allCategories={categories}
        onClose={() => setEditingCategory(null)}
        onSave={handleSaveCategory}
      />

      {/* 5. Create New Category Modal */}
      {isCreatingModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-2xs"
        >
          <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-3">
              <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
                Create New Surgical Category
              </h3>
              <button
                type="button"
                onClick={() => setIsCreatingModalOpen(false)}
                className="text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)]"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateNewCategory} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  Category Name
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Microsurgical Scissors"
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                  autoFocus
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                  Target MegaMenu Column
                </label>
                <select
                  value={newCatCol}
                  onChange={(e) => setNewCatCol(Number(e.target.value))}
                  className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none font-mono"
                >
                  <option value={1}>Quadrant 1 (General & Hemostasis)</option>
                  <option value={2}>Quadrant 2 (Precision & Cutting)</option>
                  <option value={3}>Quadrant 3 (Orthopedic & Suction)</option>
                  <option value={4}>Quadrant 4 (Specialized Retraction)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-steel-100)]">
                <button
                  type="button"
                  onClick={() => setIsCreatingModalOpen(false)}
                  className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xs text-xs font-semibold bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white shadow-xs"
                >
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
