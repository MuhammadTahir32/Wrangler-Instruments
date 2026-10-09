/**
 * Admin Media Library Data Store & Asset Ledger
 * Wrangler Surgical Instruments · P6-05
 * Matches HIFI-ADMIN-SPEC.md §3 & PHOTOGRAPHY-AND-SHOOT-LIST.md
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo } from "react";
import { loadAdminProducts } from "../products/admin-products-store";

export type MediaAssetType =
  | "specimen_plate"
  | "macro_tip"
  | "profile_action"
  | "schematic_blueprint";

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  title: string;
  altText: string;
  assetType: MediaAssetType;
  width: number;
  height: number;
  aspectRatio: string; // e.g. "4:5", "1:1", "16:9"
  sizeBytes: number;
  mimeType: string;
  uploadedAt: string;
  usedInProductIds: string[];
  usedInCategories: string[];
}

export const ADMIN_MEDIA_STORAGE_KEY = "wrangler_admin_media_v1";

export function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function createInitialMediaAssets(): MediaAsset[] {
  const products = loadAdminProducts();

  // Create an initial set of authentic specimen assets
  const assets: MediaAsset[] = [
    {
      id: "media-plate-01",
      filename: "wrangler-adson-forceps-120mm-plate.webp",
      url: "/catalog/specimens/adson-tissue-forceps-4x5.webp",
      title: "Adson Tissue Forceps 120mm 1x2 Teeth Master Plate",
      altText: "Adson Tissue Forceps 120mm with 1x2 surgical grasping teeth on Steel-50 calibrated background",
      assetType: "specimen_plate",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 94208, // ~92 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-01T08:30:00Z",
      usedInProductIds: ["wr-prod-101", "wr-prod-102"],
      usedInCategories: ["forceps"],
    },
    {
      id: "media-macro-01",
      filename: "wrangler-adson-teeth-macro-loupe.webp",
      url: "/catalog/specimens/adson-teeth-loupe-macro.webp",
      title: "Adson 1x2 Micro-Teeth 2.5x Loupe Inspection",
      altText: "Macro 1:1 view of interlocking 1x2 surgical teeth showing precision EDM wire finish",
      assetType: "macro_tip",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 112640, // ~110 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-01T09:15:00Z",
      usedInProductIds: ["wr-prod-101"],
      usedInCategories: ["forceps"],
    },
    {
      id: "media-plate-02",
      filename: "wrangler-metzenbaum-scissors-145mm-curved.webp",
      url: "/catalog/specimens/metzenbaum-scissors-curved-4x5.webp",
      title: "Metzenbaum Dissecting Scissors 145mm Curved Plate",
      altText: "Metzenbaum curved dissecting scissors with razor-honed shears on neutral 4:5 plate",
      assetType: "specimen_plate",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 104448, // ~102 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-02T11:00:00Z",
      usedInProductIds: ["wr-prod-204"],
      usedInCategories: ["scissors-shears"],
    },
    {
      id: "media-macro-02",
      filename: "wrangler-tc-gold-brazing-tip.webp",
      url: "/catalog/specimens/tc-gold-jaw-macro.webp",
      title: "Mayo-Hegar Tungsten Carbide Gold Pyramid Jaw",
      altText: "Gold-plated ring handles and tungsten carbide pyramid teeth on needle holder jaws",
      assetType: "macro_tip",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 125952, // ~123 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-03T14:20:00Z",
      usedInProductIds: ["wr-prod-305"],
      usedInCategories: ["needle-holders"],
    },
    {
      id: "media-action-01",
      filename: "wrangler-retractor-weitlaner-ratchet.webp",
      url: "/catalog/specimens/weitlaner-retractor-profile.webp",
      title: "Weitlaner Self-Retaining Ratchet Profile",
      altText: "Side profile showing self-retaining ratcheting mechanism and 3x4 sharp prongs",
      assetType: "profile_action",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 98304, // ~96 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-04T10:10:00Z",
      usedInProductIds: ["wr-prod-401"],
      usedInCategories: ["retractors"],
    },
    {
      id: "media-blueprint-01",
      filename: "cad-din-58298-adson-blueprint.pdf",
      url: "/documents/blueprints/cad-adson-forceps-din58298.pdf",
      title: "DIN 58298 Medical Forceps Engineering Blueprint",
      altText: "Technical architectural drawing specifying AISI 420 metallurgical composition and pivot pin tolerances",
      assetType: "schematic_blueprint",
      width: 1600,
      height: 1200,
      aspectRatio: "4:3",
      sizeBytes: 348160, // ~340 KB
      mimeType: "application/pdf",
      uploadedAt: "2026-10-05T16:00:00Z",
      usedInProductIds: ["wr-prod-101", "wr-prod-102", "wr-prod-103"],
      usedInCategories: ["forceps"],
    },
    {
      id: "media-plate-03",
      filename: "wrangler-bone-chisel-lambotte-osteotome.webp",
      url: "/catalog/specimens/bone-chisel-lambotte.webp",
      title: "Lambotte Osteotome 240mm Stainless Steel Plate",
      altText: "Lambotte bone chisel osteotome with calibrated centimeter graduated scale",
      assetType: "specimen_plate",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 87040, // ~85 KB
      mimeType: "image/webp",
      uploadedAt: "2026-10-06T12:45:00Z",
      usedInProductIds: ["wr-prod-501"],
      usedInCategories: ["chisel-osteotome"],
    },
    {
      id: "media-unassigned-01",
      filename: "raw-shoot-batch-micro-curette-sample.jpg",
      url: "/catalog/staging/raw-micro-curette.jpg",
      title: "Staging Shoot: Micro Curette Oval Cup 3mm",
      altText: "", // Intentionally blank to test Alt-Text enforcement
      assetType: "specimen_plate",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 204800, // ~200 KB
      mimeType: "image/jpeg",
      uploadedAt: "2026-10-08T18:00:00Z",
      usedInProductIds: [],
      usedInCategories: [],
    },
    {
      id: "media-unassigned-02",
      filename: "staging-tialn-coating-black-shears.png",
      url: "/catalog/staging/tialn-coated-shears.png",
      title: "Non-Stick Titanium Aluminum Nitride Shears Prototype",
      altText: "", // Intentionally blank for a11y warning test
      assetType: "profile_action",
      width: 1200,
      height: 1500,
      aspectRatio: "4:5",
      sizeBytes: 174080, // ~170 KB
      mimeType: "image/png",
      uploadedAt: "2026-10-09T09:20:00Z",
      usedInProductIds: [],
      usedInCategories: [],
    },
  ];

  // Enrich initial specimen plates with active catalog product bindings (leave unassigned staging files untouched)
  if (products.length > 0) {
    const bindableAssets = assets.filter((a) => !a.id.startsWith("media-unassigned-"));
    if (bindableAssets.length > 0) {
      products.slice(0, 8).forEach((p, idx) => {
        const targetAsset = bindableAssets[idx % bindableAssets.length];
        if (targetAsset && !targetAsset.usedInProductIds.includes(p.id)) {
          targetAsset.usedInProductIds.push(p.id);
        }
      });
    }
  }

  return assets;
}

export function loadMediaFromStorage(): MediaAsset[] {
  if (typeof window === "undefined") {
    return createInitialMediaAssets();
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_MEDIA_STORAGE_KEY);
    if (!stored) {
      const initial = createInitialMediaAssets();
      window.localStorage.setItem(ADMIN_MEDIA_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored) as MediaAsset[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load media assets from storage", err);
  }
  return createInitialMediaAssets();
}

export function saveMediaToStorage(assets: MediaAsset[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_MEDIA_STORAGE_KEY, JSON.stringify(assets));
  } catch (err) {
    console.error("Failed to save media assets to storage", err);
  }
}

export interface MediaMetrics {
  totalAssets: number;
  totalSizeBytes: number;
  totalFormattedSize: string;
  missingAltCount: number;
  usedAssetsCount: number;
  unassignedCount: number;
  utilizationRate: number; // percentage (0 - 100)
}

export interface DeleteResult {
  success: boolean;
  blockedByUsage: boolean;
  dependentProductIds: string[];
}

export interface UseAdminMediaStoreReturn {
  assets: MediaAsset[];
  metrics: MediaMetrics;
  addAsset: (asset: Omit<MediaAsset, "id" | "uploadedAt">) => MediaAsset;
  updateAsset: (id: string, updates: Partial<MediaAsset>) => void;
  deleteAsset: (id: string, force?: boolean) => DeleteResult;
  checkAssetUsage: (id: string) => { isUsed: boolean; productIds: string[]; categories: string[] };
  resetMediaLibrary: () => void;
}

export function useAdminMediaStore(): UseAdminMediaStoreReturn {
  const [assets, setAssets] = useState<MediaAsset[]>(loadMediaFromStorage);

  const persist = useCallback((updated: MediaAsset[]) => {
    setAssets(updated);
    saveMediaToStorage(updated);
  }, []);

  const metrics = useMemo<MediaMetrics>(() => {
    const totalAssets = assets.length;
    const totalSizeBytes = assets.reduce((sum, a) => sum + a.sizeBytes, 0);
    const missingAltCount = assets.filter((a) => !a.altText.trim()).length;
    const usedAssetsCount = assets.filter(
      (a) => a.usedInProductIds.length > 0 || a.usedInCategories.length > 0
    ).length;
    const unassignedCount = totalAssets - usedAssetsCount;
    const utilizationRate =
      totalAssets > 0 ? Math.round((usedAssetsCount / totalAssets) * 100) : 0;

    return {
      totalAssets,
      totalSizeBytes,
      totalFormattedSize: formatBytes(totalSizeBytes),
      missingAltCount,
      usedAssetsCount,
      unassignedCount,
      utilizationRate,
    };
  }, [assets]);

  const addAsset = useCallback(
    (assetData: Omit<MediaAsset, "id" | "uploadedAt">): MediaAsset => {
      const newAsset: MediaAsset = {
        ...assetData,
        id: `media-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        uploadedAt: new Date().toISOString(),
      };
      const updated = [newAsset, ...assets];
      persist(updated);
      return newAsset;
    },
    [assets, persist]
  );

  const updateAsset = useCallback(
    (id: string, updates: Partial<MediaAsset>) => {
      persist(
        assets.map((a) => (a.id === id ? { ...a, ...updates } : a))
      );
    },
    [assets, persist]
  );

  const checkAssetUsage = useCallback(
    (id: string) => {
      const asset = assets.find((a) => a.id === id);
      if (!asset) {
        return { isUsed: false, productIds: [], categories: [] };
      }
      const isUsed =
        asset.usedInProductIds.length > 0 || asset.usedInCategories.length > 0;
      return {
        isUsed,
        productIds: asset.usedInProductIds,
        categories: asset.usedInCategories,
      };
    },
    [assets]
  );

  const deleteAsset = useCallback(
    (id: string, force = false): DeleteResult => {
      const target = assets.find((a) => a.id === id);
      if (!target) {
        return { success: false, blockedByUsage: false, dependentProductIds: [] };
      }

      // Safeguard check: If in use and not forced, reject deletion
      if (
        (target.usedInProductIds.length > 0 || target.usedInCategories.length > 0) &&
        !force
      ) {
        return {
          success: false,
          blockedByUsage: true,
          dependentProductIds: target.usedInProductIds,
        };
      }

      persist(assets.filter((a) => a.id !== id));
      return {
        success: true,
        blockedByUsage: false,
        dependentProductIds: target.usedInProductIds,
      };
    },
    [assets, persist]
  );

  const resetMediaLibrary = useCallback(() => {
    const initial = createInitialMediaAssets();
    persist(initial);
  }, [persist]);

  return {
    assets,
    metrics,
    addAsset,
    updateAsset,
    deleteAsset,
    checkAssetUsage,
    resetMediaLibrary,
  };
}
