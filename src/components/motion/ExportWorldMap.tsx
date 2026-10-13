import React, { useState, useMemo } from "react";
import { Plane, MapPin, Clock, ShieldCheck, Radio } from "lucide-react";
import DottedMap from "dotted-map";
import { useMotion } from "@/components/motion/useMotion";
import { LazyMotionRoot } from "@/components/motion/LazyMotionRoot";
import { m, AnimatePresence } from "motion/react";

const dottedSvgCache: { current: string | null } = { current: null };

function getDottedSvgMap(): string {
  if (dottedSvgCache.current) return dottedSvgCache.current;
  try {
    const map = new DottedMap({ height: 100, grid: "diagonal" });
    const svg = map.getSVG({
      radius: 0.22,
      color: "rgba(255, 255, 255, 0.22)",
      shape: "circle",
      backgroundColor: "transparent",
    });
    dottedSvgCache.current = svg;
    return svg;
  } catch {
    return "";
  }
}

export interface ExportDestinationHub {
  id: string;
  code: string;
  city: string;
  region: string;
  hub: string;
  leadTime: string;
  spec: string;
  frequency: string;
  inboundPort: string;
  x: number;
  y: number;
  arcControlX: number;
  arcControlY: number;
}

export const SIALKOT_ORIGIN = {
  name: "Sialkot Forge HQ",
  country: "Pakistan",
  coords: "32.49° N, 74.52° E",
  x: 565,
  y: 130,
};

export const EXPORT_DESTINATIONS: ExportDestinationHub[] = [
  {
    id: "uk",
    code: "LHR",
    city: "London",
    region: "United Kingdom & NHS Trusts",
    hub: "London Heathrow (LHR)",
    leadTime: "3–5 Days Air Freight",
    spec: "UKCA Compliant",
    frequency: "Daily Direct Freight",
    inboundPort: "Heathrow World Cargo Centre",
    x: 400,
    y: 86,
    arcControlX: 485,
    arcControlY: 55,
  },
  {
    id: "eu",
    code: "FRA",
    city: "Frankfurt",
    region: "European Union & EEA",
    hub: "Frankfurt (FRA) / Amsterdam (AMS)",
    leadTime: "4–6 Days Transit",
    spec: "CE MDR Ir/Is",
    frequency: "5x Weekly Scheduled",
    inboundPort: "Frankfurt CargoCity South",
    x: 420,
    y: 92,
    arcControlX: 495,
    arcControlY: 65,
  },
  {
    id: "us",
    code: "JFK",
    city: "New York",
    region: "North America (US & Canada)",
    hub: "New York (JFK) / Chicago (ORD)",
    leadTime: "5–7 Days Door-to-Door",
    spec: "FDA Listed",
    frequency: "4x Weekly Express",
    inboundPort: "JFK International Air Cargo Center",
    x: 236,
    y: 112,
    arcControlX: 400,
    arcControlY: 35,
  },
  {
    id: "me",
    code: "DXB",
    city: "Dubai",
    region: "Middle East & GCC",
    hub: "Dubai (DXB) / Riyadh (RUH)",
    leadTime: "2–4 Days Direct Flight",
    spec: "MOH Registered",
    frequency: "Daily Direct Air Cargo",
    inboundPort: "Dubai DWC Air Logistics Hub",
    x: 524,
    y: 145,
    arcControlX: 544,
    arcControlY: 122,
  },
];

export interface ExportWorldMapProps {
  activeCorridorId?: string | null;
  onSelectCorridor?: (id: string) => void;
  className?: string;
}

/**
 * ExportWorldMap (P8-05)
 * Calibrated interactive vector radar map showing Sialkot origin beacon,
 * animated flight arcs, and interactive destination hub reveals.
 */
