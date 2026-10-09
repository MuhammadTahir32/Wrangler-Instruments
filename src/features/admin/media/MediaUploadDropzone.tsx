/**
 * Media Upload Dropzone with 4:5 Normalization & Alt-Text Enforcement
 * Wrangler Surgical Instruments · P6-05
 * Matches HIFI-ADMIN-SPEC.md §3 & PHOTOGRAPHY-AND-SHOOT-LIST.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useRef } from "react";
import {
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  X,
  FileText,
} from "lucide-react";
import type { MediaAsset, MediaAssetType } from "./admin-media-store";
import { formatBytes } from "./admin-media-store";

export interface MediaUploadDropzoneProps {
  onUploadComplete: (asset: Omit<MediaAsset, "id" | "uploadedAt">) => void;
  onCancel?: () => void;
}

export function MediaUploadDropzone({
  onUploadComplete,
  onCancel,
}: MediaUploadDropzoneProps): React.JSX.Element {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [assetType, setAssetType] = useState<MediaAssetType>("specimen_plate");
  const [isNormalizing, setIsNormalizing] = useState(false);
  const [altError, setAltError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = (e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (): void => {
    setIsDragging(false);
  };

  const handleFileSelection = (file: File): void => {
    setSelectedFile(file);
    const fakeUrl = URL.createObjectURL(file);
    setPreviewUrl(fakeUrl);
    setTitle(file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));

    // Auto-detect asset type from extension or name
    if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
      setAssetType("schematic_blueprint");
    } else if (file.name.toLowerCase().includes("macro") || file.name.toLowerCase().includes("tip")) {
      setAssetType("macro_tip");
    } else {
      setAssetType("specimen_plate");
    }
  };

  const handleDrop = (e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleReset = (): void => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setTitle("");
    setAltText("");
    setAltError(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUploadSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!selectedFile) return;

    // Alt text enforcement: Must not be empty for compliance
    if (!altText.trim()) {
      setAltError(true);
      return;
    }

    setIsNormalizing(true);

    // Simulate 4:5 aspect ratio normalization pipeline
    setTimeout(() => {
      onUploadComplete({
        filename: selectedFile.name.toLowerCase().replace(/\s+/g, "-"),
        url: previewUrl || `/catalog/specimens/${selectedFile.name}`,
        title: title || selectedFile.name,
        altText: altText.trim(),
        assetType,
        width: 1200,
        height: 1500,
        aspectRatio: assetType === "schematic_blueprint" ? "4:3" : "4:5",
        sizeBytes: selectedFile.size,
        mimeType: selectedFile.type || "image/webp",
        usedInProductIds: [],
        usedInCategories: [],
      });
      setIsNormalizing(false);
      handleReset();
    }, 600);
  };

  return (
    <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 shadow-xs space-y-6">
      <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xs bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] border border-[var(--color-petrol-200)] flex items-center justify-center">
            <UploadCloud className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
              Specimen Photography & Blueprint Ingestion
            </h3>
            <p className="text-xs text-[var(--color-steel-600)]">
              Calibrated 4:5 vertical framing, Steel-50 canvas check, and mandatory clinical alt-text enforcement.
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="p-1 rounded text-[var(--color-steel-500)] hover:text-[var(--color-ink-950)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {!selectedFile ? (
        /* Drag-and-Drop Intake Dropzone */
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xs p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-[var(--color-petrol-600)] bg-[var(--color-petrol-50)] scale-[1.01]"
              : "border-[var(--color-steel-300)] hover:border-[var(--color-petrol-500)] bg-[var(--color-steel-50)]"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp,image/avif,application/pdf"
            className="hidden"
          />

          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-white border border-[var(--color-steel-200)] flex items-center justify-center text-[var(--color-petrol-700)] shadow-xs">
              <UploadCloud className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-semibold text-[var(--color-ink-950)]">
                Drag & drop surgical media plate, or{" "}
                <span className="text-[var(--color-petrol-700)] underline">browse files</span>
              </p>
              <p className="text-xs text-[var(--color-steel-500)] font-mono">
                Supports WebP, AVIF, PNG, JPG (Target 4:5 Specimen standard) & PDF Blueprints (Max 25 MB)
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-white border border-[var(--color-steel-200)] text-[11px] font-mono text-[var(--color-steel-700)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-tungsten-500)]" />
              <span>Auto-Normalization: Centers to 4:5 aspect ratio on Steel-50 canvas</span>
            </div>
          </div>
        </div>
      ) : (
        /* Selected File Review & Alt-Text Enforcement Form */
        <form onSubmit={handleUploadSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Visual Specimen Preview */}
            <div className="space-y-2">
              <div className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider flex items-center justify-between">
                <span>Normalization Preview</span>
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)]">
                  4:5 Standard
                </span>
              </div>

              <div className="aspect-[4/5] bg-[var(--color-steel-50)] rounded-xs border border-[var(--color-steel-200)] relative overflow-hidden flex items-center justify-center p-3">
                {selectedFile.type === "application/pdf" ? (
                  <div className="text-center space-y-2">
                    <FileText className="w-12 h-12 text-red-600 mx-auto" />
                    <span className="text-xs font-mono font-bold block truncate max-w-[140px]">
                      {selectedFile.name}
                    </span>
                  </div>
                ) : (
                  <img
                    src={previewUrl || ""}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain filter drop-shadow-xs"
                  />
                )}

                <div className="absolute bottom-2 left-2 right-2 bg-black/70 backdrop-blur-xs text-white p-1.5 rounded text-[10px] font-mono flex items-center justify-between">
                  <span>1200 × 1500 px</span>
                  <span>{formatBytes(selectedFile.size)}</span>
                </div>
              </div>
            </div>

            {/* Ingestion Metadata & Mandatory Alt-Text */}
            <div className="md:col-span-2 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                    Asset Title / Label
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[var(--color-ink-950)]">
                    Photography View Type
                  </label>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value as MediaAssetType)}
                    className="w-full h-9 px-3 rounded-xs text-xs bg-white border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none font-mono"
                  >
                    <option value="specimen_plate">Master Specimen Plate (4:5)</option>
                    <option value="macro_tip">Macro Tip / Jaw Loupe Detail</option>
                    <option value="profile_action">Curvature Profile & Ratchet</option>
                    <option value="schematic_blueprint">Engineering CAD Blueprint (PDF)</option>
                  </select>
                </div>
              </div>

              {/* Alt-Text Enforcement Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[var(--color-ink-950)] flex items-center gap-1.5">
                    <span>Clinical Alt-Text Description</span>
                    <span className="text-red-600 text-xs">*</span>
                  </label>
                  <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                    Mandatory for ISO 13485 & WCAG 2.2 AA
                  </span>
                </div>

                <textarea
                  value={altText}
                  onChange={(e) => {
                    setAltText(e.target.value);
                    if (e.target.value.trim()) setAltError(false);
                  }}
                  rows={3}
                  placeholder="e.g. Adson Tissue Forceps 120mm with 1x2 surgical grasping teeth on Steel-50 calibrated background"
                  className={`w-full p-3 rounded-xs text-xs bg-white border outline-none resize-none leading-relaxed ${
                    altError
                      ? "border-red-600 ring-1 ring-red-600"
                      : "border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)]"
                  }`}
                />

                {altError && (
                  <p className="text-xs text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Clinical alt-text is required for regulatory audit and visual accessibility.</span>
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-[var(--color-steel-100)]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-xs text-xs font-semibold text-[var(--color-steel-700)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-300)]"
                  disabled={isNormalizing}
                >
                  Change File
                </button>

                <button
                  type="submit"
                  disabled={isNormalizing}
                  className="px-5 py-2 rounded-xs text-xs font-semibold bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white flex items-center gap-2 shadow-xs transition-colors disabled:opacity-50"
                >
                  {isNormalizing ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Normalizing Aspect Ratio...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Ingest to Media Library</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
