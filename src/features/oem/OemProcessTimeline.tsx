import { CheckCircle2, Layers, QrCode, Box, ShieldCheck, Truck } from "lucide-react";
import { Eyebrow } from "@/components/patterns";

export interface OemStage {
  number: string;
  name: string;
  tagline: string;
  standards: string;
  description: string;
  specifications: string[];
  icon: React.ComponentType<{ className?: string }>;
}

export const OEM_STAGES: OemStage[] = [
  {
    number: "01",
    name: "Metallurgical Alloy & Pattern Selection",
    tagline: "German Martensitic & Titanium Stock",
    standards: "ASTM F899 · DIN 17440",
    description:
      "Select from verified German AISI 420 (cutting/clamping instruments), AISI 410 (single-use SUSI), or Grade 5 Titanium. Every heat billet is authenticated via optical spectrometry with mill test certificates (MTR).",
    specifications: [
      "German AISI 420 (Rockwell HRC 50–54)",
      "Grade 5 Ti-6Al-4V ELI (Paramagnetic / MRI Safe)",
      "Zero-porosity closed-die drop forging",
    ],
    icon: Layers,
  },
  {
    number: "02",
    name: "High-Precision MOPA Fiber Laser Marking",
    tagline: "Zero Oxide Damage Annealing",
    standards: "ISO 15223-1 · UDI FDA Rule",
    description:
      "20W MOPA pulsed fiber lasers generate permanent black annealing marks without penetrating or micro-cracking the passivated chromium oxide layer. Withstands 500+ ultrasonic and autoclave cycles.",
    specifications: [
      "Custom distributor logo & typography",
      "Lot number, expiration date & CE/UKCA mark",
      "Direct Part Marking (DPM) at ±0.01 mm tolerance",
    ],
    icon: QrCode,
  },
  {
    number: "03",
    name: "Custom Sterile Barrier & Retail Packaging",
    tagline: "Medical Cleanroom Pouching",
    standards: "ISO 11607-1/2 · EN 868-5",
    description:
      "Instruments are cleaned in heated ultrasonic baths, dried under laminar flow, and sealed inside custom-printed Medical Tyvek® / Film peel pouches, rigid blister clamshells, or velvet presentation trays.",
    specifications: [
      "Custom 2-color or 4-color Tyvek® branding",
      "Integrated chemical sterilization indicator",
      "Validated seal integrity (ASTM F88 peel test)",
    ],
    icon: Box,
  },
  {
    number: "04",
    name: "GS1-128 & 2D DataMatrix Serialization",
    tagline: "Global UDI Compliance Integration",
    standards: "GS1 Standard · EU MDR 2017/745",
    description:
      "Complete implementation of Unique Device Identification (UDI). We assign and laser-engrave 2D DataMatrix symbols (DI + PI) directly onto instrument bodies and outer transport barcodes.",
    specifications: [
      "GS1-128 / 2D DataMatrix laser etching",
      "GUDID & EUDAMED database readiness",
      "Individual piece-level batch traceability",
    ],
    icon: ShieldCheck,
  },
  {
    number: "05",
    name: "Consular Legalization & Bonded Export",
    tagline: "Global Sea & Air Freight Corridors",
    standards: "Incoterms® 2020 · SCCI Verified",
    description:
      "All export documentation is verified by the Sialkot Chamber of Commerce & Industry (SCCI), including Certificate of Origin, Form-E foreign exchange clearance, Commercial Invoices, and Bill of Lading.",
    specifications: [
      "Direct air dispatch from Sialkot Intl (SKT)",
      "Ocean container freight from Karachi Port",
      "FOB Sialkot, CIF European ports, or DDP",
    ],
    icon: Truck,
  },
];

export function OemProcessTimeline(): React.JSX.Element {
  return (
    <div data-testid="oem-process-timeline" className="space-y-8">
      <div className="space-y-3">
        <Eyebrow variant="petrol">FIVE-STAGE CONTRACT MANUFACTURING PIPELINE</Eyebrow>
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
          How We Forge Your Own-Brand Surgical Line.
        </h2>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-2xl font-light leading-relaxed">
          From proprietary CAD die sinking to ISO 11607 Tyvek packaging and GS1 UDI serialization, we provide end-to-end turnkey OEM execution directly from our Sambrial Forge.
        </p>
      </div>

      <div className="space-y-6">
        {OEM_STAGES.map((stage) => {
          const Icon = stage.icon;
          return (
            <article
              key={stage.number}
              className="p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] transition-colors relative overflow-hidden"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Stage Header & Icon (4 cols) */}
                <div className="lg:col-span-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-bold text-[var(--color-petrol-600)] bg-[var(--color-petrol-50)] px-2.5 py-1 rounded-sm border border-[var(--color-petrol-200)]">
                      STAGE {stage.number}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {stage.standards}
                    </span>
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <div className="w-10 h-10 rounded-sm bg-[var(--color-steel-100)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-5 h-5 text-[var(--color-petrol-600)]" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-heading text-[var(--text-primary)] leading-snug">
                        {stage.name}
                      </h3>
                      <p className="text-xs font-mono text-[var(--color-tungsten-700)] mt-0.5">
                        {stage.tagline}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Stage Description & Specs (8 cols) */}
                <div className="lg:col-span-8 space-y-4">
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {stage.description}
                  </p>

                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <div className="text-[11px] font-mono text-[var(--text-muted)] uppercase tracking-wider mb-2">
                      TECHNICAL DELIVERABLES:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {stage.specifications.map((spec) => (
                        <li key={spec} className="flex items-center gap-2 text-[var(--text-primary)]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--color-success-solid)] shrink-0" />
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
