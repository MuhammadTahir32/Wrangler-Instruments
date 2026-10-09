/**
 * Admin Media Library Store Unit Tests
 * Wrangler Surgical Instruments · P6-05
 */

import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import {
  useAdminMediaStore,
  createInitialMediaAssets,
  formatBytes,
  ADMIN_MEDIA_STORAGE_KEY,
} from "@/features/admin/media/admin-media-store";

describe("Admin Media Library Store (P6-05)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("initializes with authentic specimen plates and computes audit metrics", () => {
    const initial = createInitialMediaAssets();
    expect(initial.length).toBeGreaterThanOrEqual(8);

    const { result } = renderHook(() => useAdminMediaStore());
    expect(result.current.assets.length).toBeGreaterThanOrEqual(8);

    const metrics = result.current.metrics;
    expect(metrics.totalAssets).toBe(result.current.assets.length);
    expect(metrics.totalSizeBytes).toBeGreaterThan(0);
    expect(metrics.totalFormattedSize).toMatch(/KB|MB/);
    expect(metrics.missingAltCount).toBeGreaterThanOrEqual(1);
    expect(metrics.usedAssetsCount).toBeGreaterThan(0);
  });

  it("formats byte sizes accurately across B, KB, MB, GB", () => {
    expect(formatBytes(0)).toBe("0 B");
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(1024)).toBe("1 KB");
    expect(formatBytes(1048576)).toBe("1 MB");
    expect(formatBytes(1073741824)).toBe("1 GB");
  });

  it("adds newly ingested assets with 4:5 calibration metadata and persists", () => {
    const { result } = renderHook(() => useAdminMediaStore());
    const initialCount = result.current.assets.length;

    act(() => {
      result.current.addAsset({
        filename: "test-iris-scissors-curved.webp",
        url: "/catalog/specimens/test-iris-scissors.webp",
        title: "Iris Micro-Scissors 115mm Curved Specimen Plate",
        altText: "Iris micro-scissors 115mm curved with fine tips on Steel-50 canvas",
        assetType: "specimen_plate",
        width: 1200,
        height: 1500,
        aspectRatio: "4:5",
        sizeBytes: 81920,
        mimeType: "image/webp",
        usedInProductIds: ["wr-prod-204"],
        usedInCategories: ["scissors-shears"],
      });
    });

    expect(result.current.assets.length).toBe(initialCount + 1);
    const added = result.current.assets[0];
    expect(added?.filename).toBe("test-iris-scissors-curved.webp");
    expect(added?.aspectRatio).toBe("4:5");

    // Verify storage persistence
    const stored = JSON.parse(
      localStorage.getItem(ADMIN_MEDIA_STORAGE_KEY) || "[]"
    );
    expect(stored.some((a: { filename: string }) => a.filename === "test-iris-scissors-curved.webp")).toBe(true);
  });

  it("updates clinical alt text and improves compliance metrics", () => {
    const { result } = renderHook(() => useAdminMediaStore());
    const missingAltAsset = result.current.assets.find((a) => !a.altText.trim());
    expect(missingAltAsset).toBeDefined();

    if (missingAltAsset) {
      const priorMissingCount = result.current.metrics.missingAltCount;

      act(() => {
        result.current.updateAsset(missingAltAsset.id, {
          altText: "Calibrated micro-curette oval cup with millimeter graduations",
        });
      });

      const updated = result.current.assets.find((a) => a.id === missingAltAsset.id);
      expect(updated?.altText).toBe("Calibrated micro-curette oval cup with millimeter graduations");
      expect(result.current.metrics.missingAltCount).toBe(priorMissingCount - 1);
    }
  });

  it("safeguards active catalog assets from accidental deletion", () => {
    const { result } = renderHook(() => useAdminMediaStore());
    const activeAsset = result.current.assets.find(
      (a) => a.usedInProductIds.length > 0
    );
    expect(activeAsset).toBeDefined();

    if (activeAsset) {
      let deleteAttempt;
      act(() => {
        deleteAttempt = result.current.deleteAsset(activeAsset.id, false);
      });

      // Should be blocked by usage safeguard
      expect(deleteAttempt?.success).toBe(false);
      expect(deleteAttempt?.blockedByUsage).toBe(true);
      expect(deleteAttempt?.dependentProductIds.length).toBeGreaterThan(0);

      // Verify asset was not removed
      expect(result.current.assets.some((a) => a.id === activeAsset.id)).toBe(true);

      // Force delete should override safeguard
      let forceDeleteAttempt;
      act(() => {
        forceDeleteAttempt = result.current.deleteAsset(activeAsset.id, true);
      });

      expect(forceDeleteAttempt?.success).toBe(true);
      expect(result.current.assets.some((a) => a.id === activeAsset.id)).toBe(false);
    }
  });

  it("allows safe deletion of unassigned media files without force flag", () => {
    const { result } = renderHook(() => useAdminMediaStore());
    const unassignedAsset = result.current.assets.find(
      (a) => a.usedInProductIds.length === 0 && a.usedInCategories.length === 0
    );
    expect(unassignedAsset).toBeDefined();

    if (unassignedAsset) {
      let deleteAttempt;
      act(() => {
        deleteAttempt = result.current.deleteAsset(unassignedAsset.id, false);
      });

      expect(deleteAttempt?.success).toBe(true);
      expect(deleteAttempt?.blockedByUsage).toBe(false);
      expect(result.current.assets.some((a) => a.id === unassignedAsset.id)).toBe(false);
    }
  });

  it("resets media library to authentic factory catalog assets", () => {
    const { result } = renderHook(() => useAdminMediaStore());

    act(() => {
      result.current.addAsset({
        filename: "temporary-throwaway.webp",
        url: "/tmp/throwaway.webp",
        title: "Temporary Throwaway",
        altText: "Temp",
        assetType: "specimen_plate",
        width: 1200,
        height: 1500,
        aspectRatio: "4:5",
        sizeBytes: 1000,
        mimeType: "image/webp",
        usedInProductIds: [],
        usedInCategories: [],
      });
    });

    expect(
      result.current.assets.some((a) => a.filename === "temporary-throwaway.webp")
    ).toBe(true);

    act(() => {
      result.current.resetMediaLibrary();
    });

    expect(
      result.current.assets.some((a) => a.filename === "temporary-throwaway.webp")
    ).toBe(false);
  });
});
