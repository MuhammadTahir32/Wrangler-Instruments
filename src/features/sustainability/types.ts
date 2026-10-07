export interface EnvironmentalPillar {
  id: string;
  code: string; // e.g. "ENV-01"
  title: string;
  subtitle: string;
  metric: string;
  metricLabel: string;
  description: string;
  practices: string[];
}

export interface CsrAuditStandard {
  standard: string;
  organization: string;
  verificationScope: string;
  status: "Verified Active" | "Annual Re-certification";
}

export interface CommunityOutreachMetric {
  title: string;
  metric: string;
  description: string;
  partnerOrganization: string;
}
