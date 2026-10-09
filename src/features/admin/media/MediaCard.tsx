/**
 * Specimen Media Card Component (4:5 Ratio)
 * Wrangler Surgical Instruments · P6-05
 * Matches HIFI-ADMIN-SPEC.md §3 & PHOTOGRAPHY-AND-SHOOT-LIST.md
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import {
  FileText,
  AlertTriangle,
  CheckCircle2,
  Maximize2,
  Layers,
} from "lucide-react";
import type { MediaAsset } from "./admin-media-store";
import { formatBytes } from "./admin-media-store";

export interface MediaCardProps {
  asset: MediaAsset;
  onSelect: (asset: MediaAsset) => void;
}

const ASSET_TYPE_LABELS: Record<string, string> = {
  specimen_plate: "4:5 Specimen Plate",
  macro_tip: "Macro Loupe Tip",
  profile_action: "Curvature Profile",
  schematic_blueprint: "CAD Blueprint",
};

export function MediaCard({ asset, onSelect }: MediaCardProps): React.JSX.Element {
  const hasAltText = Boolean(asset.altText?.trim());
  const usageCount = asset.usedInProductIds.length;
  const isPdf = asset.mimeType === "application/pdf" || asset.filename.endsWith(".pdf");

  return (
    <div
      onClick={() => onSelect(asset)}
      className="group bg-white rounded-xs border border-[var(--color-steel-200)] hover:border-[var(--color-petrol-500)] hover:shadow-md transition-all cursor-pointer flex flex-col overflow-hidden relative select-none"
    >
      {/* 4:5 Specimen Photography Canvas Container */}
      <div className="aspect-[4/5] bg-[var(--color-steel-50)] relative overflow-hidden flex items-center justify-center p-4">
        {/* Top Floating Badges */}
        <div className="absolute top-2 left-2 right-2 flex items-center justify-between pointer-events-none z-10">
          <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-black/60 text-white backdrop-blur-xs">
            {ASSET_TYPE_LABELS[asset.assetType] || asset.assetType}
          </span>

          {/* Alt-Text Compliance Badge */}
          {hasAltText ? (
            <span
              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-600/90 text-white flex items-center gap-1 backdrop-blur-xs"
              title="Compliant: Alt-text provided"
            >
              <CheckCircle2 className="w-2.5 h-2.5" />
              <span>Alt OK</span>
            </span>
          ) : (
            <span
              className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-600 text-white font-bold flex items-center gap-1 shadow-xs animate-pulse"
              title="A11y Warning: Missing mandatory alt-text"
            >
              <AlertTriangle className="w-2.5 h-2.5" />
              <span>No Alt</span>
            </span>
          )}
        </div>

        {/* Specimen Media Representation */}
        {isPdf ? (
          <div className="text-center space-y-2 p-4">
            <div className="w-16 h-16 rounded-xs bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto shadow-xs">
              <FileText className="w-8 h-8" />
            </div>
            <span className="text-[11px] font-mono text-[var(--color-steel-700)] block truncate max-w-[160px] font-semibold">
              {asset.filename}
            </span>
          </div>
        ) : (
          <img
            src={asset.url}
            alt={asset.altText || asset.title}
            onError={(e) => {
              // Graceful fallback to svg blueprint representation if local image file missing
              e.currentTarget.style.display = "none";
              e.currentTarget.parentElement?.classList.add("svg-fallback-active");
            }}
            className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105 filter drop-shadow-xs"
          />
        )}

        {/* Hover Inspect Overlay */}
        <div className="absolute inset-0 bg-[var(--color-ink-950)]/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <div className="px-3 py-1.5 rounded-xs bg-white text-[var(--color-ink-950)] text-xs font-mono font-semibold shadow-md flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
            <Maximize2 className="w-3.5 h-3.5 text-[var(--color-petrol-700)]" />
            <span>Inspect Plate</span>
          </div>
        </div>

        {/* Technical Calibration Bar (Bottom Overlay) */}
        <div className="absolute bottom-1.5 left-2 right-2 flex items-center justify-between text-[10px] font-mono text-[var(--color-steel-500)] pointer-events-none">
          <span className="px-1.5 py-0.5 rounded bg-white/80 backdrop-blur-xs border border-[var(--color-steel-200)]">
            {asset.width}×{asset.height}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-white/80 backdrop-blur-xs border border-[var(--color-steel-200)]">
            {formatBytes(asset.sizeBytes)}
          </span>
        </div>
      </div>

      {/* Card Info & Usage Metrics */}
      <div className="p-3 border-t border-[var(--color-steel-100)] flex flex-col justify-between flex-1">
        <div className="space-y-1">
          <h4
            className="text-xs font-semibold text-[var(--color-ink-950)] truncate group-hover:text-[var(--color-petrol-700)] transition-colors"
            title={asset.title}
          >
            {asset.title}
          </h4>
          <p
            className="text-[10px] font-mono text-[var(--color-steel-500)] truncate"
            title={asset.filename}
          >
            {asset.filename}
          </p>
        </div>

        <div className="mt-2.5 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
          {/* Usage Badge */}
          {usageCount > 0 ? (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] flex items-center gap-1"
              title={`Used in ${usageCount} instrument products`}
            >
              <Layers className="w-2.5 h-2.5 text-[var(--color-petrol-600)]" />
              <span>{usageCount} SKUs</span>
            </span>
          ) : (
            <span
              className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-600)] border border-[var(--color-steel-200)]"
              title="Not yet linked to any product or category"
            >
              Unassigned
            </span>
          )}

          <span className="text-[10px] text-[var(--color-steel-400)]">
            {asset.aspectRatio}
          </span>
        </div>
      </div>
    </div>
  );
}
