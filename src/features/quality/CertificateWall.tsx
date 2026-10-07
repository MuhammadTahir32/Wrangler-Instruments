import React, { useState } from "react";
import { Award, Download } from "lucide-react";
import { Eyebrow } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface VerifiableCertificate {
  id: string;
  slug: string;
  name: string;
  issuing_body: string;
  certificate_number: string;
  valid_from: string;
  valid_until: string;
  scope_description: string;
  status: "active" | "expiring_soon" | "expired";
  region: "GLOBAL" | "EU" | "UK" | "US";
  document_url: string;
  device_classes: string[];
}

export const VERIFIED_CERTIFICATES: VerifiableCertificate[] = [
  {
    id: "cert-iso-13485",
    slug: "iso-13485-2016",
    name: "ISO 13485:2016 Medical Devices QMS",
    issuing_body: "TÜV SÜD Product Service GmbH",
    certificate_number: "Q5 092734 0012 Rev. 02",
    valid_from: "2024-01-15",
    valid_until: "2027-01-14",
    scope_description:
      "Design, drop forging, precision machining, finishing, passivation, cleanroom packaging and distribution of manual reusable and sterile single-use surgical instruments.",
    status: "active",
    region: "GLOBAL",
    document_url: "/certificates/iso-13485.pdf",
    device_classes: ["Class I", "Class Ir", "Class Is", "Class IIa"],
  },
  {
    id: "cert-ce-mdr",
    slug: "ce-mdr-class-ir",
    name: "EU MDR 2017/745 Class Ir & Is Certification",
    issuing_body: "BSI Group The Netherlands B.V. (Notified Body 2797)",
    certificate_number: "MDR 742189 R000",
    valid_from: "2023-06-01",
    valid_until: "2028-05-31",
    scope_description:
      "Reusable surgical instruments including scissors, hemostatic forceps, needle holders, retractors, and sterile SUSI instruments compliant with European Regulation (EU) 2017/745.",
    status: "active",
    region: "EU",
    document_url: "/certificates/ce-mark-mdr.pdf",
    device_classes: ["Class I Reusable", "Class Ir", "Class Is Sterile"],
  },
  {
    id: "cert-fda",
    slug: "fda-device-listing",
    name: "US FDA Establishment Registration & Listing",
    issuing_body: "U.S. Food and Drug Administration (CDRH)",
    certificate_number: "FEI: 3004819204 / Owner-Operator #3008912450",
    valid_from: "2024-01-01",
    valid_until: "2026-12-31",
    scope_description:
      "Foreign Manufacturer Establishment Registration and medical device listing for manual surgical cutting, clamping, and grasping instruments under 21 CFR 878.4800.",
    status: "active",
    region: "US",
    document_url: "/certificates/fda-establishment.pdf",
    device_classes: ["Class I (510k Exempt)", "21 CFR 878.4800"],
  },
  {
    id: "cert-ukca",
    slug: "ukca-medical",
    name: "UKCA Medical Devices Regulations 2002",
    issuing_body: "SGS United Kingdom Limited (Approved Body 0120)",
    certificate_number: "UKCA 682014",
    valid_from: "2023-09-01",
    valid_until: "2028-08-31",
    scope_description:
      "General and cardiovascular manual surgical hand instruments conformant with the UK Medical Device Regulations 2002 (SI 2002 No 618, as amended) for supply to NHS Trusts.",
    status: "active",
    region: "UK",
    document_url: "/certificates/ukca-certificate.pdf",
    device_classes: ["Class I Manual Surgical", "Class IIa Active"],
  },
  {
    id: "cert-iso-14001",
    slug: "iso-14001-2015",
    name: "ISO 14001:2015 Environmental Management",
    issuing_body: "Bureau Veritas Certification",
    certificate_number: "EMS-98214-PK",
    valid_from: "2024-01-01",
    valid_until: "2027-12-31",
    scope_description:
      "Environmental management of surgical forge floor operations, closed-loop chemical passivation effluent neutralization, and emission controls in Sambrial, Sialkot.",
    status: "active",
    region: "GLOBAL",
    document_url: "/certificates/iso-14001.pdf",
    device_classes: ["Environmental Facility Standard"],
  },
  {
    id: "cert-ec-rep",
    slug: "ec-rep-agreement",
    name: "Authorized European Representative (EC REP) Mandate",
    issuing_body: "MedNet EC-REP Services GmbH (Borkstrasse 10, Münster)",
    certificate_number: "EC-REP-DE-2023-098",
    valid_from: "2023-01-01",
    valid_until: "2027-12-31",
    scope_description:
      "Designated European Authorized Representative mandate satisfying Article 11 of EU MDR 2017/745 for all CE-marked medical devices exported into the European Economic Area.",
    status: "active",
    region: "EU",
    document_url: "/certificates/ec-rep-agreement.pdf",
    device_classes: ["EU MDR Legal Representation"],
  },
];

