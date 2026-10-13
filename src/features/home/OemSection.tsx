import React from "react";
import { ArrowRight, FileText, Globe, Shield } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";
import { Cards, Card } from "@/blocks/interface-crafts-cards";

export interface OemWorkflowItem {
  step: string;
  name: string;
  desc: string;
  spec: string;
}

export const OEM_WORKFLOW: OemWorkflowItem[] = [
  {
    step: "01",
    name: "Custom Laser Etching",
    desc: "Private distributor logo, custom part numbering, batch IDs, and ISO 15223 symbols permanently bonded.",
    spec: "Fiber Laser Annealing · 0.02 mm Depth",
  },
  {
    step: "02",
    name: "Cleanroom Pouching",
    desc: "ISO Class 7 cleanroom pouching in chevron Tyvek peel-pouches with dual sterilization chemical indicators.",
    spec: "ISO 14644-1 Class 7 · Validated Sealing",
  },
  {
    step: "03",
    name: "UDI Barcode Serialization",
    desc: "GS1-128 and 2D DataMatrix barcode assignment for global hospital track-and-trace compliance.",
    spec: "Direct Part Marking (DPM) & Carton GS1",
  },
  {
    step: "04",
    name: "Export Customs & Logistics",
    desc: "Complete consular certification, Bill of Lading, Certificate of Origin, and air/sea freight routing.",
    spec: "Incoterms 2020 FOB / CIF / DDP Available",
  },
];

/**
 * Stage 01: Laser Etching Graphic Skeleton
 */
function LaserEtchingSkeleton(): React.JSX.Element {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[var(--color-ink-950)] border border-[var(--color-petrol-500)]/30 flex flex-col justify-between p-3 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-[var(--color-petrol-400)] flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-[var(--color-petrol-400)] animate-pulse" />
          FIBER LASER · 1064nm
        </span>
        <span className="text-[var(--color-steel-400)] text-[9px]">0.02 mm DEPTH</span>
      </div>

      {/* Crosshair Target Reticle with Laser Beam Dot */}
      <div className="relative my-auto flex items-center justify-center">
        <svg className="w-20 h-20 text-[var(--color-petrol-500)]/30" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="38" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
          <circle cx="50" cy="50" r="22" fill="none" stroke="currentColor" strokeWidth="1" />
          <line x1="12" y1="50" x2="88" y2="50" stroke="currentColor" strokeWidth="1" />
          <line x1="50" y1="12" x2="50" y2="88" stroke="currentColor" strokeWidth="1" />
          <circle cx="50" cy="50" r="3.5" fill="var(--color-petrol-400)" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-mono text-[9px] text-[var(--color-steel-200)] tracking-widest bg-[var(--color-ink-900)]/90 px-2 py-0.5 rounded border border-[var(--color-petrol-500)]/40 shadow-sm">
            WS-OEM-LASER-ETCH
          </span>
          <span className="font-mono text-[8px] text-[var(--color-tungsten-400)] mt-0.5">
            LOT #892-A · CE MDR
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-1.5">
        <span>SURFACE ANNEALING</span>
        <span className="text-[var(--color-petrol-400)] font-semibold">PASSIVATION INTACT ✓</span>
      </div>
    </div>
  );
}

/**
 * Stage 02: Cleanroom Tyvek Pouch Skeleton
 */
function CleanroomPouchSkeleton(): React.JSX.Element {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[var(--color-ink-950)] border border-[var(--color-tungsten-500)]/30 flex flex-col justify-between p-3 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-[var(--color-tungsten-400)] flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-[var(--color-tungsten-400)]" />
          ISO 14644-1 CLASS 7
        </span>
        <span className="text-[var(--color-steel-400)] text-[9px]">TYVEK 1073B</span>
      </div>

      {/* Pouch Chevron Seal Graphic */}
      <div className="relative my-auto flex flex-col items-center justify-center p-2 rounded bg-[var(--color-ink-900)]/80 border border-[var(--color-tungsten-500)]/20">
        <div className="w-full h-4 border-b border-dashed border-[var(--color-tungsten-400)]/60 flex items-center justify-center">
          <span className="font-mono text-[8px] text-[var(--color-tungsten-400)] uppercase tracking-wider">
            ▼ CHEVRON PEEL INTEGRITY ▼
          </span>
        </div>
        <div className="flex items-center gap-3 py-1.5 text-[9px] font-mono">
          <div className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>EtO: PASS</span>
          </div>
          <div className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>STEAM 134°C: PASS</span>
          </div>
        </div>
        <div className="w-full text-center font-mono text-[8px] text-[var(--color-steel-400)]">
          SEAL: 0.35 MPa · 165°C · 2.5s DWELL
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-1.5">
        <span>CLEANROOM POUCHING</span>
        <span className="text-[var(--color-tungsten-400)] font-semibold">STERILE BARRIER ✓</span>
      </div>
    </div>
  );
}

