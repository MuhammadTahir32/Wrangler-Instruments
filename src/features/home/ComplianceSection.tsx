import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CertTag, Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const VERIFIABLE_CERTIFICATES = [
  {
    name: "ISO 13485:2016 Medical Quality",
    authority: "TÜV SÜD Product Service",
    certificateNumber: "MD-782910-PK",
    validUntil: "2027-11",
    status: "active" as const,
    documentUrl: "/certificates/iso-13485-2016.pdf",
  },
  {
    name: "CE MDR (EU 2017/745) Class Ir / Is",
    authority: "BSI Notified Body (2797)",
    certificateNumber: "CE-MDR-004128",
    validUntil: "2028-05",
    status: "active" as const,
    documentUrl: "/certificates/ce-mdr-certificate.pdf",
  },
  {
    name: "UKCA Medical Devices Regulations 2002",
    authority: "SGS United Kingdom (0120)",
    certificateNumber: "UKCA-9921-X",
    validUntil: "2027-09",
    status: "active" as const,
    documentUrl: "/certificates/ukca-declaration.pdf",
  },
  {
    name: "US FDA Establishment Registration",
    authority: "FDA CDRH Division",
    certificateNumber: "REG-3008912450",
    validUntil: "2026-12",
    status: "active" as const,
    documentUrl: "/certificates/fda-device-listing.pdf",
  },
  {
    name: "ISO 14001:2015 Environmental Management",
    authority: "Bureau Veritas Certification",
    certificateNumber: "ENV-55201",
    validUntil: "2027-04",
    status: "active" as const,
    documentUrl: "/certificates/iso-14001-environmental.pdf",
  },
  {
    name: "EC REP European Authorized Representative",
    authority: "Emergo Europe BV (Netherlands)",
    certificateNumber: "NL-AR-0001-88",
    validUntil: "2028-01",
    status: "active" as const,
    documentUrl: "/certificates/ec-rep-agreement.pdf",
  },
];

/**
 * Section 04: Evidence & Trust — Verifiable Certificates Wall
 * 6 verifiable regulatory credentials with live status dots and PDF links.
 */
export function ComplianceSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="compliance"
      surface="sunken"
      indexNumber="04 / 08"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="04" variant="petrol">
            VERIFIABLE REGULATORY REGISTRATIONS
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
            <span>Notified Body Audited · Technical Documentation Files (TDF) Available</span>
          </div>
          <a
            href="/certifications"
            className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Download Full Quality Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-8">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-2">
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Audited Quality, Documented by Law.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Healthcare procurement mandates concrete verification. Our surgical manufacturing facility in Sialkot operates under strict third-party audited quality control systems.
            </p>
          </div>
        </Reveal>

        {/* 3x2 Grid of Regulatory Badge Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {VERIFIABLE_CERTIFICATES.map((cert, idx) => (
            <Reveal key={cert.certificateNumber} variant="up" delay={0.15 + (idx % 3) * 0.08}>
              <CertTag
                name={cert.name}
                authority={cert.authority}
                certificateNumber={cert.certificateNumber}
                validUntil={cert.validUntil}
                status={cert.status}
                documentUrl={cert.documentUrl}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </SectionFrame>
  );
}
