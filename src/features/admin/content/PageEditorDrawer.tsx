/**
 * Master Page Slide-over Drawer Editor
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { X, FileText, Globe2, CheckCircle2 } from "lucide-react";
import type { PageRecord } from "./admin-content-store";

export interface PageEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  page: PageRecord | null;
  onSave: (page: Omit<PageRecord, "createdAt" | "updatedAt"> & { createdAt?: string }) => void;
}

export const PageEditorDrawer: React.FC<PageEditorDrawerProps> = ({
  isOpen,
  onClose,
  page,
  onSave,
}) => {
  const [title, setTitle] = useState<string>("");
  const [slug, setSlug] = useState<string>("");
  const [bodyMarkdown, setBodyMarkdown] = useState<string>("");
  const [isPublished, setIsPublished] = useState<boolean>(true);
  const [metaTitle, setMetaTitle] = useState<string>("");
  const [metaDescription, setMetaDescription] = useState<string>("");

  useEffect(() => {
    if (page) {
      setTitle(page.title);
      setSlug(page.slug);
      setBodyMarkdown(page.bodyMarkdown);
      setIsPublished(page.isPublished);
      setMetaTitle(page.metaTitle || "");
      setMetaDescription(page.metaDescription || "");
    }
  }, [page, isOpen]);

  if (!isOpen || !page) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) return;

    onSave({
      id: page.id,
      title: title.trim(),
      slug: slug.trim().toLowerCase(),
      bodyMarkdown,
      isPublished,
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      createdAt: page.createdAt,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="page-drawer-title"
    >
      <div className="w-full max-w-2xl bg-white shadow-2xl h-full flex flex-col border-l border-[var(--color-steel-200)] overflow-y-auto">
        {/* Header */}
        <div className="p-6 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4 sticky top-0 z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-ink-950)] text-white">
                /{page.slug}
              </span>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">
                Master Editorial Page
              </span>
            </div>
            <h2
              id="page-drawer-title"
              className="text-xl font-bold tracking-tight text-[var(--color-ink-950)] truncate max-w-md"
            >
              {page.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close page editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
          <div className="p-6 space-y-5">
            {/* Title & Slug */}
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                  Page Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full text-sm font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                  Route Path Slug
                </label>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={`/${page.slug}`}
                  className="w-full text-xs font-mono px-3 py-2 bg-[var(--color-steel-100)] text-[var(--color-steel-600)] rounded border border-[var(--color-steel-200)] cursor-not-allowed"
                />
              </div>
            </div>

            {/* Markdown Body */}
            <div className="space-y-1.5 pt-2 border-t border-[var(--color-steel-200)]">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                <span>Page Markdown Content *</span>
              </label>
              <textarea
                rows={12}
                required
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                className="w-full text-xs font-mono px-3 py-2.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)] leading-relaxed"
              />
            </div>

            {/* SEO Section */}
            <div className="space-y-3 pt-2 border-t border-[var(--color-steel-200)] bg-[var(--canvas)] p-4 rounded border">
              <h3 className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1.5">
                <Globe2 className="w-3.5 h-3.5 text-[var(--color-tungsten-600)]" />
                <span>Search Metadata (SEO)</span>
              </h3>

              <div className="space-y-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-[var(--color-steel-600)]">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={metaTitle}
                    onChange={(e) => setMetaTitle(e.target.value)}
                    className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-[var(--color-steel-600)]">
                    Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={metaDescription}
                    onChange={(e) => setMetaDescription(e.target.value)}
                    className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                  />
                </div>
              </div>
            </div>

            {/* Publish Toggle */}
            <div className="flex items-center gap-3 p-3 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)]">
              <input
                type="checkbox"
                id="isPublishedPage"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
              />
              <label htmlFor="isPublishedPage" className="text-xs cursor-pointer select-none">
                <span className="font-semibold text-[var(--color-ink-950)]">
                  Live on Storefront
                </span>
                <span className="block text-[11px] text-[var(--color-steel-500)]">
                  When active, route is accessible without 404 redirect.
                </span>
              </label>
            </div>
          </div>

          {/* Footer Save Dock */}
          <div className="p-4 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between sticky bottom-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save Page Updates</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
