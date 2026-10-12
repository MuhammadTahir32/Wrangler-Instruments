import React from "react";
import { ArrowRight } from "lucide-react";
import { PinnedStory, PinnedStoryStep } from "@/components/motion/PinnedStory";
import {
  AlloyBilletSchematic,
  ForgingDieSchematic,
  JointLappingSchematic,
  PassivationQaSchematic,
} from "./MetallurgySchematics";

const CRAFT_METALLURGY_STEPS: PinnedStoryStep[] = [
  {
    id: "step-alloy",
    stepNumber: "01",
    badge: "BILLET METALLURGY",
    title: "German AISI 420 Metallurgy",
    subtitle: "High-Carbon Martensitic Stainless Steel Billets",
    spec: "C: 0.15–0.36% · Cr: 12.0–14.0% · ASTM F899",
    description:
      "Every production run begins with traceable German martensitic stainless steel billets, verified via optical emission spectrometry.",
    detailList: [
      "Traceable Heat Batch Numbers",
      "Optical Emission Spectrometry (OES)",
      "Uniform Crystalline Grain Lattice",
      "Target Hardness 52–54 HRC",
    ],
    media: <AlloyBilletSchematic />,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-forging",
    stepNumber: "02",
    badge: "THERMAL COMPRESSION",
    title: "Triple-Forged Drop Stamping",
    subtitle: "Closed-Die Thermal Compaction at 1,150°C",
    spec: "1,150°C Forging · Closed-Die · 3,200 kN Impact",
    description:
      "Three successive high-tonnage hammer impacts compress the internal steel grain structure, completely eliminating internal porosity.",
    detailList: [
      "1,150°C Thermal Window Control",
      "H13 Tool Steel Closed Dies",
      "Zero Micro-Porosity Compaction",
      "Directional Grain Flow Alignment",
    ],
    media: <ForgingDieSchematic />,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-lapping",
    stepNumber: "03",
    badge: "ARTISAN FINISHING",
    title: "Master Artisan Joint Lapping",
    subtitle: "Hand-Honed Box-Lock Alignment & Serration Filing",
    spec: "±0.05 mm Jaw Alignment · Zero Play",
    description:
      "Sialkot master craftsmen hand-hone cutting edges, file micro-serrations, and calibrate box-lock rivets for frictionless tactile feel.",
    detailList: [
      "Sialkot Master Guild Hand-Honing",
      "Diamond Compound Fine Lapping",
      "0.20 mm Micro-Serrations Pitch",
      "Zero-Binding Box-Lock Pivot Action",
    ],
    media: <JointLappingSchematic />,
    qaNote: "PASS QA ✓",
  },
  {
    id: "step-passivation",
    stepNumber: "04",
    badge: "CHEMICAL BARRIER & QA",
    title: "Nitric Passivation (ASTM A967)",
    subtitle: "Chromium-Oxide Passivation & Optical Comparator Inspection",
    spec: "Chromium-Oxide Barrier · 100% Rust-Proof · 500+ Cycles",
    description:
      "Chemical immersion dissolves surface free iron, establishing a continuous chromium oxide barrier compliant with ASTM A967 and ISO 13485.",
    detailList: [
      "Ultrasonic Degreasing Tank",
      "Continuous Cr₂O₃ Passive Shield",
      "ASTM F1089 Boil Test Verified",
      "500+ Autoclave Cycles at 134°C",
    ],
    media: <PassivationQaSchematic />,
    qaNote: "PASS QA ✓",
  },
];

/**
 * Section 03: Triple-Forged Craft — Metallurgy Story
 * Calibrated pinned scrub timeline illustrating why Sialkot instruments endure 500+ autoclave cycles.
 * Features GSAP ScrollTrigger pinning on desktop and clean static card fallback on mobile/reduced-motion.
 */
export function CraftSection(): React.JSX.Element {
  return (
    <PinnedStory
      id="craft"
      steps={CRAFT_METALLURGY_STEPS}
      storyEyebrow="MANUFACTURING METALLURGY · SIALKOT, PAKISTAN"
      storyTitle="Triple-Forged Martensitic Craft."
      storyDescription="Surgical instruments cannot flex or lose blade alignment during surgery. Our four-stage manufacturing protocol guarantees lifetime integrity."
      sectionIndex="03 / 08"
      surface="dark"
      pinDistance="+=2400"
      peek={
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono text-[var(--color-steel-400)] w-full">
          <div>Traceable Heat Numbers · 100% Visual Comparator Inspection</div>
          <a
            href="/about"
            className="text-[var(--color-tungsten-400)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Read Complete Metallurgical Specification</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    />
  );
}
