import React, { useState } from "react";
import {
  Building2,
  Clock,
  Compass,
  Factory,
  Mail,
  MapPin,
  Phone,
  Plane,
  ShieldCheck,
  Ship,
} from "lucide-react";
import { Eyebrow, RulerEdge } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

export interface OperatingFacility {
  id: "sialkot" | "lahore";
  code: string;
  name: string;
  city: string;
  facilityType: string;
  address: string;
  postalCode: string;
  country: string;
  coordinates: string;
  phone: string;
  email: string;
  hours: string;
  coveredArea: string;
  annualCapacity: string;
  keyUnits: string[];
  logisticsCorridor: string;
}

export const OPERATING_FACILITIES: OperatingFacility[] = [
  {
    id: "sialkot",
    code: "FAC-01-SKT",
    name: "Sambrial Works & Primary Forge",
    city: "Sialkot, Punjab",
    facilityType: "Primary Manufacturing, Tooling & Cleanroom Packaging",
    address: "Wazirabad Road, Sambrial Industrial Zone",
    postalCode: "51310",
    country: "Pakistan",
    coordinates: "32.4862° N, 74.3541° E",
    phone: "+92 52 3550123",
    email: "forge@wranglersurgical.com",
    hours: "Mon – Sat: 08:00 – 18:00 PKT (UTC+5)",
    coveredArea: "35,000 sq ft covered floor",
    annualCapacity: "500,000 surgical instruments / year",
    keyUnits: [
      "Martensitic Drop-Forging Hall (1,150°C)",
      "High-Precision CNC Lapping & Box-Lock Fitting",
      "Nitric Acid Passivation Bath (ASTM A967)",
      "ISO Class 7 Cleanroom SUSI Pouching",
      "Optical Comparator Quality Inspection Lab",
    ],
    logisticsCorridor: "Sialkot International Airport (SKT) & Export Processing Zone bonded cargo clearance.",
  },
  {
    id: "lahore",
    code: "FAC-02-LHE",
    name: "Gulberg Corporate & Air Logistics Hub",
    city: "Lahore, Punjab",
    facilityType: "Executive Commercial Office & Export Dispatch Center",
    address: "14-B, Main Boulevard, Gulberg III",
    postalCode: "54660",
    country: "Pakistan",
    coordinates: "31.5102° N, 74.3444° E",
    phone: "+92 42 35780000",
    email: "export@wranglersurgical.com",
    hours: "Mon – Fri: 09:00 – 18:00 PKT (UTC+5)",
    coveredArea: "12,000 sq ft logistics & administrative hub",
    annualCapacity: "Global Consignment Clearing: 150+ containers/yr",
    keyUnits: [
      "International Regulatory Affairs (CE MDR & FDA Audits)",
      "Hospital BOQ & Tender Engineering Department",
      "Consular & Customs Documentation Office",
      "Bonded Export Temperature-Controlled Staging",
      "Customer Technical Spec & CAD Prototype Studio",
    ],
    logisticsCorridor: "Allama Iqbal International Airport (LHE) direct air freight dispatch within 48h.",
  },
];

export const EXPORT_CORRIDORS = [
  {
    mode: "air",
    hub: "Frankfurt (FRA) & London Heathrow (LHR)",
    transitTime: "48 Hours Scheduled Cargo",
    coverage: "United Kingdom & European Union Hospitals",
    carrier: "Lufthansa Cargo / British Airways World Cargo",
  },
  {
    mode: "air",
    hub: "Chicago O'Hare (ORD) & New York (JFK)",
    transitTime: "72 Hours Direct Air Freight",
    coverage: "North American Private-Label Medical Brands",
    carrier: "Emirates SkyCargo / Qatar Airways Cargo",
  },
  {
    mode: "air",
    hub: "Dubai World Central (DWC) Transit Hub",
    transitTime: "24 Hours Priority Connection",
    coverage: "GCC & Middle East Ministry of Health Facilities",
    carrier: "Emirates SkyCargo",
  },
  {
    mode: "sea",
    hub: "Port Muhammad Bin Qasim (Karachi, PK)",
    transitTime: "18 – 24 Days Ocean FCL / LCL",
    coverage: "Bulk Stock Distributor Consignments (Rotterdam / Hamburg)",
    carrier: "Maersk / Hapag-Lloyd Container Lines",
  },
];

/**
 * OperatingLocations — Calibrated Facility Inspection & Logistics Nodes
 * Visualizes Wrangler Surgical's Sambrial Works and Lahore Corporate logistics base.
 */