/**
 * Stage 03: UDI Barcode Serialization Skeleton
 */
function BarcodeSerializationSkeleton(): React.JSX.Element {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[var(--color-ink-950)] border border-emerald-500/35 flex flex-col justify-between p-3 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-emerald-400 flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          GS1-128 / DPM MATRIX
        </span>
        <span className="text-[var(--color-steel-400)] text-[9px]">FDA GUDID</span>
      </div>

      {/* 2D DataMatrix Simulation & Linear Barcode */}
      <div className="relative my-auto flex items-center justify-around p-2 rounded bg-[var(--color-ink-900)]/80 border border-emerald-500/20">
        <div className="w-12 h-12 bg-black rounded p-1 border border-emerald-500/40 grid grid-cols-5 gap-0.5">
          {Array.from({ length: 25 }).map((_, i) => (
            <div
              key={i}
              className={`rounded-xs ${
                [0, 1, 2, 4, 5, 6, 8, 10, 12, 14, 15, 17, 18, 20, 21, 22, 24].includes(i)
                  ? "bg-emerald-400"
                  : "bg-transparent"
              }`}
            />
          ))}
        </div>

        <div className="flex flex-col items-center">
          <div className="flex items-center gap-0.5 h-8">
            {[2, 1, 3, 1, 2, 3, 1, 2, 3, 1, 2, 1, 3, 2].map((w, i) => (
              <div key={i} className="bg-emerald-400/90 h-full" style={{ width: `${w * 1.5}px` }} />
            ))}
          </div>
          <span className="font-mono text-[8px] text-[var(--color-steel-300)] mt-1 tracking-wider">
            (01)00850029(17)261014
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-1.5">
        <span>UDI SERIALIZATION</span>
        <span className="text-emerald-400 font-semibold">GRADE A VERIFIED ✓</span>
      </div>
    </div>
  );
}

/**
 * Stage 04: CE MDR Technical Files Skeleton
 */
function RegulatoryDossierSkeleton(): React.JSX.Element {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[var(--color-ink-950)] border border-cyan-500/30 flex flex-col justify-between p-3 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-cyan-400 flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          EU MDR 2017/745
        </span>
        <span className="text-[var(--color-steel-400)] text-[9px]">CLASS Ir / Is</span>
      </div>

      {/* Technical Dossier Certificate Schematics */}
      <div className="relative my-auto flex flex-col p-2 rounded bg-[var(--color-ink-900)]/80 border border-cyan-500/20 space-y-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] text-white font-semibold">TDF DOSSIER #MDR-782910</span>
          <span className="font-mono text-[8px] text-cyan-300 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-500/30">
            AUDITED
          </span>
        </div>
        <div className="grid grid-cols-2 gap-1 text-[8px] font-mono text-[var(--color-steel-300)]">
          <div className="p-1 rounded bg-[var(--color-ink-950)] border border-[var(--color-ink-800)]">
            ISO 13485:2016 ✓
          </div>
          <div className="p-1 rounded bg-[var(--color-ink-950)] border border-[var(--color-ink-800)]">
            ISO 10993 TOX ✓
          </div>
          <div className="p-1 rounded bg-[var(--color-ink-950)] border border-[var(--color-ink-800)]">
            CER CLINICAL ✓
          </div>
          <div className="p-1 rounded bg-[var(--color-ink-950)] border border-[var(--color-ink-800)]">
            UKCA DESIGNATED ✓
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-1.5">
        <span>TECHNICAL FILE</span>
        <span className="text-cyan-400 font-semibold">READY FOR SUBMISSION ✓</span>
      </div>
    </div>
  );
}

/**
 * Stage 05: Export Customs & Logistics Skeleton
 */
