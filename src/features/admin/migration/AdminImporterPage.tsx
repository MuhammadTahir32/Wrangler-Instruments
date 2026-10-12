/**
 * Administrative Catalog Importer Console
 * Wrangler Surgical Instruments · P7-01
 * Matches 01-PRD.md §11.3 & §12.5 and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useId } from "react";
import {
  UploadCloud,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Database,
  Play,
  RotateCcw,
  Sparkles,
  Layers,
  ShieldCheck,
  Download,
  Globe2,
} from "lucide-react";
import {
  ImportBatchResult,
  NormalizedProductRecord,
} from "./importer-types";
import { executeCatalogImport } from "./catalog-importer";
import { AdminImagePipelinePanel } from "./AdminImagePipelinePanel";
import { AdminDryRunQaPanel } from "./AdminDryRunQaPanel";
import { AdminProductionImportPanel } from "./AdminProductionImportPanel";
import { AdminContentMigrationPanel } from "./AdminContentMigrationPanel";
import { AdminRedirectMapPanel } from "./AdminRedirectMapPanel";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";
import { useAdminProductsStore } from "../products/admin-products-store";

// Sample authentic WooCommerce export rows for instant testing
const SAMPLE_WOO_CSV = `sku,name,categories,regular_price,description,images
WR-101-120,"Adson Tissue Forceps 120mm 1x2 Teeth - Wrangler Surgical","Surgical Instruments > Forceps",1450,"Drop-forged surgical Adson forceps with 1x2 micro-teeth for plastic surgery.","https://wrangler.pk/wp-content/uploads/adson-120.jpg"
WR-204-145,"Metzenbaum Dissecting Scissors 14.5 cm Curved","General Surgery, Scissors & Shears",,"Triple-forged dissecting scissors with curved blunt/blunt tungsten cutting edges.","https://wrangler.pk/wp-content/uploads/metzenbaum-145.jpg"
WR-305-180,"Mayo-Hegar Needle Holder 7.0 inch TC Gold","Needle Holders > Cardiovascular",3200,"Gold ring handles with sintered tungsten carbide jaw inserts for 3-0 to 5-0 sutures.","https://wrangler.pk/wp-content/uploads/mayo-hegar-180.jpg"
WR-410-180,"Alexander Mastoid Chisel 180 mm (6mm Width)","ENT Instruments, Chisels",,"Drop-forged chisel for mastoidectomy and orthopedic bone gouging.","https://wrangler.pk/wp-content/uploads/alexander-chisel.jpg"
WR-601-140,"SUSI Single-Use Surgical Scalpel Handle #3 Fitment","Single Use > Knives & Scalpel",650,"Sterile single-use disposable scalpel handle fitting standard #10-#15 blades.","https://wrangler.pk/wp-content/uploads/susi-handle.jpg"
WR-715-130,"Weitlaner Self-Retaining Retractor 130mm (3x4 Blunt)","Retractors & Speculums",,"Self-retaining ratchet retractor for orthopedic spine surgery.","https://wrangler.pk/wp-content/uploads/weitlaner-130.jpg"`;

export function AdminImporterPage(): React.JSX.Element {
  const toast = useOptionalAdminToast();
  const { products } = useAdminProductsStore();
  const fileInputId = useId();

  const [rawText, setRawText] = useState<string>(SAMPLE_WOO_CSV);
  const [activeTab, setActiveTab] = useState<
    | "records"
    | "issues"
    | "categories"
    | "images"
    | "qa"
    | "production"
    | "content"
    | "redirects"
  >("records");
  const [importResult, setImportResult] = useState<ImportBatchResult | null>(() =>
    executeCatalogImport(SAMPLE_WOO_CSV, { isDryRun: true })
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [hasCommitted, setHasCommitted] = useState<boolean>(false);

  // Existing SKUs from catalog for idempotency checking
  const existingSkus = new Set(products.map((p) => p.sku));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = String(event.target?.result || "");
      setRawText(content);
      setHasCommitted(false);
      const res = executeCatalogImport(content, {
        isDryRun: true,
        existingCatalogSkus: existingSkus,
      });
      setImportResult(res);
      toast?.showSuccessToast(`Loaded ${file.name} (${res.stats.totalRowsProcessed} rows).`);
    };
    reader.readAsText(file);
  };

  const handleRunDryRun = () => {
    setIsProcessing(true);
    setHasCommitted(false);
    try {
      const res = executeCatalogImport(rawText, {
        isDryRun: true,
        existingCatalogSkus: existingSkus,
      });
      setImportResult(res);
      toast?.showSuccessToast(`Dry-run audit completed: ${res.stats.validRecordsCount} valid instruments.`);
    } catch (err) {
      console.error(err);
      toast?.showErrorToast("Failed to parse import data. Please check CSV format.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCommitImport = () => {
    setIsProcessing(true);
    try {
      const res = executeCatalogImport(rawText, {
        isDryRun: false,
        existingCatalogSkus: existingSkus,
      });
      setImportResult(res);
      setHasCommitted(true);
      toast?.showSuccessToast(
        `Successfully ingested ${res.stats.validRecordsCount} instruments into catalog.`
      );
    } catch (err) {
      console.error(err);
      toast?.showErrorToast("Commit failed. Please review error issues.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleLoadSample = () => {
    setRawText(SAMPLE_WOO_CSV);
    setHasCommitted(false);
    const res = executeCatalogImport(SAMPLE_WOO_CSV, {
      isDryRun: true,
      existingCatalogSkus: existingSkus,
    });
    setImportResult(res);
    toast?.showSuccessToast("Loaded authentic WooCommerce surgical dataset sample.");
  };

  const stats = importResult?.stats;

  return (
    <div className="space-y-6 pb-16">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-petrol-700 bg-petrol-50 px-2 py-0.5 rounded border border-petrol-200">
              CATALOG MIGRATION GATEWAY · P7-01
            </span>
          </div>
          <h1 className="text-xl md:text-2xl font-black text-ink-950 font-serif tracking-tight">
            WooCommerce & Catalog Data Importer
          </h1>
          <p className="text-xs text-steel-600 mt-1 max-w-2xl">
            Ingest legacy CSV/JSON exports, clean HTML titles, normalize surgical dimensions to DIN specifications, map categories into the 28 official specialties, and commit idempotently.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-steel-100 hover:bg-steel-200 text-ink-950 text-xs font-semibold rounded border border-steel-300 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-petrol-700" />
            <span>Load Sample CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Rows</span>
            <Database className="w-4 h-4 text-petrol-700" />
          </div>
          <div className="font-mono text-2xl font-black text-ink-950">
            {stats?.totalRowsProcessed || 0}
          </div>
          <p className="text-[10px] text-steel-500 mt-1">Processed from upload</p>
        </div>

        <div className="p-4 bg-white border border-emerald-200 rounded-lg shadow-sm bg-emerald-50/20">
          <div className="flex items-center justify-between text-emerald-800 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Valid Instruments</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-mono text-2xl font-black text-emerald-950">
            {stats?.validRecordsCount || 0}
          </div>
          <p className="text-[10px] text-emerald-700 mt-1">
            {stats ? `${stats.skusCreated.length} New · ${stats.skusUpdated.length} Updates` : "Ready to commit"}
          </p>
        </div>

        <div className="p-4 bg-white border border-amber-200 rounded-lg shadow-sm bg-amber-50/20">
          <div className="flex items-center justify-between text-amber-800 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Warnings</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="font-mono text-2xl font-black text-amber-950">
            {stats?.warningCount || 0}
          </div>
          <p className="text-[10px] text-amber-700 mt-1">Non-blocking notices</p>
        </div>

        <div className="p-4 bg-white border border-rose-200 rounded-lg shadow-sm bg-rose-50/20">
          <div className="flex items-center justify-between text-rose-800 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">Blocking Errors</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="font-mono text-2xl font-black text-rose-950">
            {stats?.errorCount || 0}
          </div>
          <p className="text-[10px] text-rose-700 mt-1">Must fix before commit</p>
        </div>
      </div>

      {/* Upload & Ingest Controls */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-steel-200 pb-3">
          <div className="flex items-center gap-2">
            <UploadCloud className="w-4 h-4 text-petrol-700" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
              CSV or JSON Source Payload
            </h2>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <label
              htmlFor={fileInputId}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 bg-petrol-50 hover:bg-petrol-100 text-petrol-900 border border-petrol-300 rounded text-xs font-semibold transition-colors"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Choose CSV File</span>
              <input
                id={fileInputId}
                type="file"
                accept=".csv,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setRawText("");
                setImportResult(null);
                setHasCommitted(false);
              }}
              className="px-2.5 py-1.5 text-xs text-steel-600 hover:text-ink-950 hover:bg-steel-100 rounded transition-colors"
              title="Clear editor"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="csv-payload-textarea" className="sr-only">
            CSV payload text
          </label>
          <textarea
            id="csv-payload-textarea"
            aria-label="CSV payload text"
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste raw WooCommerce export CSV or JSON payload here..."
            className="w-full font-mono text-[11px] leading-relaxed p-3 bg-steel-50 border border-steel-300 rounded focus:ring-2 focus:ring-petrol-700 focus:outline-none text-ink-950"
          />
        </div>

        {/* Action Triggers */}
        <div className="flex items-center justify-between pt-2">
          <div className="text-[11px] text-steel-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Idempotency guaranteed: existing records matching SKU are updated, not duplicated.</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRunDryRun}
              disabled={isProcessing || !rawText.trim()}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-steel-200 hover:bg-steel-300 disabled:opacity-50 text-ink-950 text-xs font-bold rounded transition-colors shadow-sm"
            >
              <Play className="w-3.5 h-3.5 text-petrol-800" />
              <span>Run Dry-Run Audit</span>
            </button>

            <button
              type="button"
              onClick={handleCommitImport}
              disabled={
                isProcessing ||
                !importResult ||
                importResult.stats.errorCount > 0 ||
                importResult.stats.validRecordsCount === 0 ||
                hasCommitted
              }
              className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded transition-colors shadow-sm ${
                hasCommitted
                  ? "bg-emerald-700 text-white"
                  : "bg-petrol-800 hover:bg-petrol-700 text-white disabled:opacity-50"
              }`}
            >
              {hasCommitted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                  <span>Committed to Catalog</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5 text-gold-400" />
                  <span>Commit & Save to Catalog</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results & Inspection Tabs */}
      {importResult && (
        <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
          {/* Tab Selector */}
          <div className="flex items-center gap-2 border-b border-steel-200 bg-steel-50/60 px-4 pt-2">
            <button
              type="button"
              onClick={() => setActiveTab("records")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "records"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Normalized Instruments ({importResult.validRecords.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("issues")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "issues"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
              <span>Issues & Notices ({importResult.issues.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("categories")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "categories"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-petrol-700" />
              <span>Category Breakdown ({importResult.stats.categoriesDetected.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("images")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "images"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-gold-500" />
              <span>4:5 Image Plates (P7-02)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("qa")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "qa"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-petrol-700" />
              <span>Dry-Run QA & Spot Check (P7-03)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("production")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "production"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Database className="w-3.5 h-3.5 text-petrol-700" />
              <span>Production Ingestion & Snapshot (P7-04)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("content")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "content"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-petrol-700" />
              <span>Content Migration & Entities (P7-05)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("redirects")}
              className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 ${
                activeTab === "redirects"
                  ? "border-petrol-800 text-petrol-900 bg-white"
                  : "border-transparent text-steel-600 hover:text-ink-950"
              }`}
            >
              <Globe2 className="w-3.5 h-3.5 text-petrol-700" />
              <span>301 Redirects & Edge (P7-06)</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-4">
            {activeTab === "records" && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50/80">
                      <th className="py-2.5 px-3">SKU</th>
                      <th className="py-2.5 px-3">Instrument Title</th>
                      <th className="py-2.5 px-3">Official Category</th>
                      <th className="py-2.5 px-3">Length</th>
                      <th className="py-2.5 px-3">Grade</th>
                      <th className="py-2.5 px-3">Material</th>
                      <th className="py-2.5 px-3">Pricing Mode</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-steel-100 font-mono text-[11px]">
                    {importResult.validRecords.map((item: NormalizedProductRecord) => (
                      <tr key={item.sku} className="hover:bg-steel-50/70 transition-colors">
                        <td className="py-2.5 px-3 font-bold text-petrol-900">
                          {item.sku}
                        </td>
                        <td className="py-2.5 px-3 font-sans text-ink-950 font-medium">
                          {item.name}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          <span className="px-2 py-0.5 bg-steel-100 text-steel-800 rounded font-semibold text-[10px]">
                            {item.categoryName}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-steel-700">
                          {item.lengthMm ? `${item.lengthMm} mm (${item.lengthInch}")` : "—"}
                        </td>
                        <td className="py-2.5 px-3 font-sans text-steel-800">
                          {item.grade}
                        </td>
                        <td className="py-2.5 px-3 font-sans text-steel-700 truncate max-w-[150px]">
                          {item.material}
                        </td>
                        <td className="py-2.5 px-3 font-sans">
                          {item.priceMode === "public" ? (
                            <span className="text-emerald-700 font-bold">
                              PKR {item.pricePkr?.toLocaleString()}
                            </span>
                          ) : (
                            <span className="text-steel-500 font-semibold italic">
                              Quote Only
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "issues" && (
              <div className="space-y-3">
                {importResult.issues.length === 0 ? (
                  <div className="p-8 text-center text-xs text-emerald-800 bg-emerald-50 rounded border border-emerald-200">
                    <CheckCircle2 className="w-6 h-6 mx-auto mb-2 text-emerald-600" />
                    <p className="font-bold">Zero validation warnings or errors detected!</p>
                    <p className="text-[11px] text-emerald-700">All data rows meet clinical and schema standards.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50/80">
                          <th className="py-2.5 px-3">Row #</th>
                          <th className="py-2.5 px-3">SKU</th>
                          <th className="py-2.5 px-3">Field</th>
                          <th className="py-2.5 px-3">Severity</th>
                          <th className="py-2.5 px-3">Message</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-steel-100 text-xs">
                        {importResult.issues.map((iss, i) => (
                          <tr key={i} className="hover:bg-steel-50/70">
                            <td className="py-2.5 px-3 font-mono font-bold text-steel-500">
                              #{iss.rowNumber}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-petrol-900 font-bold">
                              {iss.sku || "—"}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-steel-700">
                              {iss.field}
                            </td>
                            <td className="py-2.5 px-3">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                  iss.severity === "error"
                                    ? "bg-rose-100 text-rose-900 border border-rose-300"
                                    : "bg-amber-100 text-amber-900 border border-amber-300"
                                }`}
                              >
                                {iss.severity}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-steel-800">
                              {iss.message}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === "categories" && (
              <div className="space-y-4">
                <p className="text-xs text-steel-600">
                  Detected surgical specialties mapped to the 28 authentic Wrangler categories:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {importResult.stats.categoriesDetected.map((catSlug) => {
                    const count = importResult.validRecords.filter(
                      (r) => r.categorySlug === catSlug
                    ).length;
                    return (
                      <div
                        key={catSlug}
                        className="p-3 bg-steel-50 border border-steel-200 rounded flex items-center justify-between"
                      >
                        <span className="font-mono text-xs font-bold text-petrol-900">
                          {catSlug}
                        </span>
                        <span className="text-xs px-2 py-0.5 bg-petrol-100 text-petrol-800 font-bold rounded-full">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "images" && (
              <AdminImagePipelinePanel records={importResult.validRecords} />
            )}

            {activeTab === "qa" && (
              <AdminDryRunQaPanel
                records={importResult.validRecords}
                onRecordsUpdated={(updated) => {
                  setImportResult((prev) =>
                    prev
                      ? {
                          ...prev,
                          validRecords: updated,
                        }
                      : prev
                  );
                }}
              />
            )}

            {activeTab === "production" && (
              <AdminProductionImportPanel records={importResult.validRecords} />
            )}

            {activeTab === "content" && <AdminContentMigrationPanel />}

            {activeTab === "redirects" && <AdminRedirectMapPanel />}
          </div>
        </div>
      )}
    </div>
  );
}