export function ExportWorldMap({
  activeCorridorId,
  onSelectCorridor,
  className = "",
}: ExportWorldMapProps): React.JSX.Element {
  const { canAnimate, prefersReducedMotion } = useMotion();
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const shouldAnimate = canAnimate && !prefersReducedMotion;
  const activeHubId = hoveredHubId ?? activeCorridorId ?? null;
  const activeHub = EXPORT_DESTINATIONS.find((h) => h.id === activeHubId);

  const dottedSvg = useMemo(() => getDottedSvgMap(), []);
  const dottedDataUri = useMemo(
    () => (dottedSvg ? `data:image/svg+xml;utf8,${encodeURIComponent(dottedSvg)}` : ""),
    [dottedSvg]
  );

  const handleSelect = (id: string) => {
    setHoveredHubId(id);
    onSelectCorridor?.(id);
  };

  return (
    <LazyMotionRoot>
      <div
        className={`relative w-full rounded-sm bg-[var(--color-ink-950)] border border-[var(--color-ink-800)] p-3 sm:p-4 overflow-hidden shadow-2xl ${className}`}
        data-testid="export-world-map"
      >
        {/* Radar Map Header HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[var(--color-ink-800)]/80 pb-2 mb-2 sm:mb-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              {!prefersReducedMotion && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-tungsten-400)] opacity-75" />
              )}
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-tungsten-400)]" />
            </span>
            <span className="font-mono text-xs font-semibold text-white tracking-wider uppercase">
              SIALKOT EXPORT RADAR
            </span>
            <span className="text-[10px] font-mono text-[var(--color-tungsten-400)] bg-[var(--color-ink-900)] px-1.5 py-0.5 rounded border border-[var(--color-ink-800)]">
              {SIALKOT_ORIGIN.coords}
            </span>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-mono text-[var(--color-steel-400)]">
            <span className="flex items-center gap-1">
              <Radio className="w-3 h-3 text-[var(--color-petrol-400)]" />
              <span>4 BONDED AIRWAYS ACTIVE</span>
            </span>
            <span className="hidden sm:inline text-[var(--color-steel-600)]">|</span>
            <span className="hidden sm:inline text-[var(--color-steel-400)]">
              INCOTERMS 2020 FOB / CIF
            </span>
          </div>
        </div>

        {/* SVG World Radar Display with Dotted World Map Base */}
        <div className="relative w-full h-[180px] sm:h-[210px] lg:h-[230px] xl:h-[250px] select-none flex items-center justify-center overflow-hidden rounded-sm">
          {dottedDataUri && (
            <img
              src={dottedDataUri}
              className="absolute inset-0 w-full h-full object-cover opacity-80 [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)] pointer-events-none select-none"
              alt="dotted world map"
              draggable={false}
            />
          )}

          <svg
            viewBox="0 0 800 380"
            className="w-full h-full object-contain relative z-10"
            preserveAspectRatio="xMidYMid meet"
            aria-label="Interactive world export map showing flight corridors from Sialkot"
            role="img"
          >
            <defs>
              {/* Radial gradient for Sialkot Radar Beacon */}
              <radialGradient id="sialkotSonar" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--color-tungsten-400)" stopOpacity="0.8" />
                <stop offset="100%" stopColor="var(--color-tungsten-400)" stopOpacity="0" />
              </radialGradient>

              {/* Linear gradient for animated flight arcs */}
              <linearGradient id="flightArcGlow" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--color-tungsten-400)" />
                <stop offset="100%" stopColor="var(--color-petrol-400)" />
              </linearGradient>

              {/* Grid pattern */}
              <pattern id="radarGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.03)"
                  strokeWidth="0.75"
                />
              </pattern>
            </defs>

            {/* Background Grid */}
            <rect width="800" height="380" fill="url(#radarGrid)" />

            {/* Calibration Lines: Equator & Meridians */}
            <line
              x1="0"
              y1="190"
              x2="800"
              y2="190"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeDasharray="4 4"
            />
            <line
              x1="400"
              y1="0"
              x2="400"
              y2="380"
              stroke="rgba(255, 255, 255, 0.05)"
              strokeDasharray="4 4"
            />

            {/* Flight Arcs from Sialkot to Destinations */}
            {EXPORT_DESTINATIONS.map((dest, idx) => {
              const isSelected = activeHubId === dest.id;
              const pathD = `M ${SIALKOT_ORIGIN.x} ${SIALKOT_ORIGIN.y} Q ${dest.arcControlX} ${dest.arcControlY} ${dest.x} ${dest.y}`;

              return (
                <g key={dest.id} className="pointer-events-none">
                  {/* Subtle Background Arc Track */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? "rgba(0, 168, 150, 0.4)" : "rgba(255, 255, 255, 0.08)"}
                    strokeWidth={isSelected ? "2.5" : "1"}
                    strokeDasharray={isSelected ? "none" : "3 3"}
                  />

                  {/* Animated Stroke Flight Arc */}
                  <m.path
                    d={pathD}
                    fill="none"
                    stroke={isSelected ? "var(--color-petrol-400)" : "url(#flightArcGlow)"}
                    strokeWidth={isSelected ? "3" : "1.75"}
                    initial={shouldAnimate ? { pathLength: 0, opacity: 0 } : false}
                    animate={{ pathLength: 1, opacity: isSelected ? 1 : 0.7 }}
                    transition={{
                      duration: shouldAnimate ? 1.2 : 0,
                      delay: shouldAnimate ? idx * 0.2 : 0,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                  />

                  {/* Cargo Plane Marker in Flight on selected arc */}
                  {isSelected && (
                    <circle
                      cx={(SIALKOT_ORIGIN.x + dest.x) / 2}
                      cy={(SIALKOT_ORIGIN.y + dest.y) / 2 - 15}
                      r="3"
                      fill="var(--color-tungsten-400)"
                      className="animate-pulse"
                    />
                  )}
                </g>
              );
            })}

            {/* Sialkot Origin Beacon (32.49° N, 74.52° E) */}
            <g transform={`translate(${SIALKOT_ORIGIN.x}, ${SIALKOT_ORIGIN.y})`} className="pointer-events-none">
              {/* Radar Sonar Rings */}
              {!prefersReducedMotion && (
                <>
                  <circle
                    r="12"
                    fill="none"
                    stroke="var(--color-tungsten-400)"
                    strokeWidth="1"
                    opacity="0.4"
                    className="animate-ping pointer-events-none"
                  />
                  <circle
                    r="20"
                    fill="none"
                    stroke="var(--color-tungsten-400)"
                    strokeWidth="0.5"
                    opacity="0.2"
                    className="pointer-events-none"
                  />
                </>
              )}
              {/* Central Origin Dot */}
              <circle
                r="4.5"
                fill="var(--color-tungsten-400)"
                stroke="#0A1214"
                strokeWidth="1.5"
              />
              {/* Origin Label Pill */}
              <g transform="translate(10, -10)">
                <rect
                  x="0"
                  y="0"
                  width="104"
                  height="18"
                  rx="2"
                  fill="rgba(10, 18, 20, 0.9)"
                  stroke="var(--color-tungsten-700)"
                  strokeWidth="0.75"
                />
                <text
                  x="6"
                  y="12"
                  fill="var(--color-tungsten-400)"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                >
                  SIALKOT HQ (FORGE)
                </text>
              </g>
            </g>

            {/* Destination Hub Nodes */}
            {EXPORT_DESTINATIONS.map((dest) => {
              const isSelected = activeHubId === dest.id;

              return (
                <g
                  key={dest.id}
                  transform={`translate(${dest.x}, ${dest.y})`}
                  className="cursor-pointer group"
                  onMouseEnter={() => setHoveredHubId(dest.id)}
                  onMouseLeave={() => setHoveredHubId(null)}
                  onClick={() => handleSelect(dest.id)}
                  data-testid={`map-node-${dest.id}`}
                  role="button"
                  tabIndex={0}
                  aria-label={`${dest.city} ${dest.code} Hub: ${dest.leadTime}`}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelect(dest.id);
                    }
                  }}
                >
                  {/* Invisible Hitbox covering dot and badge to prevent edge gaps */}
                  <circle
                    r="22"
                    fill="transparent"
                    className="cursor-pointer"
                  />

                  {/* Outer Pulse when active */}
                  {isSelected && !prefersReducedMotion && (
                    <circle
                      r="10"
                      fill="none"
                      stroke="var(--color-petrol-400)"
                      strokeWidth="1.5"
                      className="animate-ping pointer-events-none"
                      opacity="0.6"
                    />
                  )}

                  {/* Node Dot */}
                  <circle
                    r={isSelected ? "5.5" : "4"}
                    fill={isSelected ? "var(--color-petrol-400)" : "#1B2A2F"}
                    stroke={isSelected ? "#FFFFFF" : "var(--color-petrol-600)"}
                    strokeWidth="1.5"
                    className="transition-all duration-200 pointer-events-none"
                  />

                  {/* Airport Code Badge */}
                  <g transform="translate(-16, -18)" className="pointer-events-none">
                    <rect
                      x="0"
                      y="0"
                      width="32"
                      height="14"
                      rx="2"
                      fill={isSelected ? "var(--color-petrol-600)" : "rgba(10, 18, 20, 0.85)"}
                      stroke={isSelected ? "var(--color-petrol-400)" : "rgba(255, 255, 255, 0.15)"}
                      strokeWidth="0.75"
                    />
                    <text
                      x="16"
                      y="10"
                      textAnchor="middle"
                      fill={isSelected ? "#FFFFFF" : "var(--color-steel-300)"}
                      fontSize="8"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {dest.code}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Interactive Active Corridor Inspection Strip */}
        <div className="mt-2.5 pt-2 border-t border-[var(--color-ink-800)]/80">
          <AnimatePresence mode="wait">
            {activeHub ? (
              <m.div
                key={activeHub.id}
                initial={shouldAnimate ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                exit={shouldAnimate ? { opacity: 0, y: -4 } : undefined}
                transition={{ duration: shouldAnimate ? 0.15 : 0 }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-[var(--color-ink-900)] p-2 sm:p-2.5 rounded-sm border border-[var(--color-petrol-800)] text-xs font-mono"
              >
                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    DESTINATION CORRIDOR
                  </span>
                  <span className="font-bold text-white flex items-center gap-1.5 mt-0.5">
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-400)] shrink-0" />
                    <span>{activeHub.hub}</span>
                  </span>
                  <span className="text-[10px] text-[var(--color-steel-400)] block mt-0.5">
                    {activeHub.inboundPort}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    TRANSIT AIR CARGO TIME
                  </span>
                  <span className="font-bold text-[var(--color-petrol-400)] flex items-center gap-1.5 mt-0.5">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeHub.leadTime}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    CUSTOMS & MEDICAL STANDARD
                  </span>
                  <span className="font-bold text-[var(--color-tungsten-400)] flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{activeHub.spec}</span>
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-400)] block">
                    FLIGHT ROUTING FREQUENCY
                  </span>
                  <span className="font-bold text-[var(--color-steel-200)] flex items-center gap-1.5 mt-0.5">
                    <Plane className="w-3.5 h-3.5 text-[var(--color-steel-400)] shrink-0" />
                    <span>{activeHub.frequency}</span>
                  </span>
                </div>
              </m.div>
            ) : (
              <div className="flex items-center justify-between text-xs font-mono text-[var(--color-steel-400)] p-2">
                <span>Hover or tap any destination airport node (LHR, FRA, JFK, DXB) to inspect transit routing.</span>
                <span className="text-[var(--color-tungsten-400)] font-semibold">DIRECT BONDED EXPORT</span>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </LazyMotionRoot>
  );
}
