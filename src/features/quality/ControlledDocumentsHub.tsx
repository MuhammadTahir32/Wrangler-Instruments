import React from "react";
import { Download } from "lucide-react";
import { Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface ControlledDocument {
  id: string;
  code: string;
  title: string;
  category: "Regulatory" | "Clinical" | "Metallurgy" | "Catalog";
  fileType: string;
  fileSize: string;
  description: string;
  downloadUrl: string;
}

export const CONTROLLED_DOCUMENTS: ControlledDocument[] = [
  {
    id: "doc-ifu-reprocessing",
    code: "IFU-REV-04",
    title: "Master Instructions for Use (IFU) & CSSD Autoclave Protocol",
    category: "Clinical",
    fileType: "PDF Document",
    fileSize: "2.4 MB",
    description:
      "Comprehensive multi-lingual cleaning, ultrasonic decontamination, joint lubrication, and 134°C steam autoclave sterilization guidelines for all reusable instruments.",
    downloadUrl: "/documents/ifu-reprocessing-protocol.pdf",
  },
  {
    id: "doc-astm-passivation",
    code: "MTR-ASTM-A967",
    title: "ASTM A967 Nitric Passivation & Corrosion Resistance Dossier",
    category: "Metallurgy",
    fileType: "PDF Technical Report",
    fileSize: "1.8 MB",
    description:
      "Chemical passivation protocol validation records, boiling water rust test results, and copper sulfate immersion certificates verifying chromium oxide surface integrity.",
    downloadUrl: "/documents/astm-passivation-report.pdf",
  },
  {
    id: "doc-mdr-tech-summary",
    code: "MDR-STED-01",
    title: "EU MDR 2017/745 Summary of Technical Documentation (STED)",
    category: "Regulatory",
    fileType: "PDF Audit File",
    fileSize: "3.1 MB",
    description:
      "General Safety and Performance Requirements (GSPR) conformity checklist, ISO 14971 risk management summary, and Notified Body audited declaration of conformity.",
    downloadUrl: "/documents/mdr-technical-summary.pdf",
  },
  {
    id: "doc-master-catalog",
    code: "CAT-2026-ENG",
    title: "General Surgical Instrumentation Master Product Catalog",
    category: "Catalog",
    fileType: "PDF Catalog",
    fileSize: "14.6 MB",
    description:
      "Full 28-category specification catalog with millimeter dimensions, jaw configurations, SKU reference numbers, and custom OEM ordering codes.",
    downloadUrl: "/documents/wrangler-master-catalog.pdf",
  },
  {
    id: "doc-susi-sterility",
    code: "SUSI-VAL-02",
    title: "SUSI™ Single-Use Sterility Validation & Bioburden Protocol",
    category: "Clinical",
    fileType: "PDF Validation Dossier",
    fileSize: "1.5 MB",
    description:
      "ISO 11137 gamma irradiation dose mapping (25 kGy), cleanroom bioburden monitoring limits, and accelerated aging stability data for Tyvek® pouch packaging.",
    downloadUrl: "/documents/susi-sterility-validation.pdf",
  },
  {
    id: "doc-steel-metallurgy",
    code: "MSDS-AISI-420",
    title: "German AISI 420 Martensitic Steel Mill Test Certificates",
    category: "Metallurgy",
    fileType: "PDF Mill Analysis",
    fileSize: "1.1 MB",
    description:
      "Batch-traceable chemical spectrographic certificates confirming carbon, chromium, and molybdenum percentages conforming to ASTM F899 and ISO 7153-1.",
    downloadUrl: "/documents/steel-metallurgy-certificates.pdf",
  },
];

/**
 * ControlledDocumentsHub — Calibrated Download Repository
 * Controlled regulatory files, IFU instructions, and engineering reports for hospital buyers.
 */
export function ControlledDocumentsHub(): React.JSX.Element {
  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="controlled-documents-container">
      <Reveal variant="up" delay={0.1}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-3 max-w-2xl">
            <Eyebrow index="DOCUMENTS" variant="petrol">
              CONTROLLED TECHNICAL DOSSIERS & IFUS
            </Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Regulatory Files & Operating Instructions.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Hospital procurement committees, CSSD department managers, and regulatory auditors can download verified technical dossiers and instructions for use below.
            </p>
          </div>
          <RulerEdge side="top" className="w-40 hidden md:block" />
        </div>
      </Reveal>

      {/* Documents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CONTROLLED_DOCUMENTS.map((doc) => (
          <div
            key={doc.id}
            className="p-6 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-400)] transition-all flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[var(--color-petrol-700)] bg-[var(--color-steel-100)] px-2 py-0.5">
                  {doc.code}
                </span>
                <span className="text-[var(--text-muted)] font-mono text-[11px]">
                  {doc.fileType} · {doc.fileSize}
                </span>
              </div>

              <h3 className="text-base font-bold font-heading text-[var(--text-primary)] leading-snug">
                {doc.title}
              </h3>

              <p className="text-xs text-[var(--text-muted)] font-light leading-relaxed">
                {doc.description}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--border-subtle)]">
              <a
                href={doc.downloadUrl}
                download
                className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider font-semibold text-[var(--color-petrol-700)] hover:text-[var(--color-petrol-500)] transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Controlled File</span>
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
