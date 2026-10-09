/**
 * Regulatory Certificates & QA Matrix Admin Console
 * Wrangler Surgical Instruments · P6-08
 * Matches HIFI-ADMIN-SPEC.md §4 & §8
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Search,
  Plus,
  Download,
  RotateCcw,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  X,
  ExternalLink,
  Layers,
} from "lucide-react";
import {
  AdminCertificate,
  REGION_CONFIG,
  calculateCertificateExpiry,
  useAdminCertificatesStore,
} from "./admin-certificates-store";
import { CertificateEditorModal } from "./CertificateEditorModal";
import { downloadCsv, CsvColumn } from "../table/csv-export";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export function AdminCertificatesPage(): React.JSX.Element {
  const { certificates, deleteCertificate, resetCertificates } =
    useAdminCertificatesStore();
  const toast = useOptionalAdminToast();

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<AdminCertificate | null>(null);
  const [certToDelete, setCertToDelete] = useState<AdminCertificate | null>(
    null
  );

  // Filtered Certificates
  const filteredCertificates = useMemo(() => {
    return certificates.filter((cert) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = cert.name.toLowerCase().includes(q);
        const matchesNumber = cert.certificateNumber.toLowerCase().includes(q);
        const matchesBody = cert.issuingBody.toLowerCase().includes(q);
        const matchesClasses = cert.deviceClasses.some((c) =>
          c.toLowerCase().includes(q)
        );
        if (
          !matchesName &&
          !matchesNumber &&
          !matchesBody &&
          !matchesClasses
        ) {
          return false;
        }
      }

      if (regionFilter !== "all" && cert.region !== regionFilter) {
        return false;
      }

      if (statusFilter !== "all") {
        const calc = calculateCertificateExpiry(cert.validUntil);
        if (calc.status !== statusFilter) {
          return false;
        }
      }

      return true;
    });
  }, [certificates, searchQuery, regionFilter, statusFilter]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const total = certificates.length;
    let active = 0;
    let alerts = 0;
    let totalCoveredSkus = 0;

    certificates.forEach((c) => {
      const calc = calculateCertificateExpiry(c.validUntil);
      if (calc.status === "active") active += 1;
      if (calc.status === "expiring_soon" || calc.status === "expired")
        alerts += 1;
      if (c.associatedSkuCount > totalCoveredSkus) {
        totalCoveredSkus = c.associatedSkuCount;
      }
    });

    return { total, active, alerts, totalCoveredSkus };
  }, [certificates]);

  // Handlers
  const handleOpenCreate = () => {
    setEditingCert(null);
    setIsEditorOpen(true);
  };

  const handleOpenEdit = (cert: AdminCertificate) => {
    setEditingCert(cert);
    setIsEditorOpen(true);
  };

  const handleConfirmDelete = () => {
    if (!certToDelete) return;
    deleteCertificate(certToDelete.id);
    toast?.showSuccessToast(`Removed certificate "${certToDelete.name}".`);
    setCertToDelete(null);
  };

  const handleExportCsv = () => {
    const columns: CsvColumn<AdminCertificate>[] = [
      { header: "Certificate Name", accessor: "name" },
      { header: "Certificate Number", accessor: "certificateNumber" },
      { header: "Issuing Body", accessor: "issuingBody" },
      { header: "Notified Body #", accessor: (row) => row.notifiedBodyNumber || "N/A" },
      { header: "Region", accessor: "region" },
      { header: "Valid From", accessor: "validFrom" },
      { header: "Valid Until", accessor: "validUntil" },
      {
        header: "Expiry Status",
        accessor: (row) =>
          calculateCertificateExpiry(row.validUntil).statusText,
      },
      { header: "Linked Catalog SKUs", accessor: "associatedSkuCount" },
    ];

    downloadCsv(
      filteredCertificates,
      columns,
      `wrangler-certificates-${new Date().toISOString().slice(0, 10)}.csv`
    );
    toast?.showSuccessToast(
      `Exported ${filteredCertificates.length} certificates to CSV`
    );
  };

  const handleReset = () => {
    resetCertificates();
    toast?.showSuccessToast("Reset certificates to official defaults.");
  };

  const clearFilters = () => {
    setSearchQuery("");
    setRegionFilter("all");
    setStatusFilter("all");
  };

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    regionFilter !== "all" ||
    statusFilter !== "all";

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif">
            Regulatory Certificates & QA Matrix
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            ISO 13485:2016, EU MDR 2017/745, US FDA 510(k), and UKCA regulatory certificates with automatic 90-day surveillance audit expiry alerts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-steel-300 bg-white text-steel-700 hover:bg-steel-50 transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5 text-steel-500" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded border border-steel-300 bg-white text-ink-950 hover:bg-steel-50 transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-steel-600" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded bg-petrol-700 hover:bg-petrol-600 text-white transition-colors shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Certificate</span>
          </button>
        </div>
      </div>

      {/* 4 Metric KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Total QA Certificates
            </span>
            <ShieldCheck className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-ink-950">
            {metrics.total}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Accredited standards registered
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              In Full Compliance
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-emerald-700">
            {metrics.active}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Valid beyond 90-day window
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Surveillance Alerts
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="font-mono text-2xl font-bold text-amber-700">
            {metrics.alerts}
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Audit within 90 days or overdue
          </p>
        </div>

        <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
          <div className="flex items-center justify-between text-steel-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              Covered Instrument SKUs
            </span>
            <Layers className="w-4 h-4 text-petrol-700" />
          </div>
          <p className="font-mono text-2xl font-bold text-petrol-800">
            {metrics.totalCoveredSkus} SKUs
          </p>
          <p className="text-[10px] text-steel-500 mt-0.5">
            Covered by ISO 13485 QMS
          </p>
        </div>
      </div>

      {/* Filter Toolbar: Search, Region, and Status Facets */}
      <div className="p-3.5 bg-white border border-steel-200 rounded-lg shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-steel-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by certificate standard, issuing body, number, or device class..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-steel-300 rounded focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          {/* Facets */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Region Filter */}
            <select
              aria-label="Filter by Region"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Regions</option>
              <option value="GLOBAL">Global Standards</option>
              <option value="EU">European Union (CE)</option>
              <option value="UK">United Kingdom (UKCA)</option>
              <option value="US">United States (FDA)</option>
              <option value="PK">Pakistan (SCCI)</option>
            </select>

            {/* Expiry Status Filter */}
            <select
              aria-label="Filter by Expiry Status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-white border border-steel-300 rounded px-2.5 py-1.5 text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active & In Compliance</option>
              <option value="expiring_soon">Surveillance Audit (&lt;90d)</option>
              <option value="expired">Expired</option>
            </select>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 px-2 py-1.5 rounded hover:bg-rose-50"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear Filters</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-steel-500 pt-1 border-t border-steel-100">
          <span>
            Showing <strong>{filteredCertificates.length}</strong> of{" "}
            <strong>{certificates.length}</strong> certificates
          </span>
        </div>
      </div>

      {/* 40px Compact Density Certificates Table */}
      <div className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-steel-50 border-b border-steel-200 text-steel-700 font-bold uppercase text-[10px] tracking-wider h-10">
              <tr>
                <th className="py-2.5 px-3">Certificate Title & Standard</th>
                <th className="py-2.5 px-3">Certificate / Reg #</th>
                <th className="py-2.5 px-3">Issuing / Notified Body</th>
                <th className="py-2.5 px-2 text-center">Region</th>
                <th className="py-2.5 px-3">Validity Window</th>
                <th className="py-2.5 px-3 text-center">Audit Status</th>
                <th className="py-2.5 px-2 text-center">Covered SKUs</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {filteredCertificates.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-steel-500">
                    <div className="max-w-xs mx-auto space-y-2">
                      <AlertTriangle className="w-8 h-8 text-steel-400 mx-auto" />
                      <p className="font-semibold text-ink-950">
                        No certificates matched your query
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-2 px-3 py-1 bg-petrol-700 hover:bg-petrol-600 text-white rounded text-xs font-semibold"
                        >
                          Clear Active Filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCertificates.map((cert) => {
                  const calc = calculateCertificateExpiry(cert.validUntil);
                  const regionConfig = REGION_CONFIG[cert.region];

                  return (
                    <tr
                      key={cert.id}
                      className="h-10 hover:bg-steel-50/60 transition-colors"
                    >
                      {/* Name & Device Classes */}
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-ink-950 max-w-xs">
                          {cert.name}
                        </div>
                        <div className="text-[10px] text-steel-500 flex flex-wrap gap-1 mt-0.5">
                          {cert.deviceClasses.slice(0, 2).map((dc) => (
                            <span
                              key={dc}
                              className="px-1.5 py-0.2 bg-steel-100 rounded text-steel-700"
                            >
                              {dc}
                            </span>
                          ))}
                          {cert.deviceClasses.length > 2 && (
                            <span className="text-steel-400">
                              +{cert.deviceClasses.length - 2} more
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Certificate Number */}
                      <td className="py-2.5 px-3 font-mono font-bold text-petrol-800 whitespace-nowrap">
                        {cert.certificateNumber}
                      </td>

                      {/* Issuing Body */}
                      <td className="py-2.5 px-3 text-steel-700 whitespace-nowrap">
                        <div>{cert.issuingBody}</div>
                        {cert.notifiedBodyNumber && (
                          <div className="text-[10px] text-steel-500 font-mono">
                            NB #{cert.notifiedBodyNumber}
                          </div>
                        )}
                      </td>

                      {/* Region Badge */}
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded border ${regionConfig.badgeClass}`}
                        >
                          {cert.region}
                        </span>
                      </td>

                      {/* Validity Range */}
                      <td className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-steel-600">
                        <span>{cert.validFrom}</span>
                        <span className="text-steel-400 mx-1">➔</span>
                        <span className="font-bold text-ink-950">
                          {cert.validUntil}
                        </span>
                      </td>

                      {/* Audit Expiry Status Badge */}
                      <td className="py-2.5 px-3 text-center whitespace-nowrap">
                        <span
                          className={`inline-block text-[10px] px-2 py-0.5 rounded-full border ${calc.badgeClass}`}
                        >
                          {calc.statusText}
                        </span>
                      </td>

                      {/* Covered SKUs */}
                      <td className="py-2.5 px-2 text-center whitespace-nowrap font-mono font-semibold text-ink-950">
                        {cert.associatedSkuCount}
                      </td>

                      {/* Actions */}
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {cert.documentUrl && (
                            <a
                              href={cert.documentUrl}
                              target="_blank"
                              rel="noreferrer"
                              title="Download / View PDF"
                              className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(cert)}
                            title="Edit Certificate"
                            className="p-1 text-steel-500 hover:text-petrol-800 rounded hover:bg-steel-100"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCertToDelete(cert)}
                            title="Delete Certificate"
                            className="p-1 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50"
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

      {/* Certificate Editor Modal (Create / Edit) */}
      <CertificateEditorModal
        certificate={editingCert}
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
      />

      {/* Delete Confirmation Safeguard Modal */}
      {certToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm"
        >
          <div className="bg-white border border-steel-300 rounded-lg p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-sm text-ink-950">
                Confirm Certificate Removal
              </h3>
            </div>
            <p className="text-xs text-steel-600 leading-relaxed">
              Are you sure you want to remove{" "}
              <strong className="text-ink-950">{certToDelete.name}</strong> (
              <span className="font-mono text-petrol-800">
                {certToDelete.certificateNumber}
              </span>
              )? This credential is cited across {certToDelete.associatedSkuCount}{" "}
              surgical instruments.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-steel-200">
              <button
                type="button"
                onClick={() => setCertToDelete(null)}
                className="px-3 py-1.5 border border-steel-300 rounded text-xs text-steel-700 hover:bg-steel-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-xs font-semibold shadow-sm"
              >
                Remove Credential
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
