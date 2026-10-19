/**
 * Domain, DNS & Email Authentication Types
 * Wrangler Surgical Instruments · P11-02
 * Strict TypeScript: Zero `any` policy
 */

export type DnsRecordType = "A" | "AAAA" | "CNAME" | "TXT" | "MX" | "CAA";

export interface CloudflareDnsRecord {
  id: string;
  type: DnsRecordType;
  name: string;
  content: string;
  ttl: number; // 1 = Auto, or seconds (e.g., 300, 3600)
  proxied: boolean;
  priority?: number;
  purpose: "web_routing" | "ssl_validation" | "email_auth" | "mail_routing" | "certificate_authority";
  comment: string;
}

export interface SslTlsSecurityPolicy {
  sslMode: "full_strict" | "strict" | "full" | "flexible";
  minTlsVersion: "1.3" | "1.2";
  hstsEnabled: boolean;
  hstsMaxAge: number; // in seconds (31536000 = 1 year)
  hstsIncludeSubdomains: boolean;
  hstsPreload: boolean;
  alwaysUseHttps: boolean;
  automaticHttpsRewrites: boolean;
  opportunisticEncryption: boolean;
  tls13EarlyData: boolean;
}

export interface CanonicalRoutingRule {
  sourceHost: string;
  targetHost: string;
  statusCode: 301 | 308;
  preservePath: boolean;
  preserveQuery: boolean;
  description: string;
}

export interface DomainZoneTopology {
  apexDomain: string;
  productionHosts: string[];
  stagingHosts: string[];
  canonicalApex: string;
  sslPolicy: SslTlsSecurityPolicy;
  routingRules: CanonicalRoutingRule[];
  dnsRecords: CloudflareDnsRecord[];
}

export interface SpfRecordAudit {
  raw: string;
  isValid: boolean;
  version: string;
  mechanisms: string[];
  qualifier: string;
  dnsLookupsCount: number;
  warnings: string[];
  errors: string[];
}

export interface DkimRecordAudit {
  raw: string;
  selector: string;
  isValid: boolean;
  keyType: string;
  keyLengthBits: number;
  hasPublicKey: boolean;
  warnings: string[];
  errors: string[];
}

export interface DmarcRecordAudit {
  raw: string;
  isValid: boolean;
  policy: "reject" | "quarantine" | "none" | "invalid";
  subdomainPolicy?: "reject" | "quarantine" | "none";
  reportingUri?: string;
  forensicUri?: string;
  percentage: number;
  alignmentDkim: "r" | "s";
  alignmentSpf: "r" | "s";
  warnings: string[];
  errors: string[];
}

export interface EmailDeliverabilityAuditReport {
  domain: string;
  evaluatedAt: string;
  isReadyForProduction: boolean;
  overallScore: number; // 0 to 100
  spf: SpfRecordAudit;
  dkimPrimary: DkimRecordAudit;
  dkimSecondary: DkimRecordAudit;
  dmarc: DmarcRecordAudit;
  customMailFromMx: {
    hostname: string;
    target: string;
    priority: number;
    isValid: boolean;
  };
  recommendations: string[];
}
