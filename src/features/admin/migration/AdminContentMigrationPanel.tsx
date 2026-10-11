/**
 * Administrative Content Migration & Entity Sanitization Studio Panel
 * Wrangler Surgical Instruments · P7-05
 * Matches 01-PRD.md §11.3, REGULATORY-CLAIMS.md, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  FileText,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Download,
  Building2,
  Sparkles,
  ExternalLink,
  Search,
  Check,
} from "lucide-react";
import {
  ContentMigrationBatchResult,
  MigratedContentItem,
  InconsistencyOccurrence,
} from "./content-migration-types";
import { executeContentMigration } from "./content-migration-engine";
import {
  CANONICAL_BRAND_NAME,
  CANONICAL_LEGAL_ENTITY,
  CANONICAL_FACTORY_ADDRESS,
} from "./content-sanitizer";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export function AdminContentMigrationPanel(): React.JSX.Element {
  const toast = useOptionalAdminToast();

  const [migrationResult, setMigrationResult] = useState<ContentMigrationBatchResult>(() =>
    executeContentMigration({ isDryRun: true })
  );
  const [activeTab, setActiveTab] = useState<"inconsistencies" | "documents" | "matrix">(
    "inconsistencies"
  );
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [filterType, setFilterType] = useState<string>("all");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [hasCommitted, setHasCommitted] = useState<boolean>(false);

  const handleRunAudit = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const res = executeContentMigration({ isDryRun: true });
      setMigrationResult(res);
      setIsProcessing(false);
      setHasCommitted(false);
      toast?.showSuccessToast(
        `Content audit completed: scanned ${res.summary.totalDocuments} items, healed ${res.summary.totalModifications} anomalies.`
      );
    }, 250);
  };

  const handleCommitMigration = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const res = executeContentMigration({ isDryRun: false });
      setMigrationResult(res);
      setIsProcessing(false);
      setHasCommitted(true);
      toast?.showSuccessToast(
        `Successfully committed content migration: ${res.summary.totalDocuments} documents unified and updated.`
      );
    }, 400);
  };

  const handleDownloadReport = () => {
    try {
      const dataStr =
        "data:text/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(migrationResult, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute(
        "download",
        `content-migration-report-${new Date().toISOString().slice(0, 10)}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      toast?.showSuccessToast("Downloaded content migration audit report.");
    } catch {
      toast?.showErrorToast("Failed to download content audit report.");
    }
  };

  const filteredOccurrences = migrationResult.allOccurrences.filter((occ) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      occ.documentTitle.toLowerCase().includes(q) ||
      occ.originalSnippet.toLowerCase().includes(q) ||
      occ.replacedSnippet.toLowerCase().includes(q) ||
      occ.explanation.toLowerCase().includes(q)
    );
  });

  const filteredDocuments = migrationResult.items.filter((doc) => {
    if (filterType !== "all" && doc.type !== filterType) return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      doc.title.toLowerCase().includes(q) ||
      doc.targetSlug.toLowerCase().includes(q) ||
      doc.category.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Scanned Corpus</span>
            <FileText className="w-4 h-4 text-petrol-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-950">
            {migrationResult.summary.totalDocuments}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            {migrationResult.summary.totalArticles} articles · {migrationResult.summary.totalPages} pages · {migrationResult.summary.totalPolicies} policies
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Entity Normalizations</span>
            <Building2 className="w-4 h-4 text-petrol-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-700">
            {migrationResult.summary.entityCorrectionsCount}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            Unified to Sialkot legal entity
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Regulatory Claims Healed</span>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            {migrationResult.summary.regulatoryCorrectionsCount}
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            FDA / EU MDR / UKCA compliant
          </div>
        </div>

        <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg">
          <div className="flex items-center justify-between text-xs text-steel-500 font-medium mb-1">
            <span>Calibrated Integrity</span>
            <Sparkles className="w-4 h-4 text-gold-500" />
          </div>
          <div className="text-2xl font-bold font-mono text-petrol-900">
            {migrationResult.summary.complianceScorePercent}%
          </div>
          <div className="text-[11px] text-steel-600 mt-1">
            Zero unresolved claims remaining
          </div>
        </div>
      </div>

      {/* Control Action Bar */}
      <div className="p-4 bg-steel-50/70 border border-steel-200 rounded-lg flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRunAudit}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-steel-200 hover:bg-steel-300 disabled:opacity-50 text-ink-950 text-xs font-bold rounded transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-petrol-800 ${isProcessing ? "animate-spin" : ""}`} />
            <span>Re-Run Content Audit</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-steel-200 hover:bg-steel-300 text-ink-950 text-xs font-bold rounded transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-steel-600" />
            <span>Download Audit JSON</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCommitMigration}
            disabled={isProcessing || hasCommitted}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded transition-colors shadow-sm ${
              hasCommitted
                ? "bg-emerald-700 text-white"
                : "bg-petrol-800 hover:bg-petrol-700 text-white disabled:opacity-50"
            }`}
          >
            {hasCommitted ? (
              <>
                <Check className="w-3.5 h-3.5 text-gold-400" />
                <span>Migration Committed & Clean</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                <span>Commit Unified Content</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Studio View Tabs */}
      <div className="border border-steel-200 rounded-lg overflow-hidden bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-steel-200 bg-steel-50/80 px-4 pt-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("inconsistencies")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "inconsistencies"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Inconsistencies & Fixes ({migrationResult.allOccurrences.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("documents")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "documents"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-petrol-700" />
              <span>Migrated Documents ({migrationResult.items.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("matrix")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "matrix"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-petrol-700" />
              <span>Canonical Standards Matrix</span>
            </button>
          </div>

          <div className="pb-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-steel-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search audit records..."
                className="text-xs pl-8 pr-3 py-1 bg-white border border-steel-300 rounded focus:outline-none focus:ring-1 focus:ring-petrol-700 text-ink-950 w-48 sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* View 1: Inconsistencies & Diff Table */}
        {activeTab === "inconsistencies" && (
          <div className="p-4 space-y-4">
            {filteredOccurrences.length === 0 ? (
              <div className="py-12 text-center text-steel-500 text-xs">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="font-bold text-ink-950">No copy inconsistencies detected.</p>
                <p className="text-[11px] text-steel-500 mt-0.5">
                  All examined texts strictly conform to verified regulatory and entity rules.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50/80">
                      <th className="py-2.5 px-3">Rule & Category</th>
                      <th className="py-2.5 px-3">Document / Target Slug</th>
                      <th className="py-2.5 px-3">Legacy Raw Text</th>
                      <th className="py-2.5 px-3">Sanitized Canonical Replacement</th>
                      <th className="py-2.5 px-3">Statutory Basis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-steel-100">
                    {filteredOccurrences.map((occ: InconsistencyOccurrence, idx: number) => (
                      <tr key={`${occ.ruleId}-${idx}`} className="hover:bg-steel-50/60">
                        <td className="py-2.5 px-3 align-top whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                              occ.category === "regulatory_claims"
                                ? "bg-red-50 text-red-700 border border-red-200"
                                : occ.category === "entity_naming"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            {occ.category.replace("_", " ")}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 align-top">
                          <div className="font-bold text-ink-950">{occ.documentTitle}</div>
                          <div className="font-mono text-[10px] text-steel-500">{occ.documentSlug}</div>
                        </td>
                        <td className="py-2.5 px-3 align-top">
                          <div className="font-mono text-[11px] text-red-700 bg-red-50/60 p-1.5 rounded border border-red-200 line-through">
                            "{occ.originalSnippet}"
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top">
                          <div className="font-mono text-[11px] text-emerald-800 bg-emerald-50/60 p-1.5 rounded border border-emerald-200 font-bold">
                            "{occ.replacedSnippet}"
                          </div>
                        </td>
                        <td className="py-2.5 px-3 align-top text-steel-600 text-[11px]">
                          <div>{occ.explanation}</div>
                          {occ.regulatoryCitation && (
                            <div className="text-[10px] text-petrol-800 font-medium mt-0.5">
                              § {occ.regulatoryCitation}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* View 2: Migrated Documents Explorer */}
        {activeTab === "documents" && (
          <div className="p-4 space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-steel-200">
              <span className="text-xs text-steel-600 font-medium">Filter Type:</span>
              {(["all", "article", "page", "policy", "site_block"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFilterType(type)}
                  className={`px-2.5 py-1 text-xs rounded font-medium transition-colors ${
                    filterType === type
                      ? "bg-petrol-800 text-white font-bold"
                      : "bg-steel-100 text-steel-700 hover:bg-steel-200"
                  }`}
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredDocuments.map((doc: MigratedContentItem) => (
                <div
                  key={doc.id}
                  className={`p-4 border rounded-lg transition-all ${
                    selectedDocId === doc.id
                      ? "border-petrol-700 bg-petrol-50/30 ring-1 ring-petrol-700"
                      : "border-steel-200 bg-white hover:border-steel-300"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-steel-100 text-steel-700 border border-steel-300 mr-2">
                        {doc.type}
                      </span>
                      <span className="font-bold text-xs text-ink-950">{doc.title}</span>
                    </div>

                    {doc.isClean ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Clean
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                        <AlertTriangle className="w-3 h-3" />
                        {doc.occurrences.length} fixes
                      </span>
                    )}
                  </div>

                  <div className="font-mono text-[10px] text-petrol-800 mt-1 flex items-center gap-1">
                    <span>{doc.targetSlug}</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                  </div>

                  {doc.subtitle && (
                    <p className="text-[11px] text-steel-600 mt-2 line-clamp-2 leading-relaxed">
                      {doc.subtitle}
                    </p>
                  )}

                  <div className="mt-3 pt-3 border-t border-steel-100 flex items-center justify-between text-[10px] text-steel-500">
                    <span>Category: {doc.categoryLabel || doc.category}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDocId(selectedDocId === doc.id ? null : doc.id)}
                      className="text-petrol-800 font-bold hover:underline"
                    >
                      {selectedDocId === doc.id ? "Hide Diff" : "Inspect Document"}
                    </button>
                  </div>

                  {selectedDocId === doc.id && (
                    <div className="mt-3 pt-3 border-t border-steel-200 bg-steel-50 p-3 rounded font-mono text-[11px] text-ink-950 max-h-60 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                      {doc.sanitizedContent}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* View 3: Canonical Standards Matrix */}
        {activeTab === "matrix" && (
          <div className="p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-ink-950 mb-1">
                Canonical Entity & Regulatory Phrasing Standards
              </h3>
              <p className="text-xs text-steel-600">
                Mandatory rules enforced across all public routes, administrative panels, and exported PDFs (01-PRD.md §2.2 and REGULATORY-CLAIMS.md).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg space-y-2">
                <div className="text-xs font-bold text-petrol-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-petrol-800" />
                  <span>Corporate Entity Standards</span>
                </div>
                <div className="text-xs space-y-1.5 pt-1">
                  <div>
                    <span className="text-steel-500 block text-[10px]">Primary Brand Name:</span>
                    <span className="font-bold text-ink-950">{CANONICAL_BRAND_NAME}</span>
                  </div>
                  <div>
                    <span className="text-steel-500 block text-[10px]">Legal Manufacturer (SECP):</span>
                    <span className="font-bold text-ink-950">{CANONICAL_LEGAL_ENTITY}</span>
                  </div>
                  <div>
                    <span className="text-steel-500 block text-[10px]">Headquarters & Works:</span>
                    <span className="font-bold text-ink-950">{CANONICAL_FACTORY_ADDRESS}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg space-y-2">
                <div className="text-xs font-bold text-petrol-900 uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" />
                  <span>Statutory Compliance Language</span>
                </div>
                <div className="text-xs space-y-1.5 pt-1">
                  <div>
                    <span className="text-steel-500 block text-[10px]">US FDA (21 CFR Part 807):</span>
                    <span className="font-bold text-emerald-800">
                      "US FDA Registered Establishment & Listed Medical Devices"
                    </span>
                  </div>
                  <div>
                    <span className="text-steel-500 block text-[10px]">EU MDR (Regulation 2017/745):</span>
                    <span className="font-bold text-emerald-800">
                      "CE Marked in Full Compliance with EU MDR (Class I, Ir, IIa)"
                    </span>
                  </div>
                  <div>
                    <span className="text-steel-500 block text-[10px]">Quality Management System:</span>
                    <span className="font-bold text-emerald-800">
                      "ISO 13485:2016 Certified Medical Devices QMS"
                    </span>
                  </div>
                  <div>
                    <span className="text-steel-500 block text-[10px]">Great Britain Conformity:</span>
                    <span className="font-bold text-emerald-800">
                      "UKCA Marked under UK MDR 2002 / MHRA Registered"
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
