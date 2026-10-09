/**
 * Global SEO & Search Console Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Globe, Search, Eye } from "lucide-react";
import type { SeoDefaultsSettings } from "../admin-settings-store";

export interface SeoSettingsPanelProps {
  seoDefaults: SeoDefaultsSettings;
  onChange: (updates: Partial<SeoDefaultsSettings>) => void;
}

export function SeoSettingsPanel({
  seoDefaults,
  onChange,
}: SeoSettingsPanelProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Globe className="w-5 h-5 text-petrol-700" />
            Global SEO Defaults & Search Indexing
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Configure global title metadata suffixes, canonical URLs, Google Search Console verification tokens, and social sharing plates.
          </p>
        </div>
      </div>

      {/* Primary Configuration */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Search className="w-4 h-4 text-petrol-700" />
          Metadata & Indexation Parameters
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div>
            <label
              htmlFor="seo-title-suffix"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Default Page Title Suffix *
            </label>
            <input
              id="seo-title-suffix"
              type="text"
              value={seoDefaults.siteTitleSuffix}
              onChange={(e) => onChange({ siteTitleSuffix: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seo-canonical-domain"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Canonical Production Hostname *
            </label>
            <input
              id="seo-canonical-domain"
              type="text"
              value={seoDefaults.canonicalDomain}
              onChange={(e) => onChange({ canonicalDomain: e.target.value })}
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="seo-meta-desc"
            className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
          >
            Default Fallback Meta Description *
          </label>
          <textarea
            id="seo-meta-desc"
            rows={3}
            value={seoDefaults.defaultMetaDescription}
            onChange={(e) =>
              onChange({ defaultMetaDescription: e.target.value })
            }
            className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none text-xs"
          />
          <div className="flex justify-between text-[10px] text-steel-500 mt-1">
            <span>Recommended length: 140–160 characters</span>
            <span
              className={
                seoDefaults.defaultMetaDescription.length > 160
                  ? "text-amber-600 font-bold"
                  : "text-steel-600"
              }
            >
              {seoDefaults.defaultMetaDescription.length} characters
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-2">
          <div>
            <label
              htmlFor="seo-gsc-tag"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Google Search Console Verification Tag
            </label>
            <input
              id="seo-gsc-tag"
              type="text"
              value={seoDefaults.googleSearchConsoleTag}
              onChange={(e) =>
                onChange({ googleSearchConsoleTag: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="seo-fallback-og"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Fallback Social OpenGraph Image URL
            </label>
            <input
              id="seo-fallback-og"
              type="text"
              value={seoDefaults.fallbackOgImageUrl}
              onChange={(e) =>
                onChange({ fallbackOgImageUrl: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>

        <div className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-ink-950">
              Search Engine Indexation (robots.txt & meta robots)
            </div>
            <p className="text-[11px] text-steel-500 mt-0.5">
              Disable on staging / QA preview deployments to prevent duplicate content indexing.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={seoDefaults.allowIndexing}
              onChange={(e) => onChange({ allowIndexing: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-steel-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-steel-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
          </label>
        </div>
      </div>

      {/* Google SERP Snippet Simulator Preview */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-3 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Eye className="w-4 h-4 text-petrol-700" />
          Google SERP Search Result Simulator
        </h4>

        <div className="p-4 bg-white border border-steel-200 rounded-lg max-w-xl font-sans">
          <div className="text-[11px] text-steel-500 font-mono truncate">
            {seoDefaults.canonicalDomain}
          </div>
          <div className="text-sm text-blue-700 hover:underline font-medium cursor-pointer truncate mt-0.5">
            Surgical Scissors & Forceps {seoDefaults.siteTitleSuffix}
          </div>
          <div className="text-xs text-steel-600 mt-1 line-clamp-2 leading-relaxed">
            {seoDefaults.defaultMetaDescription}
          </div>
        </div>
      </div>
    </div>
  );
}
