/**
 * Content & Editorial Administration Console
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3, §12.2 and Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  FileText,
  BookOpen,
  Layout,
  Tag,
  Building2,
  Plus,
  Search,
  RotateCcw,
  CheckCircle2,
  Clock,
  Download,
  Trash2,
  Edit,
} from "lucide-react";
import {
  useAdminContentStore,
  type ArticleRecord,
  type PageRecord,
  type SiteBlockRecord,
  type PromotionRecord,
  type LocationRecord,
  type ArticleCategory,
  ARTICLE_CATEGORY_CONFIG,
} from "./admin-content-store";
import { ArticleEditorDrawer } from "./ArticleEditorDrawer";
import { PageEditorDrawer } from "./PageEditorDrawer";
import { SiteBlockModal } from "./SiteBlockModal";
import { PromotionModal } from "./PromotionModal";
import { LocationModal } from "./LocationModal";
import { useAdminToast } from "../feedback/AdminToastContext";
import { downloadCsv, type CsvColumn } from "../table/csv-export";

type ContentDomainTab = "articles" | "pages" | "blocks" | "promotions" | "locations";

export const AdminContentPage: React.FC = () => {
  const {
    articles,
    pages,
    siteBlocks,
    promotions,
    locations,
    metrics,
    saveArticle,
    toggleArticlePublish,
    deleteArticle,
    savePage,
    togglePagePublish,
    updateSiteBlock,
    toggleSiteBlockActive,
    savePromotion,
    togglePromotionActive,
    deletePromotion,
    saveLocation,
    toggleLocationActive,
    deleteLocation,
    resetToInitialContent,
  } = useAdminContentStore();

  const { showToast } = useAdminToast();

  const [activeTab, setActiveTab] = useState<ContentDomainTab>("articles");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [articleCategoryFilter, setArticleCategoryFilter] = useState<"ALL" | ArticleCategory>("ALL");

  // Modal / Drawer states
  const [selectedArticle, setSelectedArticle] = useState<ArticleRecord | null>(null);
  const [isArticleDrawerOpen, setIsArticleDrawerOpen] = useState<boolean>(false);

  const [selectedPage, setSelectedPage] = useState<PageRecord | null>(null);
  const [isPageDrawerOpen, setIsPageDrawerOpen] = useState<boolean>(false);

  const [selectedBlock, setSelectedBlock] = useState<SiteBlockRecord | null>(null);
  const [isBlockModalOpen, setIsBlockModalOpen] = useState<boolean>(false);

  const [selectedPromo, setSelectedPromo] = useState<PromotionRecord | null>(null);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState<boolean>(false);

  const [selectedLocation, setSelectedLocation] = useState<LocationRecord | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);

  // Filtered Articles
  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (articleCategoryFilter !== "ALL" && a.category !== articleCategoryFilter) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesTitle = a.title.toLowerCase().includes(q);
        const matchesSlug = a.slug.toLowerCase().includes(q);
        const matchesAuthor = a.authorName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSlug && !matchesAuthor) return false;
      }
      return true;
    });
  }, [articles, articleCategoryFilter, searchQuery]);

  // Filtered Pages
  const filteredPages = useMemo(() => {
    return pages.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
      }
      return true;
    });
  }, [pages, searchQuery]);

  // Filtered Site Blocks
  const filteredBlocks = useMemo(() => {
    return siteBlocks.filter((b) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return b.name.toLowerCase().includes(q) || b.key.toLowerCase().includes(q) || b.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [siteBlocks, searchQuery]);

  // Filtered Promotions
  const filteredPromotions = useMemo(() => {
    return promotions.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return p.code.toLowerCase().includes(q) || p.name.toLowerCase().includes(q);
      }
      return true;
    });
  }, [promotions, searchQuery]);

  // Filtered Locations
  const filteredLocations = useMemo(() => {
    return locations.filter((l) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        return (
          l.name.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          l.countryCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [locations, searchQuery]);

  // CSV Exporters
  const handleExportArticles = () => {
    const columns: CsvColumn<ArticleRecord>[] = [
      { header: "Slug", accessor: "slug" },
      { header: "Title", accessor: "title" },
      { header: "Category", accessor: "category" },
      { header: "Author", accessor: "authorName" },
      { header: "Read Time (Min)", accessor: "readingTimeMinutes" },
      { header: "Published", accessor: (r) => (r.isPublished ? "YES" : "NO") },
      { header: "Published Date", accessor: (r) => r.publishedAt || "—" },
    ];
    downloadCsv(articles, columns, "wrangler-clinical-articles");
    showToast({
      title: "Articles Export Generated",
      description: `Exported ${articles.length} clinical guides.`,
      type: "info",
    });
  };

  const handleExportPages = () => {
    const columns: CsvColumn<PageRecord>[] = [
      { header: "Slug", accessor: "slug" },
      { header: "Title", accessor: "title" },
      { header: "Published", accessor: (r) => (r.isPublished ? "YES" : "NO") },
      { header: "Meta Title", accessor: (r) => r.metaTitle || "—" },
    ];
    downloadCsv(pages, columns, "wrangler-master-pages");
    showToast({
      title: "Pages Export Generated",
      description: `Exported ${pages.length} master pages.`,
      type: "info",
    });
  };

  const handleExportPromotions = () => {
    const columns: CsvColumn<PromotionRecord>[] = [
      { header: "Voucher Code", accessor: "code" },
      { header: "Campaign Name", accessor: "name" },
      { header: "Type", accessor: "discountType" },
      { header: "Value", accessor: "discountValue" },
      { header: "Min Order (PKR)", accessor: "minOrderAmountPkr" },
      { header: "Max Discount (PKR)", accessor: (r) => r.maxDiscountPkr || "—" },
      { header: "Times Used", accessor: "timesUsed" },
      { header: "Active", accessor: (r) => (r.isActive ? "YES" : "NO") },
    ];
    downloadCsv(promotions, columns, "wrangler-promotions");
    showToast({
      title: "Promotions Export Generated",
      description: `Exported ${promotions.length} promotional campaigns.`,
      type: "info",
    });
  };

  const handleExportLocations = () => {
    const columns: CsvColumn<LocationRecord>[] = [
      { header: "Facility Name", accessor: "name" },
      { header: "Address", accessor: "addressLine1" },
      { header: "City", accessor: "city" },
      { header: "Country", accessor: "countryCode" },
      { header: "Phone", accessor: (r) => r.phone || "—" },
      { header: "Email", accessor: (r) => r.email || "—" },
      { header: "Is Factory", accessor: (r) => (r.isFactory ? "YES" : "NO") },
      { header: "Is HQ", accessor: (r) => (r.isHeadquarters ? "YES" : "NO") },
    ];
    downloadCsv(locations, columns, "wrangler-facilities");
    showToast({
      title: "Facilities Export Generated",
      description: `Exported ${locations.length} plant & office locations.`,
      type: "info",
    });
  };

  return (
    <div
      data-testid="admin-content-page"
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      {/* 1. Header Banner */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <BookOpen className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>EDITORIAL & CONTENT MANAGEMENT</span>
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              Migration 05 Compliant
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Content Administration & CMS
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-steel-600)]">
            Clinical protocols, legal master pages, dynamic storefront blocks, promotions & physical facilities.
          </p>
        </div>

        {/* Global Reset Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetToInitialContent();
              showToast({
                title: "Content Reset",
                description: "Initial clinical guides, pages, and blocks restored.",
                type: "info",
              });
            }}
            className="px-3 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
            title="Reset content to initial sample articles and blocks"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* 2. Content 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Articles */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            CLINICAL ARTICLES
          </div>
          <div className="text-2xl font-bold text-[var(--color-petrol-800)] font-sans mt-2 tabular-nums">
            {metrics.publishedArticles} Published
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Total Guides</span>
            <span className="font-bold text-[var(--color-ink-950)]">
              {metrics.totalArticles} Articles ({metrics.draftArticles} Drafts)
            </span>
          </div>
        </div>

        {/* Card 2: Pages */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            MASTER EDITORIAL PAGES
          </div>
          <div className="text-2xl font-bold text-[var(--color-ink-950)] font-sans mt-2 tabular-nums">
            {metrics.publishedPages} Active Pages
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Legal & Commercial</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              100% Online
            </span>
          </div>
        </div>

        {/* Card 3: Site Blocks */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            DYNAMIC SITE BLOCKS
          </div>
          <div className="text-2xl font-bold text-[var(--color-tungsten-800)] font-sans mt-2 tabular-nums">
            {metrics.activeBlocks} of {metrics.totalBlocks} Active
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Storefront Controls</span>
            <span className="font-semibold text-[var(--color-steel-700)]">Hero & Banners</span>
          </div>
        </div>

        {/* Card 4: Promotions & Facilities */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            ACTIVE PROMOTIONS
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-sans mt-2 tabular-nums">
            {metrics.activePromotions} Campaigns
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Redeemed Total</span>
            <span className="font-bold text-emerald-800">
              {metrics.totalRedeemedPromotions} Uses
            </span>
          </div>
        </div>
      </div>

      {/* 3. 5-Domain Navigation Tab Bar */}
      <div className="flex border-b border-[var(--color-steel-200)] gap-1 overflow-x-auto">
        <button
          type="button"
          onClick={() => {
            setActiveTab("articles");
            setSearchQuery("");
          }}
          className={`px-4 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "articles"
              ? "border-[var(--color-petrol-700)] text-[var(--color-petrol-800)] bg-white"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Clinical Articles ({articles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("pages");
            setSearchQuery("");
          }}
          className={`px-4 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "pages"
              ? "border-[var(--color-petrol-700)] text-[var(--color-petrol-800)] bg-white"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Master Pages ({pages.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("blocks");
            setSearchQuery("");
          }}
          className={`px-4 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "blocks"
              ? "border-[var(--color-petrol-700)] text-[var(--color-petrol-800)] bg-white"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          <Layout className="w-3.5 h-3.5" />
          <span>Site Blocks ({siteBlocks.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("promotions");
            setSearchQuery("");
          }}
          className={`px-4 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "promotions"
              ? "border-[var(--color-petrol-700)] text-[var(--color-petrol-800)] bg-white"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>Promotions & Vouchers ({promotions.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("locations");
            setSearchQuery("");
          }}
          className={`px-4 py-2.5 text-xs font-mono font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
            activeTab === "locations"
              ? "border-[var(--color-petrol-700)] text-[var(--color-petrol-800)] bg-white"
              : "border-transparent text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)]"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Plant & Facilities ({locations.length})</span>
        </button>
      </div>

      {/* 4. Domain Tab Views */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg shadow-xs overflow-hidden">
        {/* TAB 1: CLINICAL ARTICLES */}
        {activeTab === "articles" && (
          <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[260px]">
                  <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search article title, slug, or author..."
                    className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                  />
                </div>

                <select
                  value={articleCategoryFilter}
                  onChange={(e) => setArticleCategoryFilter(e.target.value as "ALL" | ArticleCategory)}
                  className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                >
                  <option value="ALL">All Categories</option>
                  {Object.entries(ARTICLE_CATEGORY_CONFIG).map(([k, cfg]) => (
                    <option key={k} value={k}>
                      {cfg.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportArticles}
                  className="px-3 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedArticle(null);
                    setIsArticleDrawerOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write Article</span>
                </button>
              </div>
            </div>

            {/* 40px Compact Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                    <th className="px-4 py-2 font-semibold">Title & Clinical Excerpt</th>
                    <th className="px-4 py-2 font-semibold">Category</th>
                    <th className="px-4 py-2 font-semibold">Author</th>
                    <th className="px-4 py-2 font-semibold text-center">Read Time</th>
                    <th className="px-4 py-2 font-semibold text-center">Status</th>
                    <th className="px-4 py-2 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                  {filteredArticles.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-[var(--color-steel-500)]">
                        No clinical articles matching active filters.
                      </td>
                    </tr>
                  ) : (
                    filteredArticles.map((art, idx) => {
                      const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";
                      const catCfg = ARTICLE_CATEGORY_CONFIG[art.category];

                      return (
                        <tr
                          key={art.id}
                          data-testid={`article-row-${art.slug}`}
                          className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                        >
                          <td className="px-4 py-2 min-w-[240px]">
                            <div className="font-semibold text-[var(--color-ink-950)] truncate max-w-md">
                              {art.title}
                            </div>
                            <div className="text-[10px] font-mono text-[var(--color-steel-500)] truncate">
                              /resources/{art.slug}
                            </div>
                          </td>

                          <td className="px-4 py-2 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${catCfg.badgeClass}`}
                            >
                              {catCfg.label}
                            </span>
                          </td>

                          <td className="px-4 py-2 whitespace-nowrap text-[11px] text-[var(--color-steel-700)]">
                            {art.authorName}
                          </td>

                          <td className="px-4 py-2 text-center font-mono text-[11px] text-[var(--color-steel-600)]">
                            {art.readingTimeMinutes} min
                          </td>

                          <td className="px-4 py-2 text-center whitespace-nowrap">
                            {art.isPublished ? (
                              <button
                                type="button"
                                onClick={() => toggleArticlePublish(art.id)}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
                                title="Click to unpublish"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Published</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggleArticlePublish(art.id)}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors"
                                title="Click to publish"
                              >
                                <Clock className="w-3 h-3" />
                                <span>Draft</span>
                              </button>
                            )}
                          </td>

                          <td className="px-4 py-2 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedArticle(art);
                                  setIsArticleDrawerOpen(true);
                                }}
                                className="p-1 rounded text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)]"
                                title="Edit article"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Delete article "${art.title}"?`)) {
                                    deleteArticle(art.id);
                                    showToast({
                                      title: "Article Deleted",
                                      description: "The article has been removed.",
                                      type: "info",
                                    });
                                  }
                                }}
                                className="p-1 rounded text-rose-600 hover:bg-rose-50"
                                title="Delete article"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: MASTER PAGES */}
        {activeTab === "pages" && (
          <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[260px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search page title or slug..."
                  className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                />
              </div>

              <button
                type="button"
                onClick={handleExportPages}
                className="px-3 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>

            {/* 40px Compact Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                    <th className="px-4 py-2 font-semibold">Route Path Slug</th>
                    <th className="px-4 py-2 font-semibold">Page Title</th>
                    <th className="px-4 py-2 font-semibold">SEO Meta Description</th>
                    <th className="px-4 py-2 font-semibold text-center">Status</th>
                    <th className="px-4 py-2 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                  {filteredPages.map((pg, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                    return (
                      <tr
                        key={pg.id}
                        data-testid={`page-row-${pg.slug}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-petrol-800)] whitespace-nowrap">
                          /{pg.slug}
                        </td>

                        <td className="px-4 py-2 font-semibold text-[var(--color-ink-950)] min-w-[200px]">
                          {pg.title}
                        </td>

                        <td className="px-4 py-2 text-[11px] text-[var(--color-steel-600)] truncate max-w-xs">
                          {pg.metaDescription || "—"}
                        </td>

                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => togglePagePublish(pg.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                              pg.isPublished
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200"
                            }`}
                          >
                            {pg.isPublished ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            <span>{pg.isPublished ? "Active" : "Offline"}</span>
                          </button>
                        </td>

                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPage(pg);
                              setIsPageDrawerOpen(true);
                            }}
                            className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-700)] hover:text-white transition-colors"
                          >
                            Edit Page
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: DYNAMIC SITE BLOCKS */}
        {activeTab === "blocks" && (
          <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[260px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search block key or name..."
                  className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                />
              </div>

              <div className="text-xs font-mono text-[var(--color-steel-500)]">
                Dynamic Storefront Elements (JSONB)
              </div>
            </div>

            {/* Blocks Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                    <th className="px-4 py-2 font-semibold">Key Identifier</th>
                    <th className="px-4 py-2 font-semibold">Block Name & Scope</th>
                    <th className="px-4 py-2 font-semibold">Configured Parameters</th>
                    <th className="px-4 py-2 font-semibold text-center">Status</th>
                    <th className="px-4 py-2 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                  {filteredBlocks.map((blk, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                    return (
                      <tr
                        key={blk.id}
                        data-testid={`block-row-${blk.key}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-petrol-800)] whitespace-nowrap">
                          {blk.key}
                        </td>

                        <td className="px-4 py-2 min-w-[200px]">
                          <div className="font-semibold text-[var(--color-ink-950)]">
                            {blk.name}
                          </div>
                          <div className="text-[10px] text-[var(--color-steel-500)] truncate">
                            {blk.description}
                          </div>
                        </td>

                        <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-steel-600)] max-w-xs truncate">
                          {Object.keys(blk.content).join(", ")}
                        </td>

                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleSiteBlockActive(blk.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                              blk.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200"
                            }`}
                          >
                            {blk.isActive ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            <span>{blk.isActive ? "Active" : "Disabled"}</span>
                          </button>
                        </td>

                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBlock(blk);
                              setIsBlockModalOpen(true);
                            }}
                            className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-700)] hover:text-white transition-colors"
                          >
                            Configure
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: PROMOTIONS & VOUCHERS */}
        {activeTab === "promotions" && (
          <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[260px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search promo code or campaign..."
                  className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportPromotions}
                  className="px-3 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedPromo(null);
                    setIsPromoModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>New Voucher</span>
                </button>
              </div>
            </div>

            {/* Promotions Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                    <th className="px-4 py-2 font-semibold">Voucher Code</th>
                    <th className="px-4 py-2 font-semibold">Campaign Name</th>
                    <th className="px-4 py-2 font-semibold">Discount Rule</th>
                    <th className="px-4 py-2 font-semibold">Min. Order</th>
                    <th className="px-4 py-2 font-semibold text-center">Redeemed</th>
                    <th className="px-4 py-2 font-semibold text-center">Status</th>
                    <th className="px-4 py-2 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                  {filteredPromotions.map((promo, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                    return (
                      <tr
                        key={promo.id}
                        data-testid={`promo-row-${promo.code}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        <td className="px-4 py-2 font-mono font-bold text-[var(--color-petrol-800)] tracking-wider whitespace-nowrap">
                          {promo.code}
                        </td>

                        <td className="px-4 py-2 font-semibold text-[var(--color-ink-950)] min-w-[180px]">
                          {promo.name}
                        </td>

                        <td className="px-4 py-2 font-mono text-[11px] whitespace-nowrap">
                          {promo.discountType === "percentage" ? (
                            <span className="font-bold text-emerald-700">{promo.discountValue}% OFF</span>
                          ) : (
                            <span className="font-bold text-emerald-700">PKR {promo.discountValue.toLocaleString()} OFF</span>
                          )}
                          {promo.maxDiscountPkr && (
                            <span className="text-[10px] text-[var(--color-steel-500)] ml-1">
                              (Cap: PKR {promo.maxDiscountPkr.toLocaleString()})
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-steel-700)] tabular-nums">
                          PKR {promo.minOrderAmountPkr.toLocaleString()}
                        </td>

                        <td className="px-4 py-2 text-center font-mono text-[11px] font-bold text-[var(--color-ink-950)] tabular-nums">
                          {promo.timesUsed} {promo.usageLimit ? `/ ${promo.usageLimit}` : ""}
                        </td>

                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => togglePromotionActive(promo.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                              promo.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200"
                            }`}
                          >
                            {promo.isActive ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            <span>{promo.isActive ? "Active" : "Paused"}</span>
                          </button>
                        </td>

                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedPromo(promo);
                                setIsPromoModalOpen(true);
                              }}
                              className="p-1 rounded text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)]"
                              title="Edit promo"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Delete promotion code "${promo.code}"?`)) {
                                  deletePromotion(promo.id);
                                  showToast({
                                    title: "Promotion Deleted",
                                    description: "Voucher has been deleted.",
                                    type: "info",
                                  });
                                }
                              }}
                              className="p-1 rounded text-rose-600 hover:bg-rose-50"
                              title="Delete promo"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: PLANT & FACILITIES */}
        {activeTab === "locations" && (
          <div>
            {/* Toolbar */}
            <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
              <div className="relative min-w-[260px]">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search plant name, city or country..."
                  className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportLocations}
                  className="px-3 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedLocation(null);
                    setIsLocationModalOpen(true);
                  }}
                  className="px-3.5 py-1.5 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Facility</span>
                </button>
              </div>
            </div>

            {/* Locations Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                    <th className="px-4 py-2 font-semibold">Facility Name & Type</th>
                    <th className="px-4 py-2 font-semibold">Address & City</th>
                    <th className="px-4 py-2 font-semibold">Contact Info</th>
                    <th className="px-4 py-2 font-semibold text-center">Sort Order</th>
                    <th className="px-4 py-2 font-semibold text-center">Status</th>
                    <th className="px-4 py-2 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
                  {filteredLocations.map((loc, idx) => {
                    const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";

                    return (
                      <tr
                        key={loc.id}
                        data-testid={`loc-row-${loc.id}`}
                        className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                      >
                        <td className="px-4 py-2 min-w-[220px]">
                          <div className="font-semibold text-[var(--color-ink-950)]">
                            {loc.name}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {loc.isFactory && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
                                FORGE PLANT
                              </span>
                            )}
                            {loc.isHeadquarters && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-mono font-bold bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-800)] border border-[var(--color-tungsten-200)]">
                                CORPORATE HQ
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-2 text-xs">
                          <div className="text-[var(--color-ink-950)]">
                            {loc.addressLine1}
                          </div>
                          <div className="text-[10px] font-mono text-[var(--color-steel-500)]">
                            {loc.city}, {loc.stateProvince} ({loc.countryCode})
                          </div>
                        </td>

                        <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-steel-700)]">
                          <div>{loc.phone || "—"}</div>
                          <div className="text-[10px] text-[var(--color-steel-500)]">{loc.email || "—"}</div>
                        </td>

                        <td className="px-4 py-2 text-center font-mono text-xs tabular-nums">
                          #{loc.sortOrder}
                        </td>

                        <td className="px-4 py-2 text-center whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => toggleLocationActive(loc.id)}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                              loc.isActive
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                                : "bg-zinc-100 text-zinc-600 border border-zinc-200 hover:bg-zinc-200"
                            }`}
                          >
                            {loc.isActive ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            <span>{loc.isActive ? "Online" : "Hidden"}</span>
                          </button>
                        </td>

                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLocation(loc);
                                setIsLocationModalOpen(true);
                              }}
                              className="p-1 rounded text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)]"
                              title="Edit location"
                            >
                              <Edit className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                if (confirm(`Delete location "${loc.name}"?`)) {
                                  deleteLocation(loc.id);
                                  showToast({
                                    title: "Facility Deleted",
                                    description: "Location removed.",
                                    type: "info",
                                  });
                                }
                              }}
                              className="p-1 rounded text-rose-600 hover:bg-rose-50"
                              title="Delete location"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Drawers and Modals */}
      <ArticleEditorDrawer
        isOpen={isArticleDrawerOpen}
        onClose={() => {
          setIsArticleDrawerOpen(false);
          setSelectedArticle(null);
        }}
        article={selectedArticle}
        onSave={(data) => {
          saveArticle(data);
          showToast({
            title: selectedArticle ? "Article Updated" : "Article Draft Saved",
            description: `"${data.title}" successfully saved.`,
            type: "success",
          });
        }}
      />

      <PageEditorDrawer
        isOpen={isPageDrawerOpen}
        onClose={() => {
          setIsPageDrawerOpen(false);
          setSelectedPage(null);
        }}
        page={selectedPage}
        onSave={(data) => {
          savePage(data);
          showToast({
            title: "Master Page Updated",
            description: `/${data.slug} saved and updated.`,
            type: "success",
          });
        }}
      />

      <SiteBlockModal
        isOpen={isBlockModalOpen}
        onClose={() => {
          setIsBlockModalOpen(false);
          setSelectedBlock(null);
        }}
        block={selectedBlock}
        onSave={(blockId, content) => {
          updateSiteBlock(blockId, content);
          showToast({
            title: "Site Block Configured",
            description: "Dynamic storefront parameters updated.",
            type: "success",
          });
        }}
      />

      <PromotionModal
        isOpen={isPromoModalOpen}
        onClose={() => {
          setIsPromoModalOpen(false);
          setSelectedPromo(null);
        }}
        promotion={selectedPromo}
        onSave={(data) => {
          savePromotion(data);
          showToast({
            title: selectedPromo ? "Promotion Updated" : "Voucher Created",
            description: `Code: ${data.code} is active.`,
            type: "success",
          });
        }}
      />

      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => {
          setIsLocationModalOpen(false);
          setSelectedLocation(null);
        }}
        location={selectedLocation}
        onSave={(data) => {
          saveLocation(data);
          showToast({
            title: selectedLocation ? "Facility Updated" : "Facility Added",
            description: `${data.name} saved.`,
            type: "success",
          });
        }}
      />
    </div>
  );
};
