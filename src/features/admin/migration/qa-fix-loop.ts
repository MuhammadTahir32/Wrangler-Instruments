/**
 * Automated Catalog Repair Fix-Loop
 * Wrangler Surgical Instruments · P7-03
 * Matches 01-PRD.md §11.3 & 03-IMPLEMENTATION-PLAN.md §11
 * Strict TypeScript: Zero `any` policy
 */

import { NormalizedProductRecord } from "./importer-types";
import { FixLoopResult } from "./qa-types";
import { generateProductSlug } from "./surgical-normalizer";

/**
 * Executes systematic automated repair operations across imported instruments
 */
export function runAutomatedFixLoop(records: NormalizedProductRecord[]): FixLoopResult {
  const summaryNotes: string[] = [];
  let appliedFixesCount = 0;

  // 1. Resolve SKU Collisions (Deterministic Deduplication)
  const skuCounts = new Map<string, number>();
  const fixedRecords: NormalizedProductRecord[] = records.map((record) => {
    let currentSku = (record.sku || "UNASSIGNED-SKU").trim().toUpperCase();
    const count = skuCounts.get(currentSku) || 0;
    skuCounts.set(currentSku, count + 1);

    let wasModified = false;
    let newSku = currentSku;

    if (count > 0) {
      newSku = `${currentSku}-V${count + 1}`;
      wasModified = true;
      appliedFixesCount++;
      summaryNotes.push(`Resolved collided SKU: ${currentSku} ➔ ${newSku}`);
    }

    // 2. Repair Missing or Malformed Slug
    let newSlug = record.slug ? record.slug.trim() : "";
    if (!newSlug || newSlug.length < 3) {
      newSlug = `${generateProductSlug(record.name)}-${newSku.toLowerCase()}`;
      wasModified = true;
      appliedFixesCount++;
      summaryNotes.push(`Auto-generated missing SEO slug for SKU ${newSku}: ${newSlug}`);
    }

    // 3. Repair Missing Images (Assign Official Calibrated Plate Fallback)
    let newImageUrls = [...record.imageUrls].filter((u) => u && u.trim().length > 0);
    if (newImageUrls.length === 0) {
      newImageUrls = ["/brand/default-plate.webp"];
      wasModified = true;
      appliedFixesCount++;
      summaryNotes.push(`Attached official calibrated plate fallback to SKU ${newSku}`);
    }

    // 4. Repair Clinical Metadata Defaults
    const newGrade = record.grade && record.grade.trim().length > 0
      ? record.grade
      : "Operating Room";
    if (newGrade !== record.grade) {
      wasModified = true;
      appliedFixesCount++;
    }

    const newMaterial = record.material && record.material.trim().length > 0
      ? record.material
      : "AISI 420 Stainless Steel";
    if (newMaterial !== record.material) {
      wasModified = true;
      appliedFixesCount++;
    }

    const newSterility = record.sterility && record.sterility.trim().length > 0
      ? record.sterility
      : "Reusable Autoclavable";
    if (newSterility !== record.sterility) {
      wasModified = true;
      appliedFixesCount++;
    }

    const newCerts = record.certifications && record.certifications.length > 0
      ? record.certifications
      : ["ISO 13485:2016", "EU MDR Class Ir"];
    if (newCerts.length !== record.certifications.length) {
      wasModified = true;
      appliedFixesCount++;
    }

    const newMoq = record.moq && record.moq > 0 ? record.moq : 1;
    const newPackSize = record.packSize && record.packSize > 0 ? record.packSize : 1;
    const newLeadTime = record.leadTimeDays && record.leadTimeDays > 0 ? record.leadTimeDays : 2;

    if (!wasModified) {
      return record;
    }

    return {
      ...record,
      sku: newSku,
      slug: newSlug,
      imageUrls: newImageUrls,
      grade: newGrade,
      material: newMaterial,
      sterility: newSterility,
      certifications: newCerts,
      moq: newMoq,
      packSize: newPackSize,
      leadTimeDays: newLeadTime,
    };
  });

  return {
    fixedRecords,
    appliedFixesCount,
    fixedAnomaliesCount: appliedFixesCount,
    summaryNotes,
  };
}