function ExportLogisticsSkeleton(): React.JSX.Element {
  return (
    <div className="relative w-full h-36 sm:h-40 rounded-xl overflow-hidden bg-[var(--color-ink-950)] border border-indigo-500/30 flex flex-col justify-between p-3 select-none">
      <div className="flex items-center justify-between text-[10px] font-mono">
        <span className="text-indigo-400 flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-indigo-400" />
          INCOTERMS 2020 DDP
        </span>
        <span className="text-[var(--color-steel-400)] text-[9px]">CONSULAR SEALED</span>
      </div>

      {/* Corridor Map Schematic */}
      <div className="relative my-auto flex flex-col p-2 rounded bg-[var(--color-ink-900)]/80 border border-indigo-500/20 space-y-1">
        <div className="flex items-center justify-between text-[9px] font-mono">
          <span className="text-[var(--color-tungsten-400)] font-semibold">ORIGIN: SIALKOT (SKT)</span>
          <span className="text-emerald-400">AIR FREIGHT PRIORITY</span>
        </div>
        <div className="flex items-center justify-between text-[8px] font-mono text-[var(--color-steel-300)] py-0.5 border-y border-[var(--color-ink-800)]">
          <span>→ LHR (LONDON) 48H</span>
          <span>→ FRA 54H</span>
          <span>→ ORD 72H</span>
        </div>
        <div className="flex items-center justify-between text-[8px] font-mono text-[var(--color-steel-400)]">
          <span>CERTIFICATE OF ORIGIN</span>
          <span className="text-indigo-300">CUSTOMS PRE-CLEARED</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-1.5">
        <span>GLOBAL SUPPLY LOGISTICS</span>
        <span className="text-indigo-400 font-semibold">DOOR-TO-DOOR DDP ✓</span>
      </div>
    </div>
  );
}

/**
 * 5-Card High-Performance OEM Workflow Deck
 */
export const OEM_CARDS: Card[] = [
  {
    stage: "STAGE 01",
    dataTestId: "oem-step-01",
    title: "Custom Laser Etching",
    spec: "Fiber Laser Annealing · 0.02 mm Depth",
    description:
      "Private distributor brand marking, catalog part numbering, lot IDs, and ISO 15223 medical symbols permanently annealed into stainless steel without altering surface passivation or corrosion resistance.",
    skeleton: <LaserEtchingSkeleton />,
    className:
      "bg-[var(--color-ink-900)]/95 border border-[var(--color-petrol-500)]/45 hover:border-[var(--color-petrol-400)] shadow-xl shadow-[rgba(11,98,114,0.25)] backdrop-blur-md",
    config: {
      y: -20,
      rotate: -14,
      zIndex: 2,
    },
  },
  {
    stage: "STAGE 02",
    dataTestId: "oem-step-02",
    title: "Cleanroom Pouching",
    spec: "ISO 14644-1 Class 7 · Validated Sealing",
    description:
      "Sterile-barrier packaging in certified ISO Class 7 cleanrooms using chevron Tyvek peel-pouches with dual sterilization chemical indicators (Steam & EtO) and calibrated thermosealing profiles.",
    skeleton: <CleanroomPouchSkeleton />,
    className:
      "bg-[var(--color-ink-900)]/95 border border-[var(--color-tungsten-500)]/45 hover:border-[var(--color-tungsten-400)] shadow-xl shadow-[rgba(210,169,58,0.25)] backdrop-blur-md",
    config: {
      y: 15,
      rotate: -6,
      zIndex: 3,
    },
  },
  {
    stage: "STAGE 03",
    dataTestId: "oem-step-03",
    title: "UDI Barcode Serialization",
    spec: "Direct Part Marking (DPM) & Carton GS1",
    description:
      "GS1-128 linear barcodes and 2D DataMatrix Direct Part Marking (DPM) for end-to-end FDA GUDID and European EUDAMED hospital track-and-trace compliance.",
    skeleton: <BarcodeSerializationSkeleton />,
    className:
      "bg-[var(--color-ink-900)]/95 border-2 border-emerald-500/50 hover:border-emerald-400 shadow-2xl shadow-[rgba(52,211,153,0.25)] backdrop-blur-md",
    config: {
      y: -30,
      rotate: 0,
      zIndex: 5,
    },
  },
  {
    stage: "STAGE 04",
    dataTestId: "oem-step-04",
    title: "Export Customs & Logistics",
    spec: "Incoterms 2020 FOB / CIF / DDP Available",
    description:
      "End-to-end customs clearance, consular chamber legalization, Certificate of Origin, Bill of Lading, and expedited air/ocean transit via London Heathrow, Frankfurt, and Chicago O'Hare corridors.",
    skeleton: <ExportLogisticsSkeleton />,
    className:
      "bg-[var(--color-ink-900)]/95 border border-indigo-500/45 hover:border-indigo-400 shadow-xl shadow-[rgba(129,140,248,0.25)] backdrop-blur-md",
    config: {
      y: 15,
      rotate: 6,
      zIndex: 3,
    },
  },
  {
    stage: "STAGE 05",
    dataTestId: "oem-step-05",
    title: "CE MDR Technical Files",
    spec: "EU MDR 2017/745 Class Ir / Is Files",
    description:
      "Turnkey technical documentation files (TDF), biocompatibility dossiers (ISO 10993), clinical evaluation reports (CER), and authorized EU / UK representative linkages for friction-free regulatory submission.",
    skeleton: <RegulatoryDossierSkeleton />,
    className:
      "bg-[var(--color-ink-900)]/95 border border-cyan-500/45 hover:border-cyan-400 shadow-xl shadow-[rgba(34,211,238,0.25)] backdrop-blur-md",
    config: {
      y: -20,
      rotate: 14,
      zIndex: 2,
    },
  },
];

