/**
 * Article & Clinical Guide Slide-over Drawer Editor
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  Clock,
  User,
  Image,
  Globe2,
  CheckCircle2,
  Eye,
  Edit3,
} from "lucide-react";
import {
  type ArticleRecord,
  type ArticleCategory,
  ARTICLE_CATEGORY_CONFIG,
} from "./admin-content-store";

export interface ArticleEditorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  article: ArticleRecord | null;
  onSave: (article: Omit<ArticleRecord, "createdAt" | "updatedAt"> & { createdAt?: string }) => void;
}

export const ArticleEditorDrawer: React.FC<ArticleEditorDrawerProps> = ({
  isOpen,
  onClose,
  article,
  onSave,
}) => {
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  const [title, setTitle] = useState<string>("");
  const [slug, setSlug] = useState<string>("");
  const [category, setCategory] = useState<ArticleCategory>("clinical_guides");
  const [authorName, setAuthorName] = useState<string>("");
  const [readingTimeMinutes, setReadingTimeMinutes] = useState<number>(5);
  const [coverImageUrl, setCoverImageUrl] = useState<string>("");
  const [excerpt, setExcerpt] = useState<string>("");
  const [bodyMarkdown, setBodyMarkdown] = useState<string>("");
  const [isPublished, setIsPublished] = useState<boolean>(false);
  const [metaTitle, setMetaTitle] = useState<string>("");
  const [metaDescription, setMetaDescription] = useState<string>("");

  useEffect(() => {
    if (article) {
      setTitle(article.title);
      setSlug(article.slug);
      setCategory(article.category);
      setAuthorName(article.authorName);
      setReadingTimeMinutes(article.readingTimeMinutes);
      setCoverImageUrl(article.coverImageUrl || "");
      setExcerpt(article.excerpt);
      setBodyMarkdown(article.bodyMarkdown);
      setIsPublished(article.isPublished);
      setMetaTitle(article.metaTitle || "");
      setMetaDescription(article.metaDescription || "");
    } else {
      // New article draft defaults
      setTitle("");
      setSlug("");
      setCategory("clinical_guides");
      setAuthorName("Tariq Mahmood (M.Sc. Metallurgy)");
      setReadingTimeMinutes(5);
      setCoverImageUrl("");
      setExcerpt("");
      setBodyMarkdown("# Article Title\n\n## §01 Overview\nDescribe surgical clinical guidelines and ASTM metallurgy specifications here.");
      setIsPublished(false);
      setMetaTitle("");
      setMetaDescription("");
    }
    setActiveTab("edit");
  }, [article, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) return;

    onSave({
      id: article ? article.id : `art-${Date.now()}`,
      title: title.trim(),
      slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-"),
      category,
      authorName: authorName.trim() || "Wrangler Surgical Technical Editorial",
      readingTimeMinutes: Math.max(1, Number(readingTimeMinutes) || 5),
      coverImageUrl: coverImageUrl.trim() || undefined,
      excerpt: excerpt.trim(),
      bodyMarkdown,
      isPublished,
      publishedAt: isPublished ? (article?.publishedAt || new Date().toISOString()) : undefined,
      metaTitle: metaTitle.trim() || undefined,
      metaDescription: metaDescription.trim() || undefined,
      createdAt: article?.createdAt,
    });
    onClose();
  };

  const handleAutoSlug = () => {
    if (!slug && title) {
      setSlug(
        title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9\s-]/g, "")
          .replace(/\s+/g, "-")
      );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-drawer-title"
    >
      <div className="w-full max-w-3xl bg-white shadow-2xl h-full flex flex-col border-l border-[var(--color-steel-200)] overflow-y-auto">
        {/* Header */}
        <div className="p-6 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4 sticky top-0 z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
                {article ? "EDIT CLINICAL PAPER" : "NEW ARTICLE DRAFT"}
              </span>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">
                Markdown & SEO Enabled
              </span>
            </div>
            <h2
              id="article-drawer-title"
              className="text-xl font-bold tracking-tight text-[var(--color-ink-950)] truncate max-w-md"
            >
              {article ? article.title : "Compose Clinical Resource"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded bg-white border border-[var(--color-steel-200)] p-0.5 text-xs font-mono">
              <button
                type="button"
                onClick={() => setActiveTab("edit")}
                className={`px-2.5 py-1 rounded-sm flex items-center gap-1 transition-colors ${
                  activeTab === "edit"
                    ? "bg-[var(--color-petrol-700)] text-white font-semibold"
                    : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                }`}
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editor</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("preview")}
                className={`px-2.5 py-1 rounded-sm flex items-center gap-1 transition-colors ${
                  activeTab === "preview"
                    ? "bg-[var(--color-petrol-700)] text-white font-semibold"
                    : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
              aria-label="Close article editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
          <div className="p-6 space-y-6">
            {activeTab === "edit" ? (
              <>
                {/* 1. Core Metadata Grid */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                      Article Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      onBlur={handleAutoSlug}
                      placeholder="e.g. Care & Sterilization Protocol for Reusable Surgical Instruments"
                      className="w-full text-sm font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                        URL Slug *
                      </label>
                      <input
                        type="text"
                        required
                        value={slug}
                        onChange={(e) => setSlug(e.target.value)}
                        placeholder="e.g. care-sterilization-of-equipment"
                        className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                        Clinical Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as ArticleCategory)}
                        className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      >
                        {Object.entries(ARTICLE_CATEGORY_CONFIG).map(([key, cfg]) => (
                          <option key={key} value={key}>
                            {cfg.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
                        <span>Author Name</span>
                      </label>
                      <input
                        type="text"
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        placeholder="e.g. Tariq Mahmood"
                        className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
                        <span>Read Time (Min)</span>
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={readingTimeMinutes}
                        onChange={(e) => setReadingTimeMinutes(Number(e.target.value))}
                        className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1">
                        <Image className="w-3.5 h-3.5 text-[var(--color-steel-500)]" />
                        <span>Cover Image URL</span>
                      </label>
                      <input
                        type="text"
                        value={coverImageUrl}
                        onChange={(e) => setCoverImageUrl(e.target.value)}
                        placeholder="/images/resources/...webp"
                        className="w-full text-xs font-mono px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                      Executive Excerpt
                    </label>
                    <textarea
                      rows={2}
                      value={excerpt}
                      onChange={(e) => setExcerpt(e.target.value)}
                      placeholder="Brief summary displayed on resources index cards..."
                      className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                    />
                  </div>
                </div>

                {/* 2. Markdown Body Editor */}
                <div className="space-y-1.5 pt-2 border-t border-[var(--color-steel-200)]">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                      <span>Article Body (GitHub Flavored Markdown) *</span>
                    </label>
                    <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                      Supports ## headers, lists, code, and tables
                    </span>
                  </div>
                  <textarea
                    rows={12}
                    required
                    value={bodyMarkdown}
                    onChange={(e) => setBodyMarkdown(e.target.value)}
                    placeholder="Write article markdown content..."
                    className="w-full text-xs font-mono px-3 py-2.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)] leading-relaxed"
                  />
                </div>

                {/* 3. SEO & SERP Preview Fields */}
                <div className="space-y-3 pt-2 border-t border-[var(--color-steel-200)] bg-[var(--canvas)] p-4 rounded border">
                  <h3 className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center gap-1.5">
                    <Globe2 className="w-3.5 h-3.5 text-[var(--color-tungsten-600)]" />
                    <span>Search Engine Optimization (SEO & SERP)</span>
                  </h3>

                  <div className="space-y-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-[var(--color-steel-600)]">
                        Meta Title ({metaTitle.length}/60 chars)
                      </label>
                      <input
                        type="text"
                        value={metaTitle}
                        onChange={(e) => setMetaTitle(e.target.value)}
                        placeholder="Default: Article Title | Wrangler Surgical"
                        className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-[var(--color-steel-600)]">
                        Meta Description ({metaDescription.length}/160 chars)
                      </label>
                      <textarea
                        rows={2}
                        value={metaDescription}
                        onChange={(e) => setMetaDescription(e.target.value)}
                        placeholder="Brief summary for Google SERP snippet..."
                        className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Publication Status Checkbox */}
                <div className="flex items-center gap-3 p-3 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)]">
                  <input
                    type="checkbox"
                    id="isPublishedArticle"
                    checked={isPublished}
                    onChange={(e) => setIsPublished(e.target.checked)}
                    className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
                  />
                  <label htmlFor="isPublishedArticle" className="text-xs cursor-pointer select-none">
                    <span className="font-semibold text-[var(--color-ink-950)]">
                      Publish to Clinical Knowledge Hub
                    </span>
                    <span className="block text-[11px] text-[var(--color-steel-500)]">
                      When enabled, this article is publicly indexable and visible on /resources.
                    </span>
                  </label>
                </div>
              </>
            ) : (
              /* Live Preview Tab */
              <div className="space-y-6">
                <div className="p-4 bg-[var(--color-petrol-50)] rounded border border-[var(--color-petrol-200)] text-xs text-[var(--color-petrol-900)]">
                  <strong>Live Preview Mode:</strong> This renders your Markdown as it will appear in the clinical reader view.
                </div>

                <div className="space-y-3 pb-4 border-b border-[var(--color-steel-200)]">
                  <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-700)] font-semibold">
                    {ARTICLE_CATEGORY_CONFIG[category].label}
                  </span>
                  <h1 className="text-2xl font-bold text-[var(--color-ink-950)] leading-tight">
                    {title || "Untitled Article"}
                  </h1>
                  <div className="text-xs text-[var(--color-steel-500)] flex items-center gap-2 font-mono">
                    <span>By {authorName}</span>
                    <span>·</span>
                    <span>{readingTimeMinutes} min read</span>
                    <span>·</span>
                    <span>{isPublished ? "Status: Published" : "Status: Draft"}</span>
                  </div>
                  {excerpt && (
                    <p className="text-sm text-[var(--color-steel-700)] italic border-l-2 border-[var(--color-petrol-600)] pl-3 py-1">
                      {excerpt}
                    </p>
                  )}
                </div>

                <div className="prose prose-sm max-w-none text-xs font-sans text-[var(--color-ink-950)] space-y-3 whitespace-pre-wrap leading-relaxed">
                  {bodyMarkdown}
                </div>
              </div>
            )}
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
              <span>{article ? "Update Article" : "Save Article Draft"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
