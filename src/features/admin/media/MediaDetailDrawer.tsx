/**
 * Media Asset Inspection Drawer, Alt-Text Editor & Safeguards
 * Wrangler Surgical Instruments · P6-05
 * Matches HIFI-ADMIN-SPEC.md §3 & PHOTOGRAPHY-AND-SHOOT-LIST.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Copy,
  ExternalLink,
  Save,
  Layers,
  ShieldAlert,
} from "lucide-react";
import type { MediaAsset } from "./admin-media-store";
import { formatBytes } from "./admin-media-store";

export interface MediaDetailDrawerProps {
  isOpen: boolean;
  asset: MediaAsset | null;
  onClose: () => void;
  onUpdateAltText: (id: string, newAltText: string) => void;
  onDeleteAsset: (id: string, force: boolean) => void;
}

export function MediaDetailDrawer({
  isOpen,
  asset,
  onClose,
  onUpdateAltText,
  onDeleteAsset,
}: MediaDetailDrawerProps): React.JSX.Element | null {
  const [altText, setAltText] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [showDeleteSafeguard, setShowDeleteSafeguard] = useState(false);

  useEffect(() => {
    if (asset) {
      setAltText(asset.altText || "");
      setShowDeleteSafeguard(false);
      setIsCopied(false);
    }
  }, [asset]);

  if (!isOpen || !asset) return null;

  const isPdf = asset.mimeType === "application/pdf" || asset.filename.endsWith(".pdf");
  const isUsed = asset.usedInProductIds.length > 0 || asset.usedInCategories.length > 0;

  const handleCopyUrl = (): void => {
    void navigator.clipboard.writeText(asset.url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSaveAlt = (e: React.FormEvent): void => {
    e.preventDefault();
    onUpdateAltText(asset.id, altText.trim());
  };

  const handleDeleteClick = (): void => {
    if (isUsed) {
      setShowDeleteSafeguard(true);
    } else {
      onDeleteAsset(asset.id, false);
      onClose();
    }
  };

  const handleConfirmForceDelete = (): void => {
    onDeleteAsset(asset.id, true);
    setShowDeleteSafeguard(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-drawer-title"
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-2xs transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Drawer Canvas */}
      <div className="relative w-full max-w-lg bg-white border-l border-[var(--color-steel-200)] shadow-2xl h-full flex flex-col z-10 overflow-y-auto">
        {/* Drawer Header */}
        <div className="p-4 border-b border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
              ASSET INSPECTION
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              ID: {asset.id}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close drawer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Body Content */}
        <div className="p-6 space-y-6 flex-1">
          {/* 1. Large Visual Specimen Plate Inspection */}
          <div className="aspect-[4/5] bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)] relative overflow-hidden flex items-center justify-center p-6 shadow-inner">
            {isPdf ? (
              <div className="text-center space-y-3">
                <FileText className="w-16 h-16 text-red-600 mx-auto" />
                <span className="text-xs font-mono font-bold block max-w-xs break-all">
                  {asset.filename}
                </span>
                <a
                  href={asset.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xs text-xs font-mono bg-white border border-[var(--color-steel-300)] text-[var(--color-petrol-700)] hover:underline"
                >
                  <span>Open PDF in new tab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <img
                src={asset.url}
                alt={asset.altText || asset.title}
                className="max-h-full max-w-full object-contain filter drop-shadow-md"
              />
            )}

            <div className="absolute top-2 left-2 bg-black/60 text-white text-[10px] font-mono px-2 py-0.5 rounded">
              Standard: 4:5 Specimen Plate
            </div>
          </div>

          {/* 2. File Technical Specifications */}
          <div className="space-y-3">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)]">
              Technical File Specifications
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)]">
                <span className="text-[10px] text-[var(--color-steel-500)] block">Dimensions</span>
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {asset.width} × {asset.height} px
                </span>
              </div>

              <div className="p-2.5 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)]">
                <span className="text-[10px] text-[var(--color-steel-500)] block">File Size</span>
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {formatBytes(asset.sizeBytes)}
                </span>
              </div>

              <div className="p-2.5 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)]">
                <span className="text-[10px] text-[var(--color-steel-500)] block">Aspect Ratio</span>
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {asset.aspectRatio}
                </span>
              </div>

              <div className="p-2.5 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)]">
                <span className="text-[10px] text-[var(--color-steel-500)] block">MIME Format</span>
                <span className="font-semibold text-[var(--color-ink-950)]">
                  {asset.mimeType}
                </span>
              </div>
            </div>

            {/* Public URL copy field */}
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={asset.url}
                className="flex-1 h-8 px-2.5 rounded-xs text-[11px] font-mono bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-[var(--color-steel-700)] outline-none"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-2.5 h-8 rounded-xs text-xs font-mono font-semibold bg-white border border-[var(--color-steel-300)] text-[var(--color-steel-800)] hover:bg-[var(--color-steel-100)] flex items-center gap-1 transition-colors"
                title="Copy URL"
              >
                {isCopied ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[var(--color-steel-600)]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 3. Clinical Alt-Text Enforcement Form */}
          <form onSubmit={handleSaveAlt} className="space-y-3 pt-4 border-t border-[var(--color-steel-200)]">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
                <span>Clinical Alt-Text Audit</span>
                <span className="text-red-600">*</span>
              </h3>
              {altText.trim() ? (
                <span className="text-[10px] font-mono text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Compliant</span>
                </span>
              ) : (
                <span className="text-[10px] font-mono text-amber-700 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  <span>Missing Alt Text</span>
                </span>
              )}
            </div>

            <textarea
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              rows={3}
              placeholder="Enter descriptive surgical alt text (e.g. Adson Forceps 120mm 1x2 teeth macro tip view)..."
              className="w-full p-2.5 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none resize-none leading-relaxed"
            />

            <button
              type="submit"
              className="w-full py-2 rounded-xs text-xs font-mono font-semibold bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Update Alt-Text Specification</span>
            </button>
          </form>

          {/* 4. Catalog Usage Cross-Referencing */}
          <div className="space-y-3 pt-4 border-t border-[var(--color-steel-200)]">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-[var(--color-steel-700)] flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>Catalog Usage & Dependencies</span>
            </h3>

            {isUsed ? (
              <div className="space-y-2">
                <p className="text-xs text-[var(--color-steel-600)]">
                  Attached to {asset.usedInProductIds.length} active surgical instruments:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {asset.usedInProductIds.map((pid) => (
                    <a
                      key={pid}
                      href={`/admin/products?id=${pid}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[var(--color-steel-100)] hover:bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] text-xs font-mono font-semibold border border-[var(--color-steel-200)] hover:border-[var(--color-petrol-300)] transition-colors"
                      title="Open instrument in Product Editor"
                    >
                      <span>{pid}</span>
                      <ExternalLink className="w-3 h-3 text-[var(--color-steel-500)]" />
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)] text-xs text-[var(--color-steel-600)] italic">
                This asset is unassigned. It is currently safe to remove without breaking any catalog product pages.
              </div>
            )}
          </div>
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-4 border-t border-[var(--color-steel-200)] bg-[var(--color-steel-50)] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={handleDeleteClick}
            className="px-3 py-2 rounded-xs text-xs font-mono text-red-700 hover:bg-red-50 border border-red-200 flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Asset</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)]"
          >
            Close
          </button>
        </div>
      </div>

      {/* Destructive Deletion Safeguard Modal */}
      {showDeleteSafeguard && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-red-700">
              <div className="w-10 h-10 rounded-xs bg-red-50 border border-red-200 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
                  Destructive Deletion Safeguard
                </h3>
                <p className="text-xs text-[var(--color-steel-600)]">
                  Active Catalog Instrument Dependency
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--color-steel-700)] leading-relaxed">
              This media file is currently linked to{" "}
              <strong className="text-[var(--color-ink-950)] font-mono">
                {asset.usedInProductIds.length} surgical instruments
              </strong>{" "}
              ({asset.usedInProductIds.join(", ")}). Deleting it will permanently break specimen photography on those public store pages.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteSafeguard(false)}
                className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)]"
              >
                Keep File
              </button>
              <button
                type="button"
                onClick={handleConfirmForceDelete}
                className="px-4 py-2 rounded-xs text-xs font-semibold bg-red-700 hover:bg-red-800 text-white shadow-xs"
              >
                Force Delete Anyway
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
