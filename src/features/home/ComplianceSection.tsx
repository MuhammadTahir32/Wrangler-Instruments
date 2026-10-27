import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CertTag, Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export const VERIFIABLE_CERTIFICATES = [
  {
    name: "ISO 13485:2016 Medical Quality",
    authority: "TÜV SÜD Product Service",
    certificateNumber: "MD-782910-PK",
    validUntil: "2027-11",
    status: "active" as const,
    region: "GLOBAL",
    scope:
      "Design, drop forging, precision machining, nitric passivation, cleanroom packaging and distribution of manual reusable and sterile single-use surgical instruments.",
    deviceClasses: ["Class I", "Class Ir", "Class Is", "Class IIa"],
    documentUrl: "/certificates/iso-13485-2016.pdf",
  },
  {
    name: "CE MDR (EU 2017/745) Class Ir / Is",
    authority: "BSI Notified Body (2797)",
    certificateNumber: "CE-MDR-004128",
    validUntil: "2028-05",
    status: "active" as const,
    region: "EU",
    scope:
      "Reusable surgical instruments including scissors, hemostatic forceps, needle holders, retractors, and sterile SUSI instruments compliant with European Regulation (EU) 2017/745.",
    deviceClasses: ["Class I Reusable", "Class Ir", "Class Is Sterile"],
    documentUrl: "/certificates/ce-mdr-certificate.pdf",
  },
  {
    name: "UKCA Medical Devices Regulations 2002",
    authority: "SGS United Kingdom (0120)",
    certificateNumber: "UKCA-9921-X",
    validUntil: "2027-09",
    status: "active" as const,
    region: "UK",
    scope:
      "General and cardiovascular manual surgical hand instruments conformant with the UK Medical Device Regulations 2002 (SI 2002 No 618) for supply to NHS Trusts.",
    deviceClasses: ["Class I Manual Surgical", "Class IIa Active"],
    documentUrl: "/certificates/ukca-declaration.pdf",
  },
  {
    name: "US FDA Establishment Registration",
    authority: "FDA CDRH Division",
    certificateNumber: "REG-3008912450",
    validUntil: "2026-12",
    status: "active" as const,
    region: "US",
    scope:
      "Foreign Manufacturer Establishment Registration and medical device listing for manual surgical cutting, clamping, and grasping instruments under 21 CFR 878.4800.",
    deviceClasses: ["Class I (510k Exempt)", "21 CFR 878.4800"],
    documentUrl: "/certificates/fda-device-listing.pdf",
  },
  {
    name: "ISO 14001:2015 Environmental Management",
    authority: "Bureau Veritas Certification",
    certificateNumber: "ENV-55201",
    validUntil: "2027-04",
    status: "active" as const,
    region: "GLOBAL",
    scope:
      "Environmental management of surgical forge floor operations, closed-loop chemical passivation effluent neutralization, and emission controls in Sambrial, Sialkot.",
    deviceClasses: ["Environmental Facility Standard", "Zero Effluent Neutralization"],
    documentUrl: "/certificates/iso-14001-environmental.pdf",
  },
  {
    name: "EC REP European Authorized Representative",
    authority: "Emergo Europe BV (Netherlands)",
    certificateNumber: "NL-AR-0001-88",
    validUntil: "2028-01",
    status: "active" as const,
    region: "EU",
    scope:
      "Designated European Authorized Representative mandate satisfying Article 11 of EU MDR 2017/745 for CE-marked medical devices exported into the European Economic Area.",
    deviceClasses: ["EU MDR Legal Representation", "Article 11 Mandate"],
    documentUrl: "/certificates/ec-rep-agreement.pdf",
  },
];

/**
 * Section 04: Evidence & Trust — Verifiable Certificates Wall (P8-03)
 * 6 verifiable regulatory credentials with 3D flip card inspection, audited scope disclosure,
 * pulsing compliance beacon, and direct PDF download links.
 */
export function ComplianceSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="compliance"
      surface="sunken"
      indexNumber="04 / 09"
      className="min-h-0 lg:h-[96svh] lg:min-h-[96svh]"
      topClassName="pt-14 sm:pt-18 lg:pt-24"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="04" variant="petrol">
            VERIFIABLE REGULATORY REGISTRATIONS
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs font-mono text-[var(--text-muted)] w-full py-1">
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
      <div className="space-y-3.5 lg:space-y-4">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-1.5 sm:space-y-2 mt-2 sm:mt-3">
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Audited Quality, Documented by Law.
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
              Healthcare procurement mandates concrete verification. Our surgical manufacturing facility in Sialkot operates under strict third-party audited quality control systems. Click or tap any card to inspect audited scope.
            </p>
          </div>
        </Reveal>

        {/* 3x2 Grid of Regulatory Badge Cards with 60ms Stagger */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5">
          {VERIFIABLE_CERTIFICATES.map((cert, idx) => (
            <Reveal key={cert.certificateNumber} variant="up" delay={0.15 + (idx % 3) * 0.06} className="h-full">
              <CertTag
                name={cert.name}
                authority={cert.authority}
                certificateNumber={cert.certificateNumber}
                validUntil={cert.validUntil}
                status={cert.status}
                region={cert.region}
                scope={cert.scope}
                deviceClasses={cert.deviceClasses}
                documentUrl={cert.documentUrl}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </SectionFrame>
  );
}
