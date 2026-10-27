/**
 * Wrangler Surgical Instruments — Production Backup Policy & Standards (P11-05)
 * Defines RPO/RTO SLAs, continuous PITR archiving, scheduled export lifecycles,
 * and storage bucket synchronization parameters.
 */

import type { BackupPolicyConfig, PitrConfig } from "./types";

/**
 * Official Production Backup & Disaster Recovery Policy Specification
 * Adheres strictly to:
 * - 01-PRD.md §15.5: Supabase PITR + weekly exports + encrypted offsite storage
 * - 03-IMPLEMENTATION-PLAN.md §16: Backups/PITR enabled, restore drill performed
 * - ISO 13485:2016 §4.2.5 & FDA 21 CFR 820.180: 7-year audit retention
 */
export const PRODUCTION_BACKUP_POLICY: BackupPolicyConfig = {
  // RPO (Recovery Point Objective): Max 5 minutes of data loss via continuous WAL archiving
  rpoMinutesSla: 5,

  // RTO (Recovery Time Objective): Max 15 minutes to fully restore database service
  rtoMinutesSla: 15,

  // Point-in-Time Recovery Specification
  pitr: {
    enabled: true,
    walArchivingIntervalSeconds: 60,
    retentionDays: 7, // 7 continuous days for Supabase Pro tier (30 days for Enterprise)
    earliestRecoveryTime: "2026-10-21T00:00:00.000Z",
    walStorageDestination: "s3://wrangler-db-wal-archives-eu-central-1/",
  },

  // Automated Scheduled Logical & Cold Exports
  exports: {
    format: "custom",
    compression: "zstd",
    dailySnapshotCron: "0 2 * * *", // Every day at 02:00 UTC
    weeklySnapshotCron: "0 3 * * 0", // Every Sunday at 03:00 UTC
    dailyRetentionDays: 30, // 30 daily rolling snapshots
    weeklyRetentionWeeks: 52, // 52 weekly rolling snapshots (1 full year)
    complianceRetentionYears: 7, // 7 years for surgical medical device manufacturing records
    encryption: "AES-256-GCM",
  },

  // Unstructured Storage Buckets Synchronization (Media & Documents)
  storage: {
    buckets: [
      "specimen-images", // Surgical instrument photography plates (4:5 DIN)
      "ifu-documents", // Clinical Instructions for Use (IFU) & Technical Data Sheets
      "quote-dossiers", // Hospital proforma quotation PDF dossiers
    ],
    syncMode: "versioned",
    softDeleteRetentionDays: 30, // 30-day soft deletion grace period against accidental purge
  },

  // Offsite Geographical Redundancy
  offsiteReplication: {
    enabled: true,
    primaryRegion: "eu-central-1", // Frankfurt primary database cluster
    secondaryRegion: "eu-west-2", // London geographically isolated disaster recovery vault
  },
};

/**
 * Validates a backup policy against corporate SLAs and compliance rules.
 */
export function validateBackupPolicy(policy: BackupPolicyConfig = PRODUCTION_BACKUP_POLICY): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (policy.rpoMinutesSla > 5) {
    errors.push(`RPO SLA of ${policy.rpoMinutesSla}m exceeds corporate maximum of 5 minutes.`);
  }

  if (policy.rtoMinutesSla > 15) {
    errors.push(`RTO SLA of ${policy.rtoMinutesSla}m exceeds corporate maximum of 15 minutes.`);
  }

  if (!policy.pitr.enabled) {
    errors.push("Point-in-Time Recovery (PITR) must be enabled in production.");
  }

  if (policy.pitr.retentionDays < 7) {
    errors.push(`PITR retention of ${policy.pitr.retentionDays} days is below the 7-day minimum.`);
  }

  if (policy.exports.complianceRetentionYears < 7) {
    errors.push(
      `Compliance retention of ${policy.exports.complianceRetentionYears} years violates ISO 13485 / FDA 21 CFR 820.`,
    );
  }

  if (policy.exports.encryption !== "AES-256-GCM") {
    errors.push(`Encryption standard ${policy.exports.encryption} is not compliant with AES-256-GCM requirement.`);
  }

  if (!policy.offsiteReplication.enabled) {
    errors.push("Offsite multi-region disaster recovery replication must be enabled.");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Resolves a point-in-time recovery target timestamp, verifying it falls within the active window.
 */
export function resolvePitrTargetTime(
  targetTimestampIso: string,
  nowIso: string = new Date().toISOString(),
  pitrConfig: PitrConfig = PRODUCTION_BACKUP_POLICY.pitr,
): { isRecoverable: boolean; reason?: string } {
  const targetTime = new Date(targetTimestampIso).getTime();
  const currentTime = new Date(nowIso).getTime();
  const retentionWindowMs = pitrConfig.retentionDays * 24 * 60 * 60 * 1000;
  const earliestAvailable = currentTime - retentionWindowMs;

  if (isNaN(targetTime)) {
    return { isRecoverable: false, reason: "Target timestamp is not a valid ISO 8601 string." };
  }

  if (targetTime > currentTime) {
    return { isRecoverable: false, reason: "Target timestamp is in the future." };
  }

  if (targetTime < earliestAvailable) {
    return {
      isRecoverable: false,
      reason: `Target timestamp is older than the ${pitrConfig.retentionDays}-day retention window.`,
    };
  }

  return { isRecoverable: true };
}
