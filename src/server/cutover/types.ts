/**
 * Wrangler Surgical Instruments — Production Cutover & Rollback Types (P11-07)
 * Matches 01-PRD.md §15.5, 03-IMPLEMENTATION-PLAN.md §15–16, and 04-ROADMAP.md §P11-07.
 */

export type CutoverMilestoneId =
  | "T_MINUS_48H"
  | "T_MINUS_24H"
  | "T_MINUS_2H"
  | "T_ZERO"
  | "T_PLUS_5M"
  | "T_PLUS_15M"
  | "T_PLUS_72H";

export interface DnsTtlStep {
  phase: "pre_cutover_reduction" | "cutover_active" | "post_stabilization";
  recordName: string;
  recordType: "CNAME" | "A" | "TXT";
  targetTtlSeconds: number;
  description: string;
  isExecuted: boolean;
}

export interface CutoverMilestone {
  id: CutoverMilestoneId;
  timing: string;
  action: string;
  responsibleLead: string;
  verificationCheck: string;
  status: "COMPLETED" | "READY" | "SCHEDULED";
}

export interface RedirectVerificationItem {
  fromPath: string;
  expectedToPath: string;
  actualToPath: string;
  expectedStatus: 301;
  actualStatus: number;
  category: "corporate" | "catalog" | "category" | "retail_deprecation";
  queryPreserved: boolean;
  hopCount: number;
  durationMs: number;
  isPassed: boolean;
}

export interface RollbackPlaybookScenario {
  scenarioId: "ROLLBACK_WORKER_INSTANT" | "ROLLBACK_DNS_FALLBACK" | "ROLLBACK_DATABASE_PITR";
  title: string;
  triggerCondition: string;
  actionCommand: string;
  targetRtoMinutes: number;
  verifiedDryRun: boolean;
  notes: string;
}

export interface CutoverAuditReport {
  auditId: string;
  executedAt: string;
  status: "PASS" | "FAIL";
  cutoverVerdict: "GO_FOR_CUTOVER" | "ABORT_CUTOVER";
  dnsTtlPlan: DnsTtlStep[];
  milestones: CutoverMilestone[];
  redirectAudit: {
    totalChecked: number;
    totalPassed: number;
    maxHops: number;
    averageLatencyMs: number;
    queryPreservationVerified: boolean;
    items: RedirectVerificationItem[];
  };
  rollbackPlaybooks: RollbackPlaybookScenario[];
  violations: string[];
}