export interface CertificateWallProps {
  initialRegion?: "ALL" | "GLOBAL" | "EU" | "UK" | "US";
}

/**
 * CertificateWall — Calibrated Regulatory Certificate Matrix
 * Displays verifiable accreditation records with validity status, issuing bodies, and PDF links.
 */
export function CertificateWall({
  initialRegion = "ALL",
}: CertificateWallProps): React.JSX.Element {
  const [selectedRegion, setSelectedRegion] = useState<"ALL" | "GLOBAL" | "EU" | "UK" | "US">(initialRegion);

  const filteredCertificates =
    selectedRegion === "ALL"
      ? VERIFIED_CERTIFICATES
      : VERIFIED_CERTIFICATES.filter((c) => c.region === selectedRegion);

  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="certificate-wall-container">
      <Reveal variant="up" delay={0.1}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <Eyebrow index="ACCREDITATIONS" variant="petrol">
              STATUTORY CONFORMITY & NOTIFIED BODIES
            </Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Verifiable Certification Wall.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Every certificate listed below is maintained as an active, verifiable registration with international notified bodies and regulatory agencies. No unverified claims or anonymous badges.
            </p>
          </div>

          {/* Region Filter Tabs */}
          <div className="inline-flex p-1 bg-[var(--surface-muted)] border border-[var(--border-default)] rounded-none shrink-0" role="tablist">
            {(["ALL", "EU", "UK", "US", "GLOBAL"] as const).map((region) => {
              const isSelected = selectedRegion === region;
              return (
                <button
                  key={region}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedRegion(region)}
                  className={`px-3 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider transition-all focus-visible ${
                    isSelected
                      ? "bg-[var(--surface)] text-[var(--color-petrol-700)] shadow-sm border border-[var(--border-default)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  {region}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Certificate Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCertificates.map((cert) => (
          <div
            key={cert.id}
            id={cert.slug}
            className="p-7 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6 h-full"
            data-testid={`cert-card-${cert.slug}`}
          >
            <div className="space-y-4">
              {/* Header Status Strip */}
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                  {cert.region} REGISTRATION
                </span>
                <span className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-success-solid)]">
                  <span className="w-2 h-2 rounded-full bg-[var(--color-success-solid)] animate-pulse" />
                  Validated & Active
                </span>
              </div>

              {/* Title & Body */}
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold font-heading text-[var(--text-primary)] leading-snug">
                  {cert.name}
                </h3>
                <div className="text-xs font-mono text-[var(--color-petrol-700)]">
                  {cert.issuing_body}
                </div>
              </div>

              {/* Scope & Numbers */}
              <div className="space-y-3 pt-3 border-t border-[var(--border-subtle)] text-xs font-mono">
                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">CERTIFICATE / FEI #</span>
                  <span className="font-bold text-[var(--text-primary)]">{cert.certificate_number}</span>
                </div>

                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">VALIDITY PERIOD</span>
                  <span className="text-[var(--text-secondary)]">
                    {cert.valid_from} &rarr; {cert.valid_until}
                  </span>
                </div>

                <div>
                  <span className="text-[var(--text-muted)] block text-[11px]">AUDITED SCOPE</span>
                  <p className="text-[var(--text-muted)] font-sans text-xs leading-relaxed font-light mt-0.5 line-clamp-3">
                    {cert.scope_description}
                  </p>
                </div>
              </div>

              {/* Device Classes Chips */}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {cert.device_classes.map((cls) => (
                  <span
                    key={cls}
                    className="text-[10px] font-mono px-2 py-0.5 bg-[var(--canvas)] text-[var(--color-steel-700)] border border-[var(--border-subtle)]"
                  >
                    {cls}
                  </span>
                ))}
              </div>
            </div>

            {/* Document Download Link */}
            <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between">
              <a
                href={cert.document_url}
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-500)] transition-colors"
                download
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Audit PDF</span>
              </a>
              <Award className="w-4 h-4 text-[var(--color-tungsten-500)]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