/**
 * Section 07: Private Label & Contract Manufacturing (OEM) Program
 * Integrates the interactive InterfaceCraftsCards deck styled for surgical metallurgy and contract manufacturing.
 */
export function OemSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="oem"
      surface="dark"
      className="min-h-[96svh] lg:h-[96svh] relative overflow-hidden flex flex-col justify-between"
      peek={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-[var(--color-steel-400)] w-full pb-1 mb-[5px]">
          <div>Confidentiality Assured: Bilateral NDA Pre-Executed Before Tooling Blueprints</div>
          <a
            href="/solutions/private-label"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Explore Private Label Program Dossier</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-3 sm:space-y-4 lg:space-y-4 flex flex-col justify-between h-full">
        {/* Section Headline & Capabilities Overview */}
        <Reveal variant="up" delay={0.1}>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
            <div className="max-w-2xl space-y-1.5 pt-[5px]">
              <div className="flex items-center justify-between text-xs font-mono mb-1">
                <Eyebrow index="07" variant="tungsten">
                  CONTRACT MANUFACTURING & OEM PROGRAM
                </Eyebrow>
                <span className="text-[var(--color-steel-400)] opacity-80 font-mono text-xs">
                  FRAME 07 / 09
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-white tracking-tight">
                Private-Label & Custom Surgical Forging.
              </h2>
              <p className="text-xs sm:text-sm text-[var(--color-steel-300)] font-light leading-relaxed">
                Comprehensive contract manufacturing for international healthcare distributors, NHS suppliers, and surgical instrument brands with full regulatory file support. Click any card to inspect technical specifications.
              </p>
            </div>

            {/* Quick Trust Badges */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono shrink-0">
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <Shield className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
                <span>NDA Protected</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <FileText className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>CE MDR TDF Files</span>
              </span>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-ink-900)] border border-[var(--color-ink-800)] text-[var(--color-steel-300)]">
                <Globe className="w-3.5 h-3.5 text-[var(--color-petrol-400)]" />
                <span>MOQ From 50 Units</span>
              </span>
            </div>
          </div>
        </Reveal>

        {/* Interactive Interface Crafts Cards Deck */}
        <Reveal variant="fade" delay={0.2}>
          <div className="w-full flex items-center justify-center py-1">
            <Cards cards={OEM_CARDS} cardSpacing={180} activeScale={1.08} />
          </div>
        </Reveal>

        {/* Action Dock */}
        <Reveal variant="up" delay={0.3}>
          <div className="p-3 sm:p-3.5 rounded-sm bg-[var(--color-ink-900)]/90 border border-[var(--color-ink-800)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="text-xs">
              <span className="font-semibold text-white">Have custom drawings or OEM specifications? </span>
              <span className="text-[var(--color-steel-400)]">Our metallurgical engineers review technical drawings within 24 hours.</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="/contact?type=oem"
                className="inline-flex items-center gap-2 py-2 px-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm focus-visible"
              >
                <span>Consult with OEM Lead</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </SectionFrame>
  );
}

export default OemSection;
