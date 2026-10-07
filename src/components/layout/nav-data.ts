export interface NavCategoryItem {
  name: string;
  slug: string;
  code: string;
}

export interface NavSpecialtyColumn {
  title: string;
  description: string;
  items: NavCategoryItem[];
}

export interface FeaturedProductLine {
  title: string;
  tag: string;
  description: string;
  spec: string;
  href: string;
}

/**
 * 28 Authentic Surgical Categories structured across 4 Clinical Specialties
 * Matching PRD §7.2 and data/taxonomy.json
 */
export const CLINICAL_SPECIALTY_COLUMNS: NavSpecialtyColumn[] = [
  {
    title: "Cutting & Dissecting",
    description: "Tungsten carbide edges, micro-serrations & surgical cutting edges",
    items: [
      { name: "Scissors & Shears", slug: "scissors-shears", code: "CAT-27" },
      { name: "Knives & Scalpels", slug: "knives-scalpel", code: "CAT-11" },
      { name: "Knives & Blades", slug: "knives-blades", code: "CAT-12" },
      { name: "Scalpels", slug: "scalpel", code: "CAT-20" },
      { name: "Chisels & Osteotomes", slug: "chisel-osteotome", code: "CAT-15" },
      { name: "Bone Rongeurs", slug: "rongeurs", code: "CAT-14" },
      { name: "Cutters & Pliers", slug: "cutters-pliers", code: "CAT-09" },
      { name: "Punches & Snares", slug: "punches-snare", code: "CAT-19" },
      { name: "Raspatories", slug: "raspatory", code: "CAT-26" },
    ],
  },
  {
    title: "Holding & Clamping",
    description: "Hemostatic serrations, atraumatic jaws & needle grip matrices",
    items: [
      { name: "Tissue & Hemostatic Forceps", slug: "forceps", code: "CAT-10" },
      { name: "Vascular & Tissue Clamps", slug: "clamps", code: "CAT-22" },
      { name: "Needle Holders (TC & Standard)", slug: "needle-holders", code: "CAT-05" },
      { name: "Surgical Hooks", slug: "hooks", code: "CAT-24" },
      { name: "Extractors", slug: "extractors", code: "CAT-03" },
    ],
  },
  {
    title: "Exposure & Access",
    description: "Self-retaining frames, deep cavity exposure & evacuation",
    items: [
      { name: "Surgical Retractors", slug: "retractors", code: "CAT-06" },
      { name: "Periosteal Elevators", slug: "elevators", code: "CAT-23" },
      { name: "Uterine & Cervical Dilators", slug: "dilators", code: "CAT-16" },
      { name: "Laryngeal & ENT Mirrors", slug: "mirrors", code: "CAT-25" },
      { name: "Tongue Depressors", slug: "tongue-depressor", code: "CAT-28" },
      { name: "Protective Lid Plates", slug: "lid-plate", code: "CAT-18" },
      { name: "Suction Tubes & Cannulas", slug: "suction-tubes", code: "CAT-21" },
    ],
  },
  {
    title: "Probing & Measuring",
    description: "Micro-calibrated diagnostics, tactile feedback & tissue sampling",
    items: [
      { name: "Diagnostic Probes & Directors", slug: "probes", code: "CAT-13" },
      { name: "Uterine & Sound Gauges", slug: "sounds", code: "CAT-07" },
      { name: "Caliper & Measuring Gauges", slug: "calipers", code: "CAT-08" },
      { name: "Surgical Curettes", slug: "curettes", code: "CAT-02" },
      { name: "Biopsy Punches & Forceps", slug: "biopsy-instruments", code: "CAT-01" },
      { name: "Orthopedic Hammers & Mallets", slug: "hammers-mallets", code: "CAT-17" },
      { name: "Instrument Accessories & Trays", slug: "instrument-accessories", code: "CAT-04" },
    ],
  },
];

export const FEATURED_PRODUCT_LINES: FeaturedProductLine[] = [
  {
    title: "Triple-Forged Reusable Series",
    tag: "Flagship Metallurgy",
    description: "Forged from German AISI 420 Martensitic Steel with 1,150°C hot-drop stamping.",
    spec: "Autoclave 134°C · 500+ Cycles",
    href: "/products?grade=Triple+Forged+Premium",
  },
  {
    title: "SUSI Single-Use Sterile Series",
    tag: "Infection Control",
    description: "Sterile individually-pouched instruments eliminating reprocessing liability.",
    spec: "ISO 11137 Gamma · Zero Cross-Contamination",
    href: "/products?grade=Disposable+Single+Use",
  },
  {
    title: "Cantabra Electrosurgery Series",
    tag: "High-Frequency Coagulation",
    description: "Silver alloy heat dissipation tips preventing tissue eschar adhesion.",
    spec: "TiAlN Ceramic Coated · 3kV Insulation",
    href: "/solutions/electrosurgery",
  },
];

export const PRIMARY_NAV_LINKS = [
  { label: "Products", href: "/products", hasMegaMenu: true },
  { label: "Solutions", href: "/solutions", hasMegaMenu: false },
  { label: "Quality & Certifications", href: "/certifications", hasMegaMenu: false },
  { label: "Craft & Origin", href: "/about", hasMegaMenu: false },
  { label: "Contact Works", href: "/contact", hasMegaMenu: false },
];

export const FOOTER_SECTIONS = [
  {
    title: "Clinical Catalog",
    links: [
      { label: "All 28 Clinical Categories", href: "/products" },
      { label: "Triple-Forged Reusable", href: "/products?grade=Triple+Forged+Premium" },
      { label: "SUSI Single-Use Surgical", href: "/products?grade=Disposable+Single+Use" },
      { label: "Cantabra Electrosurgery", href: "/solutions/electrosurgery" },
      { label: "Request Instrument Dossier (RFQ)", href: "/quote" },
    ],
  },
  {
    title: "Compliance & QA",
    links: [
      { label: "Verifiable Certifications Wall", href: "/certifications" },
      { label: "EU MDR 2017/745 Compliance", href: "/certifications#mdr" },
      { label: "ISO 13485:2016 Standard", href: "/certifications#iso" },
      { label: "Nitric Acid Passivation (ASTM A967)", href: "/quality" },
      { label: "Audit Reports & Declarations of Conformity", href: "/certifications#dossier" },
    ],
  },
  {
    title: "OEM & Export Logistics",
    links: [
      { label: "Private Label Manufacturing", href: "/solutions/private-label" },
      { label: "Contract Forging & Tooling", href: "/solutions/contract-forging" },
      { label: "Global Export Corridors", href: "/about#export-map" },
      { label: "Hospital & Distributor Wholesale", href: "/contact?type=wholesale" },
      { label: "Pakistani Domestic COD Orders", href: "/products" },
    ],
  },
  {
    title: "Heritage & Governance",
    links: [
      { label: "Sialkot Forge History (Since 2007)", href: "/about" },
      { label: "Child-Labor Free & CSR Declaration", href: "/sustainability" },
      { label: "Terms of Supply & Guarantee", href: "/terms" },
      { label: "Privacy & Data Protection Policy", href: "/privacy" },
      { label: "Shipping & Returns Policy", href: "/shipping" },
    ],
  },
];
