import React, { useState, useMemo } from "react";
import { BookOpen, Clock, Search, ArrowRight, Sparkles, Filter, FileText, CheckCircle2 } from "lucide-react";
import { RESOURCE_ARTICLES } from "./data";
import type { ResourceCategory } from "./types";
import { Reveal } from "@/components/motion/Reveal";

const CATEGORIES: { id: ResourceCategory; label: string }[] = [
  { id: "all", label: "All Dossiers" },
  { id: "clinical_guides", label: "Clinical Protocols & IFU" },
  { id: "biomedical_engineering", label: "Biomedical Engineering" },
  { id: "materials_science", label: "Metallurgy & Materials" },
];

export function ResourcesHub(): React.JSX.Element {
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredArticles = useMemo(() => {
    return RESOURCE_ARTICLES.filter((article) => {
      const matchesCategory =
        selectedCategory === "all" || article.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        article.title.toLowerCase().includes(q) ||
        article.subtitle.toLowerCase().includes(q) ||
        article.excerpt.toLowerCase().includes(q) ||
        article.code.toLowerCase().includes(q) ||
        article.author.name.toLowerCase().includes(q) ||
        article.sections.some((s) => s.title.toLowerCase().includes(q));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const featuredArticle = useMemo(() => {
    return RESOURCE_ARTICLES.find((a) => a.isFeatured) || RESOURCE_ARTICLES[0];
  }, []);

  return (
    <div className="space-y-12">
      {/* Category Filter & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-[var(--surface)] border border-[var(--border-default)]">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none" role="tablist" aria-label="Resource Categories">
          <Filter className="w-4 h-4 text-[var(--text-muted)] mr-1 hidden sm:block shrink-0" />
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors shrink-0 ${
                  isActive
                    ? "bg-[var(--color-petrol-600)] text-white font-semibold"
                    : "bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] text-[var(--text-secondary)]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Real-time Search Input */}
        <div className="relative min-w-[240px] md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search guides, ASTM standards, alloys..."
            className="w-full pl-9 pr-3 py-1.5 bg-[var(--surface-sunken)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--color-petrol-500)]"
          />
        </div>
      </div>

      {/* Featured Lead Dossier (Only shown when viewing all and no search query) */}
      {selectedCategory === "all" && !searchQuery && featuredArticle && (
        <Reveal variant="up">
          <div className="p-8 sm:p-10 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
              <FileText className="w-48 h-48 text-white" />
            </div>

            <div className="relative z-10 max-w-3xl space-y-4">
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                <span className="px-2.5 py-0.5 bg-[var(--color-tungsten-500)]/20 text-[var(--color-tungsten-400)] border border-[var(--color-tungsten-500)]/30 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  FEATURED CLINICAL PROTOCOL
                </span>
                <span className="text-[var(--color-steel-400)]">{featuredArticle.code}</span>
                <span className="text-[var(--color-steel-400)] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {featuredArticle.readTime}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading tracking-tight text-white group-hover:text-[var(--color-petrol-300)] transition-colors">
                <a href={`/resources/${featuredArticle.slug}`}>
                  {featuredArticle.title}
                </a>
              </h2>

              <p className="text-sm sm:text-base text-[var(--color-steel-300)] font-light leading-relaxed">
                {featuredArticle.subtitle}
              </p>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-ink-800)] text-xs font-mono">
                <div className="text-[var(--color-steel-400)]">
                  Authored by <span className="text-white font-medium">{featuredArticle.author.name}</span> · {featuredArticle.author.credentials}
                </div>
                <a
                  href={`/resources/${featuredArticle.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-500)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
                >
                  <span>Access Clinical Whitepaper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      )}

      {/* Articles Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="text-xs font-mono text-[var(--text-muted)] uppercase tracking-wider">
            Showing {filteredArticles.length} {filteredArticles.length === 1 ? "Technical Dossier" : "Technical Dossiers"}
          </div>
          <div className="text-xs font-mono text-[var(--color-steel-500)]">
            PEER-REVIEWED METALLURGICAL STANDARDS
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="p-12 text-center bg-[var(--surface)] border border-[var(--border-default)] space-y-3">
            <BookOpen className="w-8 h-8 mx-auto text-[var(--text-muted)]" />
            <h3 className="text-base font-bold font-heading text-[var(--text-primary)]">
              No technical dossiers match your query
            </h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto">
              Try adjusting your search keywords or resetting the category filter to view all clinical resources.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="mt-2 px-4 py-1.5 bg-[var(--color-petrol-600)] text-white text-xs font-mono uppercase tracking-wider font-semibold"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article, idx) => (
              <Reveal key={article.slug} variant="up" delay={0.05 * idx}>
                <article className="group h-full p-6 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                        {article.categoryLabel}
                      </span>
                      <span className="text-[var(--text-muted)] flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {article.readTime}
                      </span>
                    </div>

                    <div className="font-mono text-[11px] text-[var(--color-steel-500)]">
                      {article.code}
                    </div>

                    <h3 className="text-lg font-bold font-heading text-[var(--text-primary)] group-hover:text-[var(--color-petrol-700)] transition-colors leading-snug">
                      <a href={`/resources/${article.slug}`}>
                        {article.title}
                      </a>
                    </h3>

                    <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-3">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                    <div className="text-[11px] text-[var(--text-secondary)] font-mono">
                      Author: <span className="font-semibold">{article.author.name}</span>
                    </div>

                    <a
                      href={`/resources/${article.slug}`}
                      className="inline-flex items-center justify-between w-full text-xs font-mono text-[var(--color-petrol-600)] group-hover:text-[var(--color-petrol-700)] font-semibold"
                    >
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Read Full Guide</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      {/* ISO 17664 / Peer Review Disclaimer Footnote */}
      <div className="p-6 bg-[var(--surface-sunken)] border border-[var(--border-default)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[var(--color-petrol-600)] shrink-0" />
          <span>All articles verified under ISO 13485:2016 and ISO 17664 clinical reprocessing standards.</span>
        </div>
        <div className="text-[var(--color-steel-600)]">
          WRANGLER CLINICAL ADVISORY BOARD
        </div>
      </div>
    </div>
  );
}
