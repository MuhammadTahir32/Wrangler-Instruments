/**
 * Specimen Media Library & Blueprint Console
 * Wrangler Surgical Instruments · P6-05
 * Matches HIFI-ADMIN-SPEC.md §3 & PHOTOGRAPHY-AND-SHOOT-LIST.md
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  Image,
  UploadCloud,
  Search,
  Grid,
  List,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Layers,
  Sparkles,
  RotateCcw,
  FileText,
} from "lucide-react";
import {
  useAdminMediaStore,
  type MediaAsset,
  formatBytes,
} from "./admin-media-store";
import { MediaCard } from "./MediaCard";
import { MediaUploadDropzone } from "./MediaUploadDropzone";
import { MediaDetailDrawer } from "./MediaDetailDrawer";
import { useAdminToast } from "../feedback/AdminToastContext";

export function AdminMediaPage(): React.JSX.Element {
  const {
    assets,
    metrics,
    addAsset,
    updateAsset,
    deleteAsset,
    resetMediaLibrary,
  } = useAdminMediaStore();

  const { showSuccessToast, showErrorToast, showUndoToast } = useAdminToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedUsage, setSelectedUsage] = useState<string>("all");
  const [onlyMissingAlt, setOnlyMissingAlt] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<MediaAsset | null>(null);

  // Filtered Assets Pipeline
  const filteredAssets = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return assets.filter((asset) => {
      // 1. Text Search across filename, title, alt-text, and linked SKUs
      if (q) {
        const matchesName = asset.filename.toLowerCase().includes(q);
        const matchesTitle = asset.title.toLowerCase().includes(q);
        const matchesAlt = asset.altText.toLowerCase().includes(q);
        const matchesSku = asset.usedInProductIds.some((id) =>
          id.toLowerCase().includes(q)
        );
        if (!matchesName && !matchesTitle && !matchesAlt && !matchesSku) {
          return false;
        }
      }

      // 2. Asset Type Filter
      if (selectedType !== "all" && asset.assetType !== selectedType) {
        return false;
      }

      // 3. Usage Filter
      if (selectedUsage === "used" && asset.usedInProductIds.length === 0) {
        return false;
      }
      if (selectedUsage === "unassigned" && asset.usedInProductIds.length > 0) {
        return false;
      }

      // 4. Alt-Text Compliance Filter
      if (onlyMissingAlt && asset.altText.trim() !== "") {
        return false;
      }

      return true;
    });
  }, [assets, searchQuery, selectedType, selectedUsage, onlyMissingAlt]);

  const handleUploadComplete = (newAssetData: Omit<MediaAsset, "id" | "uploadedAt">): void => {
    const created = addAsset(newAssetData);
    setIsUploadOpen(false);
    showSuccessToast(
      "Asset Ingested",
      `Normalized and saved "${created.filename}" to the media vault.`
    );
  };

  const handleUpdateAltText = (id: string, newAltText: string): void => {
    updateAsset(id, { altText: newAltText });
    showSuccessToast(
      "Alt-Text Updated",
      "Saved clinical accessibility description for regulatory compliance."
    );
    if (selectedAsset?.id === id) {
      setSelectedAsset((prev) => (prev ? { ...prev, altText: newAltText } : null));
    }
  };

  const handleDeleteAsset = (id: string, force: boolean): void => {
    const assetToDelete = assets.find((a) => a.id === id);
    const result = deleteAsset(id, force);

    if (result.success) {
      if (assetToDelete) {
        showUndoToast(
          "Media File Deleted",
          () => addAsset(assetToDelete),
          `Removed ${assetToDelete.filename}.`,
          "Undo"
        );
      }
    } else if (result.blockedByUsage) {
      showErrorToast(
        "Deletion Blocked",
        `Asset is active on ${result.dependentProductIds.length} instruments.`
      );
    }
  };

  const handleResetConfirm = (): void => {
    if (
      window.confirm(
        "Are you sure you want to reset the media library back to standard authentic specimen plates?"
      )
    ) {
      resetMediaLibrary();
      showSuccessToast("Library Reset", "Restored standard authentic catalog media.");
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* 1. Header Hero Banner */}
      <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <Sparkles className="w-3 h-3 text-[var(--color-petrol-600)]" />
              <span>SPECIMEN VAULT v1.0</span>
            </span>
            <span className="font-mono text-xs text-[var(--color-steel-500)]">
              4:5 Vertical Standard · Steel-50 Canvas · WCAG AA Audited
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Specimen Media & Blueprint Library
          </h1>

          <p className="text-xs text-[var(--color-steel-600)] max-w-2xl">
            Manage 4:5 surgical specimen photography plates, 1:1 macro tip loupe details, and DIN CAD engineering schematics with mandatory alt-text auditing.
          </p>
        </div>

        {/* Global Toolbar Action Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            type="button"
            onClick={handleResetConfirm}
            className="px-3 py-2 rounded-xs bg-[var(--color-steel-50)] hover:bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-300)] flex items-center gap-1.5 transition-colors"
            title="Reset to default authentic catalog assets"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[var(--color-steel-600)]" />
            <span>Reset Vault</span>
          </button>

          <button
            type="button"
            onClick={() => setIsUploadOpen((prev) => !prev)}
            className="px-3.5 py-2 rounded-xs bg-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-800)] text-white font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{isUploadOpen ? "Close Uploader" : "Upload Media"}</span>
          </button>
        </div>
      </div>

      {/* 2. Key Audit Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="p-4 bg-white border border-[var(--color-steel-200)] rounded-xs shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--color-steel-600)]">
            <span>Total Assets</span>
            <Image className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--color-ink-950)]">
            {metrics.totalAssets}
          </div>
          <span className="text-[11px] font-mono text-[var(--color-steel-500)] block">
            Specimens, loupes & CAD
          </span>
        </div>

        {/* Storage Volume */}
        <div className="p-4 bg-white border border-[var(--color-steel-200)] rounded-xs shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--color-steel-600)]">
            <span>Storage Volume</span>
            <HardDrive className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--color-ink-950)]">
            {metrics.totalFormattedSize}
          </div>
          <span className="text-[11px] font-mono text-[var(--color-steel-500)] block">
            Optimized WebP & AVIF
          </span>
        </div>

        {/* Catalog Utilization */}
        <div className="p-4 bg-white border border-[var(--color-steel-200)] rounded-xs shadow-xs space-y-1">
          <div className="flex items-center justify-between text-xs text-[var(--color-steel-600)]">
            <span>Catalog Utilization</span>
            <Layers className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          </div>
          <div className="text-2xl font-bold font-mono text-[var(--color-ink-950)]">
            {metrics.utilizationRate}%
          </div>
          <span className="text-[11px] font-mono text-[var(--color-petrol-700)] block">
            {metrics.usedAssetsCount} active · {metrics.unassignedCount} unassigned
          </span>
        </div>

        {/* Alt-Text Compliance Alert */}
        <div className={`p-4 border rounded-xs shadow-xs space-y-1 ${
          metrics.missingAltCount > 0
            ? "bg-amber-50/60 border-amber-300"
            : "bg-white border-[var(--color-steel-200)]"
        }`}>
          <div className="flex items-center justify-between text-xs text-[var(--color-steel-600)]">
            <span>Alt-Text Compliance</span>
            {metrics.missingAltCount > 0 ? (
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            ) : (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            )}
          </div>
          <div className={`text-2xl font-bold font-mono ${
            metrics.missingAltCount > 0 ? "text-amber-800" : "text-emerald-700"
          }`}>
            {metrics.missingAltCount === 0 ? "100% OK" : `${metrics.missingAltCount} Missing`}
          </div>
          <span className="text-[11px] font-mono text-[var(--color-steel-600)] block">
            {metrics.missingAltCount > 0
              ? "Action required for ISO audit"
              : "All assets have descriptions"}
          </span>
        </div>
      </div>

      {/* 3. Drag-and-Drop Ingestion Dropzone Drawer */}
      {isUploadOpen && (
        <MediaUploadDropzone
          onUploadComplete={handleUploadComplete}
          onCancel={() => setIsUploadOpen(false)}
        />
      )}

      {/* 4. Filter Toolbar & View Switcher */}
      <div className="bg-white border border-[var(--color-steel-200)] rounded-xs p-4 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Field */}
          <div className="relative max-w-sm w-full">
            <Search className="w-3.5 h-3.5 text-[var(--color-steel-400)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search filename, title, alt-text, or SKU..."
              className="w-full h-8 pl-8 pr-3 rounded-xs text-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] outline-none"
            />
          </div>

          {/* Filter Dropdowns & View Mode Toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Asset Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="h-8 px-2.5 rounded-xs text-xs font-mono bg-[var(--color-steel-50)] border border-[var(--color-steel-300)] text-[var(--color-steel-800)] outline-none"
            >
              <option value="all">All View Types</option>
              <option value="specimen_plate">Specimen Plates (4:5)</option>
              <option value="macro_tip">Macro Tip Loupes</option>
              <option value="profile_action">Curvature Profiles</option>
              <option value="schematic_blueprint">CAD Blueprints (PDF)</option>
            </select>

            {/* Usage Filter */}
            <select
              value={selectedUsage}
              onChange={(e) => setSelectedUsage(e.target.value)}
              className="h-8 px-2.5 rounded-xs text-xs font-mono bg-[var(--color-steel-50)] border border-[var(--color-steel-300)] text-[var(--color-steel-800)] outline-none"
            >
              <option value="all">All Usage States</option>
              <option value="used">Attached to SKUs</option>
              <option value="unassigned">Unassigned / Staging</option>
            </select>

            {/* Missing Alt Toggle Button */}
            <button
              type="button"
              onClick={() => setOnlyMissingAlt((prev) => !prev)}
              className={`h-8 px-2.5 rounded-xs text-xs font-mono flex items-center gap-1.5 transition-colors border ${
                onlyMissingAlt
                  ? "bg-amber-100 text-amber-900 border-amber-300 font-bold"
                  : "bg-[var(--color-steel-50)] text-[var(--color-steel-700)] border-[var(--color-steel-300)] hover:bg-[var(--color-steel-100)]"
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Missing Alt</span>
            </button>

            {/* View Mode Switcher */}
            <div className="inline-flex rounded-xs border border-[var(--color-steel-300)] bg-[var(--color-steel-100)] p-0.5 ml-2">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-xs transition-colors ${
                  viewMode === "grid"
                    ? "bg-white text-[var(--color-ink-950)] shadow-xs"
                    : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                }`}
                aria-label="Grid view"
                title="4:5 Visual Specimen Grid"
              >
                <Grid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-xs transition-colors ${
                  viewMode === "table"
                    ? "bg-white text-[var(--color-ink-950)] shadow-xs"
                    : "text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)]"
                }`}
                aria-label="Table view"
                title="Compact Procurement Table"
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Result Counter & Active Filter Pills */}
        <div className="flex items-center justify-between text-xs text-[var(--color-steel-600)] pt-2 border-t border-[var(--color-steel-100)]">
          <span className="font-mono">
            Showing {filteredAssets.length} of {assets.length} media assets
          </span>
          {(searchQuery || selectedType !== "all" || selectedUsage !== "all" || onlyMissingAlt) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedType("all");
                setSelectedUsage("all");
                setOnlyMissingAlt(false);
              }}
              className="text-xs text-[var(--color-petrol-700)] hover:underline font-mono"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* 5. Main Content Area */}
      {filteredAssets.length === 0 ? (
        <div className="bg-white border border-[var(--color-steel-200)] rounded-sm p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[var(--color-steel-100)] text-[var(--color-steel-500)] flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[var(--color-ink-950)]">
            No Specimen Assets Found
          </h3>
          <p className="text-xs text-[var(--color-steel-600)] max-w-sm mx-auto">
            No media files match your current filter parameters. Try clearing the search query or uploading new instruments.
          </p>
        </div>
      ) : viewMode === "grid" ? (
        /* 4:5 Visual Specimen Grid */
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-4">
          {filteredAssets.map((asset) => (
            <MediaCard
              key={asset.id}
              asset={asset}
              onSelect={(a) => setSelectedAsset(a)}
            />
          ))}
        </div>
      ) : (
        /* Compact 40px Procurement Table View */
        <div className="bg-white border border-[var(--color-steel-200)] rounded-sm overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] font-mono text-[11px] text-[var(--color-steel-700)]">
                  <th className="py-2.5 px-3 w-16">PREVIEW</th>
                  <th className="py-2.5 px-3">FILENAME / TITLE</th>
                  <th className="py-2.5 px-3">VIEW TYPE</th>
                  <th className="py-2.5 px-3">DIMENSIONS</th>
                  <th className="py-2.5 px-3">SIZE</th>
                  <th className="py-2.5 px-3">ALT-TEXT AUDIT</th>
                  <th className="py-2.5 px-3">CATALOG USAGE</th>
                  <th className="py-2.5 px-3 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-steel-100)] font-mono">
                {filteredAssets.map((asset) => {
                  const hasAlt = Boolean(asset.altText?.trim());
                  const isPdf = asset.mimeType === "application/pdf" || asset.filename.endsWith(".pdf");

                  return (
                    <tr
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className="hover:bg-[var(--color-petrol-50)]/40 cursor-pointer transition-colors"
                    >
                      {/* Thumbnail */}
                      <td className="py-2 px-3">
                        <div className="w-10 h-12 bg-[var(--color-steel-100)] rounded-xs border border-[var(--color-steel-200)] overflow-hidden flex items-center justify-center">
                          {isPdf ? (
                            <FileText className="w-5 h-5 text-red-600" />
                          ) : (
                            <img
                              src={asset.url}
                              alt=""
                              className="max-h-full max-w-full object-contain"
                            />
                          )}
                        </div>
                      </td>

                      {/* Filename & Title */}
                      <td className="py-2 px-3">
                        <div className="font-sans font-semibold text-[var(--color-ink-950)] truncate max-w-xs">
                          {asset.title}
                        </div>
                        <div className="text-[10px] text-[var(--color-steel-500)] truncate max-w-xs">
                          {asset.filename}
                        </div>
                      </td>

                      {/* View Type */}
                      <td className="py-2 px-3">
                        <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-steel-100)] text-[var(--color-steel-800)] border border-[var(--color-steel-200)]">
                          {asset.assetType.replace(/_/g, " ")}
                        </span>
                      </td>

                      {/* Dimensions */}
                      <td className="py-2 px-3 text-[var(--color-steel-700)]">
                        {asset.width}×{asset.height}
                      </td>

                      {/* Size */}
                      <td className="py-2 px-3 text-[var(--color-steel-700)]">
                        {formatBytes(asset.sizeBytes)}
                      </td>

                      {/* Alt-Text Audit */}
                      <td className="py-2 px-3">
                        {hasAlt ? (
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Compliant</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Missing Alt</span>
                          </span>
                        )}
                      </td>

                      {/* Catalog Usage */}
                      <td className="py-2 px-3">
                        {asset.usedInProductIds.length > 0 ? (
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
                            {asset.usedInProductIds.length} SKUs
                          </span>
                        ) : (
                          <span className="text-[10px] text-[var(--color-steel-500)]">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAsset(asset);
                          }}
                          className="px-2.5 py-1 rounded bg-white hover:bg-[var(--color-steel-100)] text-[var(--color-petrol-700)] border border-[var(--color-steel-300)] text-[11px] font-semibold"
                        >
                          Inspect
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 6. Media Asset Inspection Drawer */}
      <MediaDetailDrawer
        isOpen={Boolean(selectedAsset)}
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        onUpdateAltText={handleUpdateAltText}
        onDeleteAsset={handleDeleteAsset}
      />
    </div>
  );
}
