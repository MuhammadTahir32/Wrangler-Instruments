/**
 * Back-Office & Security Audit Trail Console
 * Wrangler Surgical Instruments · P6-15
 * Matches 01-PRD.md §11.3, §12.2 and Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  Search,
  RotateCcw,
  Download,
  Eye,
  Activity,
} from "lucide-react";
import {
  useAdminAuditLogStore,
  type AuditLogEntry,
  type AuditSeverity,
  type AuditActionCategory,
  SEVERITY_CONFIG,
} from "./admin-audit-store";
import { AuditDiffModal } from "./AuditDiffModal";
import { useAdminToast } from "../feedback/AdminToastContext";
import { downloadCsv, type CsvColumn } from "../table/csv-export";

export const AdminAuditPage: React.FC = () => {
  const { entries, metrics, resetToInitialAuditLog } = useAdminAuditLogStore();
  const { showToast } = useAdminToast();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [entityFilter, setEntityFilter] = useState<string>("ALL");
  const [severityFilter, setSeverityFilter] = useState<"ALL" | AuditSeverity>("ALL");
  const [actorFilter, setActorFilter] = useState<string>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | AuditActionCategory>("ALL");

  // Modal State
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);
  const [isDiffModalOpen, setIsDiffModalOpen] = useState<boolean>(false);

  // Distinct entities and actors for filters
  const distinctEntities = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => set.add(e.entityType));
    return Array.from(set).sort();
  }, [entries]);

  const distinctActors = useMemo(() => {
    const map = new Map<string, string>();
    entries.forEach((e) => map.set(e.actorEmail, e.actorName));
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [entries]);

  // Filtered audit entries
  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      // Entity filter
      if (entityFilter !== "ALL" && entry.entityType !== entityFilter) {
        return false;
      }
      // Severity filter
      if (severityFilter !== "ALL" && entry.severity !== severityFilter) {
        return false;
      }
      // Actor filter
      if (actorFilter !== "ALL" && entry.actorEmail !== actorFilter) {
        return false;
      }
      // Category filter
      if (categoryFilter !== "ALL" && entry.actionCategory !== categoryFilter) {
        return false;
      }
      // Free-text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesAction = entry.action.toLowerCase().includes(q);
        const matchesSummary = entry.entitySummary.toLowerCase().includes(q);
        const matchesActor =
          entry.actorName.toLowerCase().includes(q) ||
          entry.actorEmail.toLowerCase().includes(q);
        const matchesEntityId = entry.entityId.toLowerCase().includes(q);
        const matchesIp = entry.ipAddress.toLowerCase().includes(q);

        if (
          !matchesAction &&
          !matchesSummary &&
          !matchesActor &&
          !matchesEntityId &&
          !matchesIp
        ) {
          return false;
        }
      }
      return true;
    });
  }, [entries, entityFilter, severityFilter, actorFilter, categoryFilter, searchQuery]);

  const handleExportCsv = () => {
    const columns: CsvColumn<AuditLogEntry>[] = [
      { header: "Audit ID", accessor: "id" },
      { header: "Timestamp", accessor: "createdAt" },
      { header: "Actor Name", accessor: "actorName" },
      { header: "Actor Email", accessor: "actorEmail" },
      { header: "Actor Role", accessor: "actorRole" },
      { header: "Action", accessor: "action" },
      { header: "Category", accessor: "actionCategory" },
      { header: "Severity", accessor: "severity" },
      { header: "Entity Type", accessor: "entityType" },
      { header: "Entity ID", accessor: "entityId" },
      { header: "Summary", accessor: "entitySummary" },
      { header: "IP Address", accessor: "ipAddress" },
      { header: "Country", accessor: "locationCountry" },
    ];

    downloadCsv(filteredEntries, columns, "wrangler-audit-trail-ledger");

    showToast({
      title: "Audit Trail Export Generated",
      description: `Exported ${filteredEntries.length} immutable audit records in RFC-4180 format.`,
      type: "info",
    });
  };

  const handleInspectEntry = (entry: AuditLogEntry) => {
    setSelectedEntry(entry);
    setIsDiffModalOpen(true);
  };

  return (
    <div
      data-testid="admin-audit-page"
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      {/* 1. Header Banner */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <ShieldAlert className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>SECURITY & COMPLIANCE AUDIT TRAIL</span>
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              Migration 05 Compliant
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Security & Governance Audit Log
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-steel-600)]">
            Immutable non-repudiation ledger tracking state mutations, permissions, pricing shifts, and system logins.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              resetToInitialAuditLog();
              showToast({
                title: "Audit Log Reset",
                description: "Initial security ledger entries restored.",
                type: "info",
              });
            }}
            className="px-3 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
            title="Reset audit trail sample events"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded text-xs font-mono font-semibold bg-white text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] border border-[var(--color-petrol-300)] shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Audit 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Events */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            AUDIT LEDGER EVENTS
          </div>
          <div className="text-2xl font-bold text-[var(--color-ink-950)] font-sans mt-2 tabular-nums">
            {metrics.totalCount} Logged
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Integrity Seal</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              Immutable
            </span>
          </div>
        </div>

        {/* Card 2: High Privilege & Critical Events */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            HIGH-PRIVILEGE EVENTS
          </div>
          <div className="text-2xl font-bold text-amber-700 font-sans mt-2 tabular-nums">
            {metrics.criticalCount} Critical & High
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Roles, MFA & Pricing</span>
            <span className="font-semibold text-amber-800">
              Audit Monitored
            </span>
          </div>
        </div>

        {/* Card 3: Active Operators */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            ACTIVE OPERATORS
          </div>
          <div className="text-2xl font-bold text-[var(--color-petrol-800)] font-sans mt-2 tabular-nums">
            {metrics.distinctActors} Distinct Actors
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Governance Coverage</span>
            <span className="font-bold text-[var(--color-petrol-800)]">Staff & Cron</span>
          </div>
        </div>

        {/* Card 4: Recent 24h Activity */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            RECENT VELOCITY
          </div>
          <div className="text-2xl font-bold text-[var(--color-tungsten-800)] font-sans mt-2 tabular-nums">
            {metrics.recent24hCount} Last 24 Hours
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Platform Frequency</span>
            <span className="px-1.5 py-0.2 rounded bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-800)] font-bold border border-[var(--color-tungsten-200)]">
              Operational
            </span>
          </div>
        </div>
      </div>

      {/* 3. Filter Toolbar & Audit Ledger Table */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg shadow-xs overflow-hidden">
        {/* Filters Header */}
        <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search action, actor, entity ID, or IP..."
                className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            {/* Entity Filter */}
            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Entities</option>
              {distinctEntities.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </select>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as "ALL" | AuditSeverity)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Severities</option>
              {Object.entries(SEVERITY_CONFIG).map(([sev, cfg]) => (
                <option key={sev} value={sev}>
                  {cfg.label}
                </option>
              ))}
            </select>

            {/* Actor Filter */}
            <select
              value={actorFilter}
              onChange={(e) => setActorFilter(e.target.value)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Operators</option>
              {distinctActors.map(([email, name]) => (
                <option key={email} value={email}>
                  {name}
                </option>
              ))}
            </select>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as "ALL" | AuditActionCategory)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Domains</option>
              <option value="catalog">Catalog</option>
              <option value="orders">Orders (COD)</option>
              <option value="quotes">Quotes (B2B)</option>
              <option value="inventory">Inventory</option>
              <option value="governance">Governance</option>
              <option value="security">Security</option>
              <option value="certificates">Certificates</option>
            </select>
          </div>

          <div className="text-xs font-mono text-[var(--color-steel-500)]">
            Showing <strong className="text-[var(--color-ink-950)]">{filteredEntries.length}</strong> Entries
          </div>
        </div>

        {/* 40px Compact Density Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                <th className="px-4 py-2 font-semibold">Timestamp</th>
                <th className="px-4 py-2 font-semibold">Actor / Operator</th>
                <th className="px-4 py-2 font-semibold">Action & Severity</th>
                <th className="px-4 py-2 font-semibold">Entity Target</th>
                <th className="px-4 py-2 font-semibold">Audit Event Description</th>
                <th className="px-4 py-2 font-semibold">Origin IP</th>
                <th className="px-4 py-2 font-semibold text-right">State Diff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-[var(--color-steel-500)]">
                    <Activity className="w-8 h-8 mx-auto text-[var(--color-steel-400)] mb-2" />
                    <div className="font-semibold text-[var(--color-ink-950)]">
                      No audit events matching active filters
                    </div>
                    <div className="text-xs mt-0.5">
                      Reset search criteria or domain dropdowns to view complete ledger.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEntries.map((item, idx) => {
                  const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";
                  const sevCfg = SEVERITY_CONFIG[item.severity];

                  return (
                    <tr
                      key={item.id}
                      data-testid={`audit-row-${item.id}`}
                      className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                    >
                      {/* Timestamp */}
                      <td className="px-4 py-2 font-mono text-[11px] text-[var(--color-steel-600)] whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                        })}{" "}
                        <span className="text-[var(--color-ink-950)] font-semibold">
                          {new Date(item.createdAt).toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </td>

                      {/* Actor */}
                      <td className="px-4 py-2 min-w-[170px]">
                        <div className="font-semibold text-[var(--color-ink-950)] truncate">
                          {item.actorName}
                        </div>
                        <div className="text-[10px] font-mono text-[var(--color-steel-500)] truncate">
                          {item.actorRole}
                        </div>
                      </td>

                      {/* Action & Severity */}
                      <td className="px-4 py-2 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-[var(--color-petrol-800)]">
                            {item.action}
                          </span>
                          <span
                            className={`inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-mono font-semibold border ${sevCfg.badgeClass}`}
                          >
                            {sevCfg.label}
                          </span>
                        </div>
                      </td>

                      {/* Entity Target */}
                      <td className="px-4 py-2 whitespace-nowrap font-mono text-[11px]">
                        <span className="px-1.5 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-800)] font-semibold border border-[var(--color-steel-200)]">
                          {item.entityType}:{item.entityId}
                        </span>
                      </td>

                      {/* Description */}
                      <td className="px-4 py-2 text-xs text-[var(--color-steel-700)] max-w-sm truncate" title={item.entitySummary}>
                        {item.entitySummary}
                      </td>

                      {/* IP */}
                      <td className="px-4 py-2 whitespace-nowrap font-mono text-[10px] text-[var(--color-steel-600)]">
                        <div>{item.ipAddress}</div>
                        <div className="text-[9px] text-[var(--color-steel-400)]">{item.locationCountry}</div>
                      </td>

                      {/* Diff Button */}
                      <td className="px-4 py-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleInspectEntry(item)}
                          className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-700)] hover:text-white transition-colors flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect Diff</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-6 py-3 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between text-xs text-[var(--color-steel-600)] font-mono">
          <div>
            Showing <strong className="text-[var(--color-ink-950)]">{filteredEntries.length}</strong> of {entries.length} immutable ledger records
          </div>
          <div>ISO 13485:2016 & GDPR Compliant Security Trail</div>
        </div>
      </div>

      {/* Diff Inspector Modal */}
      <AuditDiffModal
        isOpen={isDiffModalOpen}
        onClose={() => {
          setIsDiffModalOpen(false);
          setSelectedEntry(null);
        }}
        entry={selectedEntry}
      />
    </div>
  );
};
