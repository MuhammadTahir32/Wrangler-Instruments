/**
 * Administrative Dry-Run QA & Spot-Check Panel
 * Wrangler Surgical Instruments · P7-03
 * Matches 01-PRD.md §11.3, PHOTOGRAPHY-AND-SHOOT-LIST.md §4, and 02-BRAND-THEME.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wrench,
  Download,
  RotateCcw,
  Activity,
} from "lucide-react";
import { NormalizedProductRecord } from "./importer-types";
import { runDryRunQaAudit, exportQaReportToCsv } from "./qa-engine";
import { runAutomatedFixLoop } from "./qa-fix-loop";
import { QaReport } from "./qa-types";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface AdminDryRunQaPanelProps {
  records?: NormalizedProductRecord[];
  onRecordsUpdated?: (updated: NormalizedProductRecord[]) => void;
}

export function AdminDryRunQaPanel({
  records = [],
  onRecordsUpdated,
}: AdminDryRunQaPanelProps): React.JSX.Element {
  const toast = useOptionalAdminToast();

  const [activeRecords, setActiveRecords] = useState<NormalizedProductRecord[]>(records);
  const [report, setReport] = useState<QaReport>(() => runDryRunQaAudit(records));
  const [qaTab, setQaTab] = useState<"anomalies" | "spotcheck">("anomalies");
  const [appliedFixNotes, setAppliedFixNotes] = useState<string[]>([]);

  const handleReRunAudit = () => {
    const fresh = runDryRunQaAudit(activeRecords);
    setReport(fresh);
    toast?.showSuccessToast(`QA audit re-run: Integrity Score ${fresh.integrityScore}%.`);
  };

  const handleExecuteFixLoop = () => {
    const { fixedRecords, appliedFixesCount, summaryNotes } = runAutomatedFixLoop(activeRecords);
    setActiveRecords(fixedRecords);
    setAppliedFixNotes(summaryNotes);

    const fresh = runDryRunQaAudit(fixedRecords);
    setReport(fresh);

    if (onRecordsUpdated) {
      onRecordsUpdated(fixedRecords);
    }

    toast?.showSuccessToast(
      `Applied ${appliedFixesCount} automated fixes! Integrity score improved to ${fresh.integrityScore}%.`
    );
  };

  const handleDownloadCsv = () => {
    try {
      const csvContent = exportQaReportToCsv(report);
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `qa-audit-report-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast?.showSuccessToast("Downloaded RFC-4180 QA audit diagnostic report.");
    } catch {
      toast?.showErrorToast("Failed to generate CSV export.");
    }
  };

  return (
    <div className="space-y-6">
      {/* 4 Metric Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Integrity Score */}
        <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Data Integrity</span>
            <Activity className="w-3.5 h-3.5 text-petrol-700" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-2xl font-bold font-mono ${
              report.integrityScore >= 90
                ? "text-emerald-700"
                : report.integrityScore >= 70
                ? "text-amber-700"
                : "text-rose-700"
            }`}>
              {report.integrityScore}%
            </span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-steel-100 text-steel-700">
              {report.isProductionReady ? "PRODUCTION READY" : "REPAIRS NEEDED"}
            </span>
          </div>
          <p className="text-[11px] text-steel-500 mt-1">Based on {report.totalAudited} instruments</p>
        </div>

        {/* Critical Collisions */}
        <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Critical Blockers</span>
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-rose-700">
            {report.criticalCount}
          </div>
          <p className="text-[11px] text-steel-500 mt-1">SKU collisions & missing slugs</p>
        </div>

        {/* Warnings & Missing Media */}
        <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">Warnings / Media</span>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-700">
            {report.warningCount}
          </div>
          <p className="text-[11px] text-steel-500 mt-1">Missing images or dimensions</p>
        </div>

        {/* 30-SKU Spot Check Gate */}
        <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[10px] font-mono uppercase tracking-wider font-bold">30-Hero Spot Check</span>
            <ShieldCheck className="w-3.5 h-3.5 text-petrol-700" />
          </div>
          <div className="text-2xl font-bold font-mono text-ink-950">
            {report.spotCheckPassedCount} / {report.spotCheckTotalCount}
          </div>
          <p className="text-[11px] text-steel-500 mt-1">Priority instruments verified</p>
        </div>
      </div>

      {/* Main Studio Console */}
      <div className="bg-white border border-steel-200 rounded-lg shadow-sm p-5 space-y-5">
        {/* Toolbar Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
          <div>
            <h3 className="text-sm font-bold text-ink-950 font-serif flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-petrol-800" />
              <span>Dry-Run Diagnostic & Automated Repair Studio</span>
            </h3>
            <p className="text-xs text-steel-600 mt-0.5">
              Simulates production database constraints in memory, detects SKU collisions, and heals anomalies.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReRunAudit}
              className="text-xs font-mono border border-steel-300 rounded px-3 py-1.5 bg-white text-ink-950 hover:bg-steel-50 flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Re-Run Audit</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCsv}
              className="text-xs font-mono border border-steel-300 rounded px-3 py-1.5 bg-white text-ink-950 hover:bg-steel-50 flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-steel-600" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleExecuteFixLoop}
              className="text-xs font-bold bg-petrol-800 hover:bg-petrol-900 text-white rounded px-3.5 py-1.5 flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5 text-gold-400" />
              <span>Execute Automated Fix Loop</span>
            </button>
          </div>
        </div>

        {/* Fix Loop Execution Alert (if applied) */}
        {appliedFixNotes.length > 0 && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-950 space-y-1">
            <div className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Automated Fix Loop Applied ({appliedFixNotes.length} repairs):</span>
            </div>
            <ul className="list-disc list-inside text-[11px] text-emerald-800 font-mono space-y-0.5 pl-1 max-h-24 overflow-y-auto">
              {appliedFixNotes.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Tab Selector */}
        <div className="flex items-center gap-2 border-b border-steel-200">
          <button
            type="button"
            onClick={() => setQaTab("anomalies")}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              qaTab === "anomalies"
                ? "border-petrol-800 text-petrol-900"
                : "border-transparent text-steel-600 hover:text-ink-950"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            <span>Integrity Anomalies ({report.anomalies.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setQaTab("spotcheck")}
            className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors flex items-center gap-1.5 cursor-pointer ${
              qaTab === "spotcheck"
                ? "border-petrol-800 text-petrol-900"
                : "border-transparent text-steel-600 hover:text-ink-950"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-petrol-700" />
            <span>30-Hero Spot Check Gate ({report.spotCheckPassedCount}/30)</span>
          </button>
        </div>

        {/* Tab Content: Anomalies */}
        {qaTab === "anomalies" && (
          <div className="space-y-3">
            {report.anomalies.length === 0 ? (
              <div className="text-center py-8 bg-[#F5F7F7] border border-dashed border-steel-300 rounded-lg">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-xs font-bold text-ink-950 font-serif">
                  Zero Integrity Anomalies Found
                </div>
                <p className="text-[11px] text-steel-600 mt-1">
                  All instruments possess valid SKUs, clean slugs, calibrated plates, and verified categories.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-steel-200 rounded-lg">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50">
                      <th className="py-2 px-3">Severity</th>
                      <th className="py-2 px-3">SKU</th>
                      <th className="py-2 px-3">Instrument Title</th>
                      <th className="py-2 px-3">Issue Type</th>
                      <th className="py-2 px-3">Diagnostic Note</th>
                      <th className="py-2 px-3">Auto-Fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-steel-100 font-mono text-[11px]">
                    {report.anomalies.map((a) => (
                      <tr key={a.id} className="hover:bg-steel-50/50">
                        <td className="py-2 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase ${
                            a.severity === "critical"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                            {a.severity}
                          </span>
                        </td>
                        <td className="py-2 px-3 font-bold text-petrol-900">{a.sku}</td>
                        <td className="py-2 px-3 font-sans max-w-xs truncate">{a.productName}</td>
                        <td className="py-2 px-3 text-steel-600">{a.type}</td>
                        <td className="py-2 px-3 font-sans text-steel-700 max-w-sm truncate">{a.message}</td>
                        <td className="py-2 px-3">
                          {a.autoFixable ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              Auto-Healable
                            </span>
                          ) : (
                            <span className="text-[10px] text-steel-400">Manual</span>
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

        {/* Tab Content: 30-Hero Spot Check */}
        {qaTab === "spotcheck" && (
          <div className="space-y-3">
            <p className="text-xs text-steel-600">
              Systematic verification of the 30 priority hero instruments against the master specification in{" "}
              <span className="font-mono font-bold text-petrol-900">PHOTOGRAPHY-AND-SHOOT-LIST.md §4</span>:
            </p>

            <div className="overflow-x-auto border border-steel-200 rounded-lg">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-steel-200 text-[10px] font-bold uppercase tracking-wider text-steel-600 bg-steel-50">
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 px-3">SKU</th>
                    <th className="py-2 px-3">Hero Instrument</th>
                    <th className="py-2 px-3">Specialty</th>
                    <th className="py-2 px-3">DIN Length</th>
                    <th className="py-2 px-3">Checks (SKU / Title / Cat / Dim / Plate / Cert)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-100 font-mono text-[11px]">
                  {report.spotCheckResults.map((item) => (
                    <tr key={item.sku} className="hover:bg-steel-50/50">
                      <td className="py-2 px-3">
                        {item.status === "passed" ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1 w-fit">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>PASS</span>
                          </span>
                        ) : item.status === "warning" ? (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 flex items-center gap-1 w-fit">
                            <AlertTriangle className="w-3 h-3" />
                            <span>WARN</span>
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 flex items-center gap-1 w-fit">
                            <XCircle className="w-3 h-3" />
                            <span>FAIL</span>
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-bold text-petrol-900">{item.sku}</td>
                      <td className="py-2 px-3 font-sans font-medium text-ink-950">{item.name}</td>
                      <td className="py-2 px-3 text-steel-600">{item.specialty}</td>
                      <td className="py-2 px-3">{item.expectedLengthMm} mm</td>
                      <td className="py-2 px-3">
                        <div className="flex items-center gap-1">
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasValidSku ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>SKU</span>
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasTitle ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>TITLE</span>
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasCategory ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>CAT</span>
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasDimension ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>DIM</span>
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasImage ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>IMG</span>
                          <span className={`px-1 rounded text-[9px] ${item.checks.hasCertification ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>CERT</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