export function OperatingLocations(): React.JSX.Element {
  const [activeFacilityId, setActiveFacilityId] = useState<"sialkot" | "lahore">("sialkot");

  const activeFacility =
    OPERATING_FACILITIES.find((f) => f.id === activeFacilityId) ?? OPERATING_FACILITIES[0]!;

  return (
    <div className="py-12 border-t border-[var(--border-default)]" data-testid="operating-locations-container">
      <Reveal variant="up" delay={0.1}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2 max-w-2xl">
            <Eyebrow index="FACILITIES" variant="petrol">
              PHYSICAL PRESENCE & GLOBAL DISPATCH
            </Eyebrow>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Two Operational Bases. Direct Global Reach.
            </h2>
            <p className="text-base text-[var(--text-muted)] font-light leading-relaxed">
              Drop-forged in the surgical metalworking hub of Sialkot; cleared and dispatched through our Lahore corporate air freight terminal.
            </p>
          </div>

          {/* Facility Tab Selector */}
          <div className="inline-flex p-1 bg-[var(--surface-muted)] border border-[var(--border-default)] rounded-none shrink-0" role="tablist">
            {OPERATING_FACILITIES.map((facility) => {
              const isSelected = facility.id === activeFacilityId;
              return (
                <button
                  key={facility.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveFacilityId(facility.id)}
                  className={`px-4 py-2 text-xs font-mono uppercase tracking-wider font-semibold transition-all focus-visible ${
                    isSelected
                      ? "bg-[var(--surface)] text-[var(--color-petrol-700)] shadow-sm border border-[var(--border-default)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent"
                  }`}
                >
                  {facility.city.split(",")[0]}
                </button>
              );
            })}
          </div>
        </div>
      </Reveal>

      {/* Active Facility Calibrated Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left Column: Geographic & Contact Coordinates (5 cols) */}
        <div className="lg:col-span-5 bg-[var(--surface)] border border-[var(--border-default)] p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
            <span className="font-mono text-xs font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 border border-[var(--color-petrol-200)]">
              {activeFacility.code}
            </span>
            <span className="font-mono text-xs text-[var(--text-muted)] flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-[var(--color-tungsten-500)]" />
              {activeFacility.coordinates}
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {activeFacility.id === "sialkot" ? (
                <Factory className="w-5 h-5 text-[var(--color-petrol-600)]" />
              ) : (
                <Building2 className="w-5 h-5 text-[var(--color-petrol-600)]" />
              )}
              <h3 className="text-xl font-bold font-heading text-[var(--text-primary)]">
                {activeFacility.name}
              </h3>
            </div>
            <p className="text-xs font-mono text-[var(--color-petrol-700)]">
              {activeFacility.facilityType}
            </p>
          </div>

          <div className="space-y-4 pt-2 text-sm text-[var(--text-secondary)]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0 mt-0.5" />
              <div className="font-mono text-xs leading-relaxed">
                <p className="text-[var(--text-primary)] font-medium">{activeFacility.address}</p>
                <p>{activeFacility.city}, Postal Code: {activeFacility.postalCode}</p>
                <p className="text-[var(--text-muted)]">{activeFacility.country}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
              <a
                href={`tel:${activeFacility.phone.replace(/\s+/g, "")}`}
                className="font-mono text-xs text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
              >
                {activeFacility.phone}
              </a>
            </div>

            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
              <a
                href={`mailto:${activeFacility.email}`}
                className="font-mono text-xs text-[var(--text-primary)] hover:text-[var(--color-petrol-600)] hover:underline"
              >
                {activeFacility.email}
              </a>
            </div>

            <div className="flex items-center gap-3">
              <Clock className="w-4 h-4 text-[var(--color-petrol-500)] shrink-0" />
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {activeFacility.hours}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Facility Footprint:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeFacility.coveredArea}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)]">Throughput:</span>
              <span className="font-semibold text-[var(--text-primary)]">{activeFacility.annualCapacity}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Factory Units & Logistics Corridor (7 cols) */}
        <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border-default)] p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h4 className="font-mono text-xs uppercase tracking-wider font-bold text-[var(--text-primary)]">
                On-Site Operational Departments & Equipment
              </h4>
              <span className="text-xs font-mono text-[var(--color-success-solid)] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Audited Facility
              </span>
            </div>

            <ul className="grid grid-cols-1 gap-3">
              {activeFacility.keyUnits.map((unit, idx) => (
                <li
                  key={unit}
                  className="p-3.5 bg-[var(--canvas)] border border-[var(--border-subtle)] flex items-start gap-3 text-xs sm:text-sm font-mono text-[var(--text-primary)]"
                >
                  <span className="text-[var(--color-tungsten-600)] font-bold shrink-0">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{unit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] text-xs font-mono text-[var(--color-petrol-900)] space-y-1">
            <div className="font-bold flex items-center gap-1.5 uppercase text-[var(--color-petrol-800)]">
              <Plane className="w-3.5 h-3.5" />
              Direct Freight Corridor
            </div>
            <p className="leading-relaxed font-light">{activeFacility.logisticsCorridor}</p>
          </div>
        </div>
      </div>

      {/* Global Export Transit Corridors Matrix */}
      <div className="mt-8 pt-8 border-t border-[var(--border-default)]">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg font-bold text-[var(--text-primary)]">
              Bonded Global Export Corridors
            </h3>
            <p className="text-xs font-mono text-[var(--text-muted)]">
              Direct door-to-port and DDP hospital deliveries departing weekly from Sialkot & Lahore.
            </p>
          </div>
          <RulerEdge side="top" className="w-32 hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {EXPORT_CORRIDORS.map((corridor) => (
            <div
              key={corridor.hub}
              className="p-4 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-400)] transition-colors space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-[var(--color-petrol-700)] flex items-center gap-1">
                  {corridor.mode === "air" ? (
                    <Plane className="w-3.5 h-3.5" />
                  ) : (
                    <Ship className="w-3.5 h-3.5" />
                  )}
                  {corridor.transitTime}
                </span>
                <span className="text-[var(--color-tungsten-600)] uppercase font-bold text-[10px]">
                  {corridor.mode.toUpperCase()}
                </span>
              </div>

              <h4 className="text-xs sm:text-sm font-bold font-heading text-[var(--text-primary)] leading-snug">
                {corridor.hub}
              </h4>

              <p className="text-[11px] font-mono text-[var(--text-muted)] leading-relaxed">
                {corridor.coverage}
              </p>

              <div className="pt-2 border-t border-[var(--border-subtle)] text-[10px] font-mono text-[var(--color-steel-600)]">
                Carrier: {corridor.carrier}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
