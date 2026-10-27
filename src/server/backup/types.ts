/**
 * Wrangler Surgical Instruments — Database Backup & Disaster Recovery Types (P11-05)
 * Matches 01-PRD.md §15.5, 03-IMPLEMENTATION-PLAN.md §15–16, and 04-ROADMAP.md §P11-05.
 */

export type DeploymentEnvironment = "development" | "staging" | "production";

export type BackupFrequency = "continuous_pitr" | "daily" | "weekly" | "monthly";

export type EncryptionAlgorithm = "AES-256-GCM" | "AES-256-CBC";

export interface PitrConfig {
  /** Continuous Write-Ahead Log (WAL) archiving active */
  enabled: boolean;
  /** Continuous WAL interval in seconds (default 60s) */
  walArchivingIntervalSeconds: number;
  /** Retention duration in days (7 days Pro tier, 30 days Enterprise) */
  retentionDays: number;
  /** Earliest restorable timestamp in ISO 8601 */
  earliestRecoveryTime: string;
  /** Target storage destination for WAL segments */
  walStorageDestination: string;
}

export interface ScheduledExportConfig {
  /** Export file format */
  format: "custom" | "plain_sql" | "directory";
  /** Compression algorithm */
  compression: "zstd" | "gzip";
  /** Cron expression for daily logical backups */
  dailySnapshotCron: string;
  /** Cron expression for weekly cold backups */
  weeklySnapshotCron: string;
  /** Days to retain daily snapshots (default: 30) */
  dailyRetentionDays: number;
  /** Weeks to retain weekly snapshots (default: 52) */
  weeklyRetentionWeeks: number;
  /** Years to retain regulatory compliance archives for ISO 13485 / FDA 21 CFR 820 */
  complianceRetentionYears: number;
  /** Encryption algorithm applied to cold backups */
  encryption: EncryptionAlgorithm;
}

export interface StorageBucketBackupConfig {
  /** Buckets included in disaster recovery sync */
  buckets: string[];
  /** Sync mode across primary and secondary storage */
  syncMode: "bidirectional" | "versioned";
  /** Soft-delete retention window in days to prevent catastrophic data loss */
  softDeleteRetentionDays: number;
}

export interface BackupPolicyConfig {
  /** Maximum allowable data loss in minutes (RPO <= 5m) */
  rpoMinutesSla: number;
  /** Maximum allowable downtime to restore in minutes (RTO <= 15m) */
  rtoMinutesSla: number;
  /** Point-In-Time Recovery parameters */
  pitr: PitrConfig;
  /** Automated scheduled exports */
  exports: ScheduledExportConfig;
  /** Media & documents storage bucket disaster recovery */
  storage: StorageBucketBackupConfig;
  /** Offsite geographical multi-region replication */
  offsiteReplication: {
    enabled: boolean;
    primaryRegion: string;
    secondaryRegion: string;
  };
}

export interface TableBackupMetadata {
  rowCount: number;
  sha256Checksum: string;
  foreignKeyReferences: string[];
  containsPii: boolean;
}

export interface BackupManifest {
  manifestVersion: "1.0.0";
  backupId: string;
  sourceEnvironment: DeploymentEnvironment;
  createdAt: string;
  schemaVersion: string;
  sha256OverallChecksum: string;
  totalTables: number;
  totalRows: number;
  estimatedSizeBytes: number;
  tables: Record<string, TableBackupMetadata>;
}

export interface StagingSanitizationSummary {
  sanitizedEmailsCount: number;
  maskedPhonesCount: number;
  maskedAddressesCount: number;
  clearedTokensCount: number;
  neutralizedOutboxMailsCount: number;
  scrubbedInternalNotesCount: number;
}

export interface EntityVerificationResult {
  table: string;
  sourceRows: number;
  restoredRows: number;
  isMatched: boolean;
  foreignKeysValid: boolean;
  sequenceSynced: boolean;
}

export interface RestoreDrillStepResult {
  step: string;
  status: "PASS" | "FAIL" | "SKIPPED";
  durationMs: number;
  message: string;
}

export interface RestoreDrillOptions {
  manifest: BackupManifest;
  targetEnvironment: DeploymentEnvironment;
  dryRun?: boolean;
  sanitizePii?: boolean;
  emergencyProductionOverride?: boolean;
}

export interface RestoreDrillReport {
  drillId: string;
  executedAt: string;
  sourceBackupId: string;
  targetEnvironment: DeploymentEnvironment;
  status: "PASS" | "FAIL";
  rtoSlaMinutes: number;
  actualDurationSeconds: number;
  withinRtoSla: boolean;
  rpoWindowMinutes: number;
  manifestChecksumVerified: boolean;
  stepResults: RestoreDrillStepResult[];
  entityVerifications: EntityVerificationResult[];
  sanitizationSummary: StagingSanitizationSummary;
  smokeSanityPassed: boolean;
  violations: string[];
}
