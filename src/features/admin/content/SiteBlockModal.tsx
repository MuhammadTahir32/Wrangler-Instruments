/**
 * Dynamic Site Block Modal Editor
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, Sliders } from "lucide-react";
import type { SiteBlockRecord } from "./admin-content-store";

export interface SiteBlockModalProps {
  isOpen: boolean;
  onClose: () => void;
  block: SiteBlockRecord | null;
  onSave: (blockId: string, content: Record<string, string | number | boolean>) => void;
}

export const SiteBlockModal: React.FC<SiteBlockModalProps> = ({
  isOpen,
  onClose,
  block,
  onSave,
}) => {
  const [fields, setFields] = useState<Record<string, string>>({});

  useEffect(() => {
    if (block) {
      const stringMap: Record<string, string> = {};
      Object.entries(block.content).forEach(([k, v]) => {
        stringMap[k] = String(v);
      });
      setFields(stringMap);
    }
  }, [block, isOpen]);

  if (!isOpen || !block) return null;

  const handleFieldChange = (key: string, val: string) => {
    setFields((prev) => ({ ...prev, [key]: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalContent: Record<string, string | number | boolean> = {};

    Object.entries(fields).forEach(([k, rawVal]) => {
      const origVal = block.content[k];
      if (typeof origVal === "boolean") {
        finalContent[k] = rawVal === "true";
      } else if (typeof origVal === "number") {
        finalContent[k] = Number(rawVal) || 0;
      } else {
        finalContent[k] = rawVal;
      }
    });

    onSave(block.id, finalContent);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-block-modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-xl border border-[var(--color-steel-200)] overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] flex items-center gap-1">
                <Sliders className="w-3 h-3" />
                <span>DYNAMIC BLOCK</span>
              </span>
              <span className="font-mono text-xs text-[var(--color-steel-600)]">
                key: <strong>{block.key}</strong>
              </span>
            </div>
            <h2
              id="site-block-modal-title"
              className="text-lg font-bold text-[var(--color-ink-950)]"
            >
              {block.name}
            </h2>
            <p className="text-xs text-[var(--color-steel-600)]">
              {block.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Fields Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
            {Object.entries(block.content).map(([key, origValue]) => {
              const currentValue = fields[key] !== undefined ? fields[key] : String(origValue);
              const isBool = typeof origValue === "boolean";
              const isLongText = typeof origValue === "string" && (origValue.length > 50 || key.includes("headline") || key.includes("message") || key.includes("Text"));

              return (
                <div key={key} className="space-y-1">
                  <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] flex items-center justify-between">
                    <span className="uppercase">{key.replace(/([A-Z])/g, " $1")}</span>
                    <span className="text-[10px] text-[var(--color-steel-400)] lowercase font-mono">
                      {typeof origValue}
                    </span>
                  </label>

                  {isBool ? (
                    <select
                      value={currentValue}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                    >
                      <option value="true">True (Active)</option>
                      <option value="false">False (Disabled)</option>
                    </select>
                  ) : isLongText ? (
                    <textarea
                      rows={3}
                      value={currentValue}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                    />
                  ) : (
                    <input
                      type="text"
                      value={currentValue}
                      onChange={(e) => handleFieldChange(key, e.target.value)}
                      className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[var(--color-steel-200)] flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Save Block Content</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
