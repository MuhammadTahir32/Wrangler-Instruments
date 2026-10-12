import React from "react";

/**
 * MetallurgySchematics — High-precision calibrated SVG schematics
 * for the 4 stages of Sialkot surgical instrument manufacturing.
 * Strictly conforms to 02-BRAND-THEME.md (Calibrated aesthetic, industrial steel & tungsten gold).
 */

/**
 * Stage 01: German AISI 420 Martensitic Alloy Billet Microstructure
 */
export function AlloyBilletSchematic(): React.JSX.Element {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 bg-[var(--color-ink-950)] text-white font-mono select-none">
      {/* Top Header Readout */}
      <div className="flex items-center justify-between text-[11px] text-[var(--color-steel-400)] border-b border-[var(--color-ink-800)] pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-tungsten-400)]" />
          <span className="text-white font-bold">SPECIMEN #420-DE-SIALKOT</span>
        </div>
        <span className="text-[var(--color-petrol-400)]">OES SPECTROMETRY VERIFIED</span>
      </div>

      {/* Main Vector Schematic */}
      <div className="relative my-3 flex items-center justify-center">
        <svg
          viewBox="0 0 360 200"
          className="w-full max-h-[220px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Crystalline Martensite Grain Structure Schematic"
          role="img"
        >
          {/* Background Grid */}
          <defs>
            <pattern id="billet-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E2D30" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="360" height="200" fill="url(#billet-grid)" rx="4" />

          {/* Billet Ingot Outline */}
          <rect
            x="40"
            y="30"
            width="280"
            height="140"
            rx="6"
            stroke="#34494E"
            strokeWidth="1.5"
            fill="#0E1719"
          />

          {/* Crystalline Grain Boundary Facets */}
          <path
            d="M 40 90 L 100 70 L 160 95 L 220 65 L 280 85 L 320 75"
            stroke="#2B3D42"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <path
            d="M 100 70 L 120 130 L 190 145 L 260 120 L 320 135"
            stroke="#2B3D42"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <path
            d="M 160 95 L 190 145"
            stroke="#2B3D42"
            strokeWidth="1"
          />
          <path
            d="M 220 65 L 260 120"
            stroke="#2B3D42"
            strokeWidth="1"
          />

          {/* Atomic Grain Nodes (Martensite Carbon/Chromium Lattice) */}
          <g transform="translate(100, 70)">
            <circle r="5" fill="#D2A93A" fillOpacity="0.8" />
            <circle r="12" stroke="#D2A93A" strokeWidth="0.75" strokeDasharray="2 2" />
            <text x="8" y="-6" fill="#D2A93A" fontSize="9" fontFamily="JetBrains Mono">Cr: 13.2%</text>
          </g>

          <g transform="translate(160, 95)">
            <circle r="4" fill="#0C6B7E" />
            <circle r="10" stroke="#0C6B7E" strokeWidth="0.75" strokeDasharray="2 2" />
            <text x="7" y="12" fill="#7B9399" fontSize="9" fontFamily="JetBrains Mono">C: 0.24%</text>
          </g>

          <g transform="translate(220, 65)">
            <circle r="4" fill="#D2A93A" fillOpacity="0.8" />
            <circle r="10" stroke="#D2A93A" strokeWidth="0.75" strokeDasharray="2 2" />
            <text x="8" y="-4" fill="#D2A93A" fontSize="9" fontFamily="JetBrains Mono">Fe: 85.6%</text>
          </g>

          <g transform="translate(190, 145)">
            <circle r="3.5" fill="#7B9399" />
            <text x="7" y="10" fill="#7B9399" fontSize="9" fontFamily="JetBrains Mono">Si: 0.45%</text>
          </g>

          <g transform="translate(260, 120)">
            <circle r="4" fill="#0C6B7E" />
            <text x="7" y="10" fill="#0C6B7E" fontSize="9" fontFamily="JetBrains Mono">Mn: 0.50%</text>
          </g>

          {/* Metallurgical Dimension Callout */}
          <line x1="40" y1="180" x2="320" y2="180" stroke="#7B9399" strokeWidth="1" />
          <line x1="40" y1="175" x2="40" y2="185" stroke="#7B9399" strokeWidth="1" />
          <line x1="320" y1="175" x2="320" y2="185" stroke="#7B9399" strokeWidth="1" />
          <text x="180" y="192" fill="#7B9399" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">
            BILLET LENGTH: 1200 MM · ASTM F899 COMPLIANT
          </text>
        </svg>
      </div>

      {/* Bottom Technical Status Bar */}
      <div className="grid grid-cols-3 gap-2 text-[10px] text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-2">
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">STANDARDS</span>
          <span className="text-white font-medium">DIN 1.4021 / F899</span>
        </div>
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">HARDNESS TARGET</span>
          <span className="text-white font-medium">52–54 HRC</span>
        </div>
        <div className="text-right">
          <span className="block text-[var(--color-steel-500)] text-[9px]">QA STATUS</span>
          <span className="text-[var(--color-tungsten-400)] font-medium">LOT APPROVED ✓</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Stage 02: Triple-Forged Drop Stamping (1,150°C Thermal Die Press)
 */
export function ForgingDieSchematic(): React.JSX.Element {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 bg-[var(--color-ink-950)] text-white font-mono select-none">
      {/* Top Header Readout */}
      <div className="flex items-center justify-between text-[11px] text-[var(--color-steel-400)] border-b border-[var(--color-ink-800)] pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          <span className="text-white font-bold">HYDRAULIC CLOSED-DIE PRESS</span>
        </div>
        <span className="text-amber-400 font-bold">1,150°C PEAK TEMP</span>
      </div>

      {/* Main Vector Schematic */}
      <div className="relative my-3 flex items-center justify-center">
        <svg
          viewBox="0 0 360 200"
          className="w-full max-h-[220px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Triple-Forging Closed-Die Thermal Press Schematic"
          role="img"
        >
          {/* Upper Die Ram (Moving Downward) */}
          <path
            d="M 80 15 L 280 15 L 280 50 L 240 65 L 120 65 L 80 50 Z"
            fill="#1E2D30"
            stroke="#34494E"
            strokeWidth="1.5"
          />
          {/* Upper Die Force Vectors */}
          <line x1="180" y1="20" x2="180" y2="45" stroke="#D2A93A" strokeWidth="2" strokeDasharray="3 2" />
          <polygon points="180,50 176,42 184,42" fill="#D2A93A" />
          <line x1="140" y1="20" x2="140" y2="45" stroke="#D2A93A" strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon points="140,50 137,42 143,42" fill="#D2A93A" />
          <line x1="220" y1="20" x2="220" y2="45" stroke="#D2A93A" strokeWidth="1.5" strokeDasharray="3 2" />
          <polygon points="220,50 217,42 223,42" fill="#D2A93A" />

          {/* Force Label */}
          <text x="180" y="10" fill="#D2A93A" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">
            IMPACT LOAD: 3,200 kN (x3 BLOWS)
          </text>

          {/* Red-Hot Glowing Forged Billet (Instrument Pre-Form) */}
          <g>
            {/* Thermal Glow Halo */}
            <path
              d="M 90 85 C 130 75, 230 75, 270 85 C 280 95, 260 115, 250 120 C 210 125, 150 125, 110 120 C 85 115, 80 95, 90 85 Z"
              fill="rgba(217, 119, 6, 0.25)"
              filter="blur(4px)"
            />
            {/* Glowing Metal Body */}
            <path
              d="M 90 85 C 130 75, 230 75, 270 85 C 280 95, 260 115, 250 120 C 210 125, 150 125, 110 120 C 85 115, 80 95, 90 85 Z"
              fill="#D97706"
              stroke="#F59E0B"
              strokeWidth="1.5"
            />
            {/* Compressed Grain Flow Lines */}
            <path d="M 105 92 Q 180 82 255 92" stroke="#FEF3C7" strokeWidth="1" strokeOpacity="0.8" />
            <path d="M 100 102 Q 180 94 260 102" stroke="#FEF3C7" strokeWidth="1.5" strokeOpacity="0.9" />
            <path d="M 105 112 Q 180 104 255 112" stroke="#FEF3C7" strokeWidth="1" strokeOpacity="0.8" />
          </g>

          {/* Lower Die Anvil (Stationary) */}
          <path
            d="M 80 185 L 280 185 L 280 150 L 250 135 L 110 135 L 80 150 Z"
            fill="#1E2D30"
            stroke="#34494E"
            strokeWidth="1.5"
          />

          {/* Grain Alignment Callout */}
          <text x="180" y="105" fill="#0A1214" fontSize="9" fontWeight="bold" textAnchor="middle" fontFamily="JetBrains Mono">
            DIRECTIONAL GRAIN COMPACTION
          </text>
        </svg>
      </div>

      {/* Bottom Technical Status Bar */}
      <div className="grid grid-cols-3 gap-2 text-[10px] text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-2">
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">DIE CHAMBER</span>
          <span className="text-white font-medium">H13 TOOL STEEL</span>
        </div>
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">MICRO-POROSITY</span>
          <span className="text-[var(--color-petrol-400)] font-medium">0.00% (ELIMINATED)</span>
        </div>
        <div className="text-right">
          <span className="block text-[var(--color-steel-500)] text-[9px]">CYCLE PROTOCOL</span>
          <span className="text-amber-400 font-medium">HOT DROP 3X ✓</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Stage 03: Master Artisan Joint Lapping & Micro-Serrations
 */
export function JointLappingSchematic(): React.JSX.Element {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 bg-[var(--color-ink-950)] text-white font-mono select-none">
      {/* Top Header Readout */}
      <div className="flex items-center justify-between text-[11px] text-[var(--color-steel-400)] border-b border-[var(--color-ink-800)] pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--color-petrol-400)]" />
          <span className="text-white font-bold">BOX-LOCK JOINT & JAW CALIBRATION</span>
        </div>
        <span className="text-[var(--color-tungsten-400)] font-bold">TOLERANCE ±0.05 MM</span>
      </div>

      {/* Main Vector Schematic */}
      <div className="relative my-3 flex items-center justify-center">
        <svg
          viewBox="0 0 360 200"
          className="w-full max-h-[220px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Surgical Scissor Box-Lock Joint Blueprint Schematic"
          role="img"
        >
          {/* Blueprint Crosshairs Grid */}
          <line x1="180" y1="10" x2="180" y2="190" stroke="#1E2D30" strokeWidth="0.75" strokeDasharray="4 4" />
          <line x1="20" y1="100" x2="340" y2="100" stroke="#1E2D30" strokeWidth="0.75" strokeDasharray="4 4" />

          {/* Left Blade / Scissor Shank */}
          <path
            d="M 60 40 Q 120 70 160 95 L 175 110 Q 140 140 80 160"
            stroke="#7B9399"
            strokeWidth="3"
            fill="none"
          />

          {/* Right Blade / Scissor Shank */}
          <path
            d="M 300 40 Q 240 70 200 95 L 185 110 Q 220 140 280 160"
            stroke="#7B9399"
            strokeWidth="3"
            fill="none"
          />

          {/* Hand-Honed Micro-Serrations Detail (Zoom Callout) */}
          <g transform="translate(65, 30)">
            <rect x="0" y="0" width="70" height="35" rx="3" fill="#0E1719" stroke="#34494E" strokeWidth="1" />
            {/* Teeth */}
            <path
              d="M 8 25 L 14 15 L 20 25 L 26 15 L 32 25 L 38 15 L 44 25 L 50 15 L 56 25"
              stroke="#D2A93A"
              strokeWidth="1.5"
              fill="none"
            />
            <text x="35" y="10" fill="#D2A93A" fontSize="7" textAnchor="middle" fontFamily="JetBrains Mono">
              PITCH: 0.20 MM
            </text>
          </g>

          {/* Central Calibrated Box-Lock Rivet */}
          <g transform="translate(180, 100)">
            {/* Outer Joint Hub */}
            <circle r="22" fill="#0E1719" stroke="#34494E" strokeWidth="1.5" />
            <circle r="14" fill="#1E2D30" stroke="#D2A93A" strokeWidth="1" strokeDasharray="3 2" />
            <circle r="6" fill="#D2A93A" />
            {/* Caliper Radial Vectors */}
            <line x1="-28" y1="0" x2="-22" y2="0" stroke="#0C6B7E" strokeWidth="1.5" />
            <line x1="22" y1="0" x2="28" y2="0" stroke="#0C6B7E" strokeWidth="1.5" />
          </g>

          {/* Tolerance Callout Badges */}
          <g transform="translate(180, 155)">
            <rect x="-80" y="0" width="160" height="22" rx="4" fill="#0E1719" stroke="#0C6B7E" strokeWidth="1" />
            <text x="0" y="15" fill="#0C6B7E" fontSize="9" textAnchor="middle" fontFamily="JetBrains Mono">
              RADIAL PLAY: 0.00 MM · ZERO BINDING
            </text>
          </g>
        </svg>
      </div>

      {/* Bottom Technical Status Bar */}
      <div className="grid grid-cols-3 gap-2 text-[10px] text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-2">
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">LAPPING TECHNIQUE</span>
          <span className="text-white font-medium">DIAMOND COMPOUND</span>
        </div>
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">FEEL & ACTION</span>
          <span className="text-white font-medium">SMOOTH TACTILE RESISTANCE</span>
        </div>
        <div className="text-right">
          <span className="block text-[var(--color-steel-500)] text-[9px]">MASTER GUILD</span>
          <span className="text-[var(--color-tungsten-400)] font-medium">SIALKOT HAND-HONED ✓</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Stage 04: Nitric Passivation (ASTM A967) & Laser Optical QA
 */
export function PassivationQaSchematic(): React.JSX.Element {
  return (
    <div className="w-full h-full flex flex-col justify-between p-4 bg-[var(--color-ink-950)] text-white font-mono select-none">
      {/* Top Header Readout */}
      <div className="flex items-center justify-between text-[11px] text-[var(--color-steel-400)] border-b border-[var(--color-ink-800)] pb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-white font-bold">CHEMICAL PASSIVATION & OPTICAL QA</span>
        </div>
        <span className="text-emerald-400 font-bold">ASTM A967 COMPLIANT</span>
      </div>

      {/* Main Vector Schematic */}
      <div className="relative my-3 flex items-center justify-center">
        <svg
          viewBox="0 0 360 200"
          className="w-full max-h-[220px]"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Laser Optical Comparator & Passivation Layer Schematic"
          role="img"
        >
          {/* Laser Comparator Crosshairs */}
          <circle cx="180" cy="100" r="85" stroke="#1E2D30" strokeWidth="1" strokeDasharray="2 2" />
          <circle cx="180" cy="100" r="55" stroke="#1E2D30" strokeWidth="1" />
          <circle cx="180" cy="100" r="25" stroke="#1E2D30" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="180" y1="10" x2="180" y2="190" stroke="#0C6B7E" strokeWidth="0.75" />
          <line x1="10" y1="100" x2="350" y2="100" stroke="#0C6B7E" strokeWidth="0.75" />

          {/* Instrument Profile Silhouette under Comparator */}
          <path
            d="M 50 100 Q 120 70 180 100 Q 240 130 310 100"
            stroke="#E9EDEE"
            strokeWidth="3.5"
            fill="none"
          />

          {/* Chromium Oxide (Cr2O3) Surface Boundary (Green Glow Layer) */}
          <path
            d="M 50 97 Q 120 67 180 97 Q 240 127 310 97"
            stroke="#10B981"
            strokeWidth="1.5"
            strokeDasharray="4 2"
            fill="none"
          />

          {/* Chemical Reaction Bubble Callouts */}
          <g transform="translate(100, 55)">
            <rect x="0" y="0" width="85" height="24" rx="3" fill="#0E1719" stroke="#10B981" strokeWidth="0.75" />
            <text x="42" y="15" fill="#10B981" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">
              Cr₂O₃ BARRIER: 2.5 NM
            </text>
          </g>

          <g transform="translate(190, 135)">
            <rect x="0" y="0" width="105" height="24" rx="3" fill="#0E1719" stroke="#0C6B7E" strokeWidth="0.75" />
            <text x="52" y="15" fill="#0C6B7E" fontSize="8" textAnchor="middle" fontFamily="JetBrains Mono">
              FREE Fe: DISSOLVED 100%
            </text>
          </g>

          {/* Optical Target Indicator */}
          <g transform="translate(180, 100)">
            <circle r="4" fill="#EF4444" fillOpacity="0.8" />
            <circle r="8" stroke="#EF4444" strokeWidth="1" />
          </g>
        </svg>
      </div>

      {/* Bottom Technical Status Bar */}
      <div className="grid grid-cols-3 gap-2 text-[10px] text-[var(--color-steel-400)] border-t border-[var(--color-ink-800)] pt-2">
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">BOIL TEST (ASTM F1089)</span>
          <span className="text-white font-medium">ZERO SURFACE CORROSION</span>
        </div>
        <div>
          <span className="block text-[var(--color-steel-500)] text-[9px]">AUTOCLAVE CYCLES</span>
          <span className="text-white font-medium">500+ AT 134°C / 2.1 BAR</span>
        </div>
        <div className="text-right">
          <span className="block text-[var(--color-steel-500)] text-[9px]">QA VERDICT</span>
          <span className="text-emerald-400 font-medium">PASSED FOR CLINICAL USE ✓</span>
        </div>
      </div>
    </div>
  );
}
