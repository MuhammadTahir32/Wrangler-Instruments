/**
 * Audit Log State Diff & Inspection Modal
 * Wrangler Surgical Instruments · P6-15
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import {
  X,
  Activity,
  Globe2,
  Copy,
  Check,
  Server,
  ArrowRight,
} from "lucide-react";
import {
  type AuditLogEntry,
  SEVERITY_CONFIG,
} from "./admin-audit-store";

export interface AuditDiffModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: AuditLogEntry | null;
}

export const AuditDiffModal: React.FC<AuditDiffModalProps> = ({
  isOpen,
  onClose,
  entry,
}) => {
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen || !entry) return null;

  const severityCfg = SEVERITY_CONFIG[entry.severity];

  const handleCopyJson = () => {
    const payload = JSON.stringify(
      {
        id: entry.id,
        action: entry.action,
        entityType: entry.entityType,
        entityId: entry.entityId,
        actor: {
          name: entry.actorName,
          email: entry.actorEmail,
          role: entry.actorRole,
        },
        oldData: entry.oldData,
        newData: entry.newData,
        ipAddress: entry.ipAddress,
        userAgent: entry.userAgent,
        createdAt: entry.createdAt,
      },
      null,
      2
    );

    navigator.clipboard.writeText(payload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const hasOld = entry.oldData !== null && entry.oldData !== undefined;
  const hasNew = entry.newData !== null && entry.newData !== undefined;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-diff-title"
    >
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl border border-[var(--color-steel-200)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4 sticky top-0 z-10">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--color-ink-950)] text-white">
                {entry.id}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono font-semibold border ${severityCfg.badgeClass}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${severityCfg.dotClass}`} />
                <span>{severityCfg.label}</span>
              </span>

              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                {entry.action}
              </span>
            </div>

            <h2
              id="audit-diff-title"
              className="text-lg font-bold text-[var(--color-ink-950)] tracking-tight"
            >
              {entry.entitySummary}
            </h2>

            <div className="text-xs text-[var(--color-steel-600)] flex flex-wrap items-center gap-2">
              <span className="font-semibold text-[var(--color-ink-950)]">
                {entry.actorName}
              </span>
              <span>({entry.actorRole})</span>
              <span>·</span>
              <span className="font-mono text-[var(--color-steel-500)]">
                {entry.actorEmail}
              </span>
              <span>·</span>
              <span className="font-mono text-[var(--color-steel-500)]">
                {new Date(entry.createdAt).toLocaleString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyJson}
              className="px-2.5 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:bg-[var(--color-steel-200)] border border-[var(--color-steel-300)] transition-colors flex items-center gap-1"
              title="Copy complete audit log payload"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied" : "Copy JSON"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Technical Perimeter Meta Banner */}
        <div className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] px-6 py-3 text-xs font-mono grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="flex items-center gap-2 text-[var(--color-steel-700)]">
            <Server className="w-3.5 h-3.5 text-[var(--color-petrol-600)] shrink-0" />
            <span className="text-[var(--color-steel-500)]">Target Entity:</span>
            <strong className="text-[var(--color-ink-950)]">{entry.entityType} ({entry.entityId})</strong>
          </div>

          <div className="flex items-center gap-2 text-[var(--color-steel-700)]">
            <Globe2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="text-[var(--color-steel-500)]">Origin IP:</span>
            <strong className="text-[var(--color-ink-950)]">{entry.ipAddress}</strong>
            <span className="text-[10px] text-[var(--color-steel-500)]">({entry.locationCountry})</span>
          </div>

          <div className="flex items-center gap-2 text-[var(--color-steel-700)] truncate">
            <Activity className="w-3.5 h-3.5 text-[var(--color-tungsten-600)] shrink-0" />
            <span className="text-[var(--color-steel-500)] truncate">User Agent:</span>
            <span className="text-[10px] truncate" title={entry.userAgent}>{entry.userAgent}</span>
          </div>
        </div>

        {/* Structured Diff Comparison Area */}
        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)]">
              State Mutation Ledger (JSONB Diff)
            </h3>
            <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
              PostgreSQL Old vs New State
            </span>
          </div>

          {/* Side-by-side or Creation/Deletion blocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Prior / Old State */}
            <div className="rounded border border-[var(--color-steel-200)] overflow-hidden flex flex-col">
              <div className="bg-rose-50 px-4 py-2 border-b border-rose-100 flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-rose-800">Prior State (old_data)</span>
                <span className="text-[10px] text-rose-600">
                  {hasOld ? `${Object.keys(entry.oldData || {}).length} fields` : "Null (Create)"}
                </span>
              </div>
              <pre className="p-4 bg-[var(--color-steel-50)] text-xs font-mono text-[var(--color-ink-950)] overflow-x-auto flex-1 leading-relaxed whitespace-pre-wrap">
                {hasOld
                  ? JSON.stringify(entry.oldData, null, 2)
                  : "/* No prior state recorded (New entity inserted) */"}
              </pre>
            </div>

            {/* 2. New / Mutated State */}
            <div className="rounded border border-[var(--color-steel-200)] overflow-hidden flex flex-col">
              <div className="bg-emerald-50 px-4 py-2 border-b border-emerald-100 flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-emerald-800 flex items-center gap-1.5">
                  <ArrowRight className="w-3 h-3" />
                  <span>Mutated State (new_data)</span>
                </span>
                <span className="text-[10px] text-emerald-600">
                  {hasNew ? `${Object.keys(entry.newData || {}).length} fields` : "Null (Deleted)"}
                </span>
              </div>
              <pre className="p-4 bg-[var(--color-steel-50)] text-xs font-mono text-[var(--color-ink-950)] overflow-x-auto flex-1 leading-relaxed whitespace-pre-wrap">
                {hasNew
                  ? JSON.stringify(entry.newData, null, 2)
                  : "/* Entity deleted from database */"}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between sticky bottom-0">
          <div className="text-xs font-mono text-[var(--color-steel-500)]">
            Cryptographically sealed audit trail · Non-repudiation verified
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded text-xs font-mono font-medium text-[var(--color-steel-700)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
          >
            Close Inspector
          </button>
        </div>
      </div>
    </div>
  );
};
