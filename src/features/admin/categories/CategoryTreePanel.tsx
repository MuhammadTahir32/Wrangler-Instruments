/**
 * Category Tree & 4-Column MegaMenu Hierarchy Panel
 * Wrangler Surgical Instruments · P6-04
 * Matches HIFI-ADMIN-SPEC.md §3 & TAXONOMY-AND-FACETS.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  GripVertical,
  ChevronUp,
  ChevronDown,
  Edit2,
  Trash2,
  ExternalLink,
  Plus,
} from "lucide-react";
import type { AdminCategory } from "./admin-categories-store";

export interface CategoryTreePanelProps {
  categoriesByColumn: Record<number, AdminCategory[]>;
  productCountsByCategory: Record<string, number>;
  searchQuery: string;
  onEditCategory: (category: AdminCategory) => void;
  onDeleteCategory?: (category: AdminCategory) => void;
  onMoveCategory: (slug: string, direction: "up" | "down") => void;
  onReorderCategory: (sourceSlug: string, targetSlug: string) => void;
  onSetCategoryColumn: (slug: string, column: number) => void;
  onAddCategoryClick: () => void;
}

const COLUMN_TITLES: Record<number, { title: string; subtitle: string }> = {
  1: { title: "Column 1: General & Hemostasis", subtitle: "Biopsy, Curettes, Extractors, Needle Holders, Retractors" },
  2: { title: "Column 2: Precision & Cutting", subtitle: "Calipers, Pliers, Forceps, Scalpels, Probes, Rongeurs" },
  3: { title: "Column 3: Orthopedic & Suction", subtitle: "Chisels, Dilators, Mallets, Punches, Suction Tubes" },
  4: { title: "Column 4: Specialized Retraction", subtitle: "Clamps, Elevators, Hooks, Mirrors, Scissors, Depressors" },
};

export function CategoryTreePanel({
  categoriesByColumn,
  productCountsByCategory,
  searchQuery,
  onEditCategory,
  onDeleteCategory,
  onMoveCategory,
  onReorderCategory,
  onSetCategoryColumn,
  onAddCategoryClick,
}: CategoryTreePanelProps): React.JSX.Element {
  const [draggedSlug, setDraggedSlug] = useState<string | null>(null);
  const [dropTargetSlug, setDropTargetSlug] = useState<string | null>(null);

  const queryLower = searchQuery.toLowerCase().trim();

  const handleDragStart = (e: React.DragEvent, slug: string): void => {
    e.dataTransfer.setData("text/plain", slug);
    e.dataTransfer.effectAllowed = "move";
    setDraggedSlug(slug);
  };

  const handleDragOver = (e: React.DragEvent, targetSlug: string): void => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dropTargetSlug !== targetSlug) {
      setDropTargetSlug(targetSlug);
    }
  };

  const handleDrop = (e: React.DragEvent, targetSlug: string): void => {
    e.preventDefault();
    const sourceSlug = e.dataTransfer.getData("text/plain") || draggedSlug;
    if (sourceSlug && sourceSlug !== targetSlug) {
      onReorderCategory(sourceSlug, targetSlug);
    }
    setDraggedSlug(null);
    setDropTargetSlug(null);
  };

  const handleDragEnd = (): void => {
    setDraggedSlug(null);
    setDropTargetSlug(null);
  };

  return (
    <div className="space-y-6">
      {/* 4-Quadrant MegaMenu Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((colNum) => {
          const colInfo = COLUMN_TITLES[colNum] || {
            title: `Column 0${colNum}`,
            subtitle: "Surgical instrument categories",
          };
          const rawItems = categoriesByColumn[colNum] || [];
          const filteredItems = rawItems.filter(
            (c) =>
              !queryLower ||
              c.name.toLowerCase().includes(queryLower) ||
              c.slug.toLowerCase().includes(queryLower) ||
              c.headline.toLowerCase().includes(queryLower)
          );

          const totalInstrumentsInCol = rawItems.reduce(
            (sum, c) => sum + (productCountsByCategory[c.slug] || 0),
            0
          );

          return (
            <div
              key={colNum}
              className="bg-white border border-[var(--color-steel-200)] rounded-xs flex flex-col h-full shadow-xs"
            >
              {/* Column Header */}
              <div className="p-3.5 border-b border-[var(--color-steel-200)] bg-[var(--color-steel-50)]">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 rounded border border-[var(--color-petrol-200)]">
                    QUADRANT 0{colNum}
                  </span>
                  <span className="text-[11px] font-mono font-semibold text-[var(--color-steel-600)]">
                    {rawItems.length} Categories · {totalInstrumentsInCol} SKUs
                  </span>
                </div>
                <h3 className="text-xs font-bold text-[var(--color-ink-950)] truncate">
                  {colInfo.title}
                </h3>
                <p className="text-[10px] text-[var(--color-steel-500)] truncate mt-0.5">
                  {colInfo.subtitle}
                </p>
              </div>

              {/* Column Category Cards List */}
              <div className="p-2.5 flex-1 space-y-2 overflow-y-auto max-h-[640px]">
                {filteredItems.length === 0 ? (
                  <div className="p-6 text-center text-xs text-[var(--color-steel-500)] italic">
                    {searchQuery ? "No matching categories" : "No categories in this column"}
                  </div>
                ) : (
                  filteredItems.map((cat, idx) => {
                    const count = productCountsByCategory[cat.slug] || 0;
                    const isDragged = draggedSlug === cat.slug;
                    const isDropTarget = dropTargetSlug === cat.slug;

                    return (
                      <div
                        key={cat.slug}
                        draggable
                        onDragStart={(e) => handleDragStart(e, cat.slug)}
                        onDragOver={(e) => handleDragOver(e, cat.slug)}
                        onDrop={(e) => handleDrop(e, cat.slug)}
                        onDragEnd={handleDragEnd}
                        className={`group p-3 rounded-xs border transition-all select-none ${
                          isDragged
                            ? "opacity-40 border-dashed border-[var(--color-petrol-500)] bg-[var(--color-petrol-50)]"
                            : isDropTarget
                            ? "border-[var(--color-petrol-600)] bg-[var(--color-petrol-50)] shadow-sm scale-[1.01]"
                            : "bg-white border-[var(--color-steel-200)] hover:border-[var(--color-petrol-400)] hover:shadow-xs hover:-translate-y-0.5 transition-all duration-150"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Drag Handle */}
                            <div
                              className="text-[var(--color-steel-400)] group-hover:text-[var(--color-steel-700)] cursor-grab active:cursor-grabbing"
                              title="Drag to reorder"
                            >
                              <GripVertical className="w-4 h-4" />
                            </div>

                            {/* Sequential Index */}
                            <span className="font-mono text-[10px] text-[var(--color-steel-500)] font-semibold shrink-0">
                              #{String(cat.order).padStart(2, "0")}
                            </span>

                            {/* Category Title & Slug */}
                            <div className="min-w-0">
                              <h4 className="text-xs font-semibold text-[var(--color-ink-950)] truncate">
                                {cat.name}
                              </h4>
                              <p className="text-[10px] font-mono text-[var(--color-steel-500)] truncate">
                                /{cat.slug}
                              </p>
                            </div>
                          </div>

                          {/* Dynamic Active SKU Count Badge */}
                          <span
                            className={`shrink-0 text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                              count > 0
                                ? "bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] border border-[var(--color-steel-300)]"
                                : "bg-amber-50 text-amber-800 border border-amber-200"
                            }`}
                            title={`${count} authentic instruments cataloged`}
                          >
                            {count} SKUs
                          </span>
                        </div>

                        {/* Card Controls & Quick Actions */}
                        <div className="mt-2.5 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs">
                          {/* Reorder Up/Down */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onMoveCategory(cat.slug, "up")}
                              disabled={idx === 0}
                              className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] disabled:opacity-30 disabled:pointer-events-none"
                              aria-label={`Move ${cat.name} up`}
                              title="Move up"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onMoveCategory(cat.slug, "down")}
                              disabled={idx === filteredItems.length - 1}
                              className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] disabled:opacity-30 disabled:pointer-events-none"
                              aria-label={`Move ${cat.name} down`}
                              title="Move down"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>

                            {/* Column switcher */}
                            <select
                              value={cat.column}
                              onChange={(e) =>
                                onSetCategoryColumn(cat.slug, Number(e.target.value))
                              }
                              className="text-[10px] font-mono py-0.5 px-1 bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] rounded-xs text-[var(--color-steel-700)] outline-none hover:border-[var(--color-petrol-500)]"
                              title="Switch quadrant column"
                            >
                              <option value={1}>Col 1</option>
                              <option value={2}>Col 2</option>
                              <option value={3}>Col 3</option>
                              <option value={4}>Col 4</option>
                            </select>
                          </div>

                          {/* Action Buttons */}
                          <div className="flex items-center gap-1.5 font-mono text-[11px]">
                            <button
                              type="button"
                              onClick={() => onEditCategory(cat)}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--color-steel-50)] hover:bg-[var(--color-steel-200)] text-[var(--color-steel-800)] border border-[var(--color-steel-200)] cursor-pointer"
                            >
                              <Edit2 className="w-3 h-3 text-[var(--color-petrol-600)]" />
                              <span>Edit</span>
                            </button>

                            {onDeleteCategory && (
                              <button
                                type="button"
                                onClick={() => onDeleteCategory(cat)}
                                className="p-1 rounded text-[var(--color-steel-400)] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                title={`Delete ${cat.name}`}
                                aria-label={`Delete category ${cat.name}`}
                                data-testid={`delete-category-${cat.slug}`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <a
                              href={`/categories/${cat.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-petrol-700)] hover:bg-[var(--color-steel-100)]"
                              title="View storefront category page"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Column Footer */}
              <div className="p-2.5 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)]">
                <button
                  type="button"
                  onClick={onAddCategoryClick}
                  className="w-full py-1.5 px-2 rounded-xs border border-dashed border-[var(--color-steel-300)] hover:border-[var(--color-petrol-600)] hover:bg-white text-[11px] font-mono text-[var(--color-steel-600)] hover:text-[var(--color-petrol-700)] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Category</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
