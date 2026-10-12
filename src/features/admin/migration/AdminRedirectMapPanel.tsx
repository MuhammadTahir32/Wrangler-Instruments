/**
 * Administrative 301 Redirects & SEO Edge Middleware Studio Panel
 * Wrangler Surgical Instruments · P7-06
 * Matches 01-PRD.md §11.3, REDIRECTS-AND-SEO-MAP.md, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Globe2,
  Search,
  ShieldCheck,
  Zap,
  RotateCcw,
} from "lucide-react";
import {
  REDIRECT_RULES,
  resolveRedirect,
  calculateRedirectStats,
  exportRedirectManifest,
} from "./redirect-engine";
import { RedirectMatchResult } from "./redirect-types";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export function AdminRedirectMapPanel(): React.JSX.Element {
  const toast = useOptionalAdminToast();

  const [testInput, setTestInput] = useState<string>("/product/mayo-hegar-180?utm_source=email");
  const [testResult, setTestResult] = useState<RedirectMatchResult | null>(() =>
    resolveRedirect("/product/mayo-hegar-180?utm_source=email")
  );
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  const stats = calculateRedirectStats();

  const handleTestUrlChange = (val: string) => {
    setTestInput(val);
    if (!val.trim()) {
      setTestResult(null);
    } else {
      setTestResult(resolveRedirect(val));
    }
  };

  const handleQuickTest = (sample: string) => {
    setTestInput(sample);
    setTestResult(resolveRedirect(sample));
  };

  const handleDownloadManifest = () => {
    try {
      const manifest = exportRedirectManifest();
      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(manifest, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "redirects-manifest.json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast?.showSuccessToast("Downloaded redirects-manifest.json for Cloudflare Workers.");
    } catch {
      toast?.showErrorToast("Failed to download redirects manifest.");
    }
  };

  const filteredRules = REDIRECT_RULES.filter((rule) => {
    if (categoryFilter !== "all" && rule.category !== categoryFilter) {
      return false;
    }
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      rule.from.toLowerCase().includes(q) ||
      rule.to.toLowerCase().includes(q) ||
      rule.reason.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Total 301 Rules</span>
            <Globe2 className="w-4 h-4 text-petrol-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-950">
            {stats.totalRules}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            Permanent edge redirects
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Exact Path Rules</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            {stats.exactRules}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            Corporate, CSR & deprecated
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Pattern Rules</span>
            <Zap className="w-4 h-4 text-gold-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-700">
            {stats.patternRules}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            /product/:slug & categories
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Edge Resolution Latency</span>
            <Zap className="w-4 h-4 text-petrol-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-petrol-900">
            &lt; 1.0 ms
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            Cloudflare Worker edge
          </div>
        </div>
      </div>

      {/* Interactive Live URL Tester */}
      <div className="p-5 bg-white border border-steel-200 rounded-lg shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-steel-100 pb-3">
          <div>
            <h3 className="text-sm font-bold text-ink-950 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-gold-500" />
              <span>Interactive Edge 301 Redirect Tester</span>
            </h3>
            <p className="text-xs text-steel-600">
              Type or paste any legacy WordPress URL or path to verify edge redirection, query preservation, and HTTP status.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadManifest}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-steel-200 hover:bg-steel-300 text-ink-950 text-xs font-bold rounded transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-steel-600" />
              <span>Download Manifest JSON</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="redirect-test-input" className="block text-xs font-medium text-steel-700 mb-1">
            Legacy Input URL / Path:
          </label>
          <div className="flex items-center gap-2">
            <input
              id="redirect-test-input"
              type="text"
              value={testInput}
              onChange={(e) => handleTestUrlChange(e.target.value)}
              placeholder="e.g. /product/metzenbaum-scissors?utm_source=google"
              className="flex-1 font-mono text-xs px-3 py-2 bg-steel-50 border border-steel-300 rounded focus:ring-2 focus:ring-petrol-700 focus:outline-none text-ink-950"
            />
            <button
              type="button"
              onClick={() => handleTestUrlChange("")}
              className="p-2 text-steel-500 hover:text-ink-950 hover:bg-steel-100 rounded transition-colors"
              title="Clear input"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Quick Sample Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-steel-600">
          <span className="text-[11px] font-medium text-steel-500">Quick test samples:</span>
          {[
            "/about-us",
            "/sustainability/how-electrosurgery-works",
            "/product/adson-forceps-120mm?v=1",
            "/product-category/forceps",
            "/wishlist",
            "/book-appointment",
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => handleQuickTest(sample)}
              className="font-mono text-[10px] px-2 py-0.5 rounded bg-steel-100 hover:bg-steel-200 text-steel-700 transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {/* Live Match Result Box */}
        {testResult ? (
          <div className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Redirect Match Found (HTTP {testResult.status} Permanent)</span>
              </span>
              <span className="font-mono text-[10px] uppercase font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Rule: {testResult.rule?.id}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
              <div>
                <span className="block text-[10px] font-medium text-steel-500">Normalized Request Path:</span>
                <span className="font-mono text-xs text-ink-950 break-all">{testResult.originalPath}</span>
              </div>
              <div>
                <span className="block text-[10px] font-medium text-steel-500">Edge Redirect Destination:</span>
                <span className="font-mono text-xs font-bold text-petrol-900 break-all flex items-center gap-1">
                  <span>{testResult.redirectUrl}</span>
                  <ArrowRight className="w-3 h-3 text-petrol-700" />
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-emerald-200/60 text-[11px] text-emerald-900">
              <span className="font-semibold">SEO Rationale:</span> {testResult.reason}
            </div>
          </div>
        ) : (
          <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg text-xs text-steel-600">
            <span>No redirect match for this path. Request passes through cleanly to default TanStack Start router.</span>
          </div>
        )}
      </div>

      {/* Rules Directory Table */}
      <div className="border border-steel-200 rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between border-b border-steel-200 bg-steel-50/80 p-4 gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: "ALL RULES" },
                { id: "corporate", label: "CORPORATE" },
                { id: "csr_education", label: "CSR & GUIDES" },
                { id: "retail_deprecation", label: "RETAIL DEPRECATIONS" },
                { id: "products", label: "PRODUCTS" },
                { id: "categories", label: "CATEGORIES" },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoryFilter(cat.id)}
                className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                  categoryFilter === cat.id
                    ? "bg-petrol-800 text-white font-bold"
                    : "bg-steel-100 text-steel-700 hover:bg-steel-200"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-steel-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search redirect rules..."
              className="text-xs pl-8 pr-3 py-1 bg-white border border-steel-300 rounded focus:outline-none focus:ring-1 focus:ring-petrol-700 text-ink-950 w-48 sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50/80">
                <th className="py-2.5 px-3">Rule ID & Category</th>
                <th className="py-2.5 px-3">Legacy WordPress Path</th>
                <th className="py-2.5 px-3">Target TanStack Route</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">SEO / Business Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {filteredRules.map((rule) => (
                <tr key={rule.id} className="hover:bg-steel-50/60">
                  <td className="py-2.5 px-3 align-top whitespace-nowrap">
                    <span className="font-mono text-[10px] font-bold text-steel-700 block">
                      {rule.id}
                    </span>
                    <span className="inline-block px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider bg-steel-100 text-steel-600 border border-steel-200 mt-0.5">
                      {rule.category.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 align-top font-mono text-[11px] text-red-700 font-medium">
                    {rule.from}
                  </td>
                  <td className="py-2.5 px-3 align-top font-mono text-[11px] text-emerald-800 font-bold">
                    <div className="flex items-center gap-1">
                      <span>{rule.to}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                    </div>
                  </td>
                  <td className="py-2.5 px-3 align-top whitespace-nowrap">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      HTTP {rule.status}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 align-top text-steel-600 text-[11px]">
                    {rule.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
