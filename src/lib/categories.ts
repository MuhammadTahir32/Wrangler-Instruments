export interface CategoryMetadata {
  slug: string;
  name: string;
  headline: string;
  shortDescription: string;
  clinicalIndications: string[];
  metallurgySpec: string;
  autoclaveReprocessing: string;
  siblingSlugs: string[];
}

export const CATEGORIES_METADATA: Record<string, CategoryMetadata> = {
  forceps: {
    slug: "forceps",
    name: "Forceps",
    headline: "Hemostatic, Tissue & Dressing Surgical Forceps",
    shortDescription:
      "Precision-aligned microsurgical and general forceps engineered for atraumatic tissue grasping, vascular clamping, and deep-cavity manipulation.",
    clinicalIndications: [
      "Plastic & Reconstructive Microsurgery",
      "Cardiovascular & Thoracic Hemostasis",
      "General Abdominal & Gynecological Surgery",
      "Ophthalmic Fine Suture Handling",
    ],
    metallurgySpec: "German AISI 420 Martensitic Stainless Steel (Rockwell HRC 48–52)",
    autoclaveReprocessing: "Class B Pre-Vacuum Autoclave at 134°C (273°F) for 18 minutes. EN ISO 17665-1 validated.",
    siblingSlugs: ["scissors-shears", "needle-holders", "clamps", "retractors"],
  },
  "scissors-shears": {
    slug: "scissors-shears",
    name: "Scissors & Shears",
    headline: "Dissecting, Operating & Micro-Surgical Scissors",
    shortDescription:
      "Razor-honed surgical scissors featuring tungsten carbide inserts and calibrated shearing angles for clean dissection without tissue drag.",
    clinicalIndications: [
      "Deep Thoracic & Vascular Dissection",
      "Subcutaneous Tissue Undermining",
      "Delicate Suture & Wire Sectioning",
      "Ophthalmic Corneal Incisions",
    ],
    metallurgySpec: "German AISI 420 Steel with Optional Tungsten Carbide (HRA 89–92) Cutting Edges",
    autoclaveReprocessing: "Thermal Disinfection 93°C followed by Pre-Vacuum Autoclave at 134°C.",
    siblingSlugs: ["forceps", "needle-holders", "knives-scalpel", "rongeurs"],
  },
  "needle-holders": {
    slug: "needle-holders",
    name: "Needle Holders",
    headline: "Ergonomic Box-Lock & Ring Needle Holders",
    shortDescription:
      "Cross-serrated and diamond-dusted jaws engineered to prevent needle slippage during high-tension surgical wound closure.",
    clinicalIndications: [
      "Vascular & Micro-Anastomosis Suturing",
      "Deep Pelvic & Abdominal Fascial Closure",
      "Oral & Maxillofacial Suturing",
    ],
    metallurgySpec: "AISI 420 Martensitic Steel with Gold-Plated Handles denoting Tungsten Carbide jaws",
    autoclaveReprocessing: "Reprocessed un-ratcheted in open position at 134°C for 18 minutes.",
    siblingSlugs: ["forceps", "scissors-shears", "clamps", "hooks"],
  },
  retractors: {
    slug: "retractors",
    name: "Retractors",
    headline: "Self-Retaining & Handheld Surgical Retractors",
    shortDescription:
      "Ergonomically contoured retractors providing optimal surgical cavity exposure with minimal focal pressure on surrounding parenchyma.",
    clinicalIndications: [
      "Abdominal Laparotomy & Pelvic Surgery",
      "Orthopedic Joint & Bone Exposure",
      "Spinal & Neurosurgical Access",
    ],
    metallurgySpec: "AISI 304 Austenitic / AISI 420 Martensitic Stainless Steel (Non-glare satin finish)",
    autoclaveReprocessing: "Disassemble articulated components prior to 134°C steam sterilization.",
    siblingSlugs: ["hooks", "clamps", "elevators", "forceps"],
  },
  clamps: {
    slug: "clamps",
    name: "Clamps",
    headline: "Atraumatic Vascular & Intestinal Occlusion Clamps",
    shortDescription:
      "Calibrated DeBakey-style atraumatic serrated jaws designed for secure hemodynamic control without endothelial crushing.",
    clinicalIndications: [
      "Cardiovascular Arterial & Venous Occlusion",
      "Gastrointestinal Bowel Resection",
      "Pediatric Microvascular Clamping",
    ],
    metallurgySpec: "German AISI 420 Stainless Steel with calibrated spring ratchet steps",
    autoclaveReprocessing: "Sterilize in open/unlocked ratchet position at 134°C.",
    siblingSlugs: ["forceps", "needle-holders", "retractors", "suction-tubes"],
  },
  "knives-scalpel": {
    slug: "knives-scalpel",
    name: "Knives & Scalpel",
    headline: "Precision Reusable & Sterile Scalpel Handles",
    shortDescription:
      "Ergonomic fitment-graded handles compatible with standard surgical blades (Fitment No. 3, 4, 7 and micro-blades).",
    clinicalIndications: [
      "Primary Dermal & Fascial Incisions",
      "Micro-Surgical Tissue Scoring",
      "Orthopedic Cartilage Resection",
    ],
    metallurgySpec: "AISI 316 / AISI 420 Stainless Steel with laser-etched metric graduation rulers",
    autoclaveReprocessing: "Standard steam autoclaving at 134°C. Blades discarded per sharp protocols.",
    siblingSlugs: ["knives-blades", "scalpel", "curettes", "scissors-shears"],
  },
  "knives-blades": {
    slug: "knives-blades",
    name: "Knives & Blades",
    headline: "Specialty Micro & Surgical Cutting Blades",
    shortDescription:
      "Ultra-sharp surgical blades designed for controlled micro-incisions and specialized resection.",
    clinicalIndications: ["Dermatology & Plastic Surgery", "Ophthalmic Surgery", "ENT Resection"],
    metallurgySpec: "High-Carbon Surgical Grade Stainless Steel",
    autoclaveReprocessing: "Autoclave safe or sterile single-use disposition depending on model.",
    siblingSlugs: ["knives-scalpel", "scalpel", "curettes"],
  },
  scalpel: {
    slug: "scalpel",
    name: "Scalpel",
    headline: "Surgical Scalpels & Micro-Dissection Handles",
    shortDescription:
      "Standard and specialty scalpels engineered for balance, tactile feedback, and precise incision depths.",
    clinicalIndications: ["General Surgery", "Microsurgery", "Pathology & Anatomy Dissection"],
    metallurgySpec: "AISI 420 Stainless Steel with satin glare-reducing finish",
    autoclaveReprocessing: "Autoclave at 134°C for 18 minutes.",
    siblingSlugs: ["knives-scalpel", "knives-blades", "curettes"],
  },
  curettes: {
    slug: "curettes",
    name: "Curettes",
    headline: "Surgical & Orthopedic Bone Curettes",
    shortDescription:
      "Sharp and semi-sharp cupped working ends engineered for precise tissue debridement, bone biopsy, and cyst evacuation.",
    clinicalIndications: [
      "Orthopedic Joint Preparation & Debridement",
      "Gynecological Diagnostic Biopsy",
      "ENT Adenoid & Sinus Cleaning",
    ],
    metallurgySpec: "German AISI 420 Martensitic Steel with hardened cutting cup rim",
    autoclaveReprocessing: "Steam sterilization at 134°C.",
    siblingSlugs: ["rongeurs", "chisel-osteotome", "elevators", "raspatory"],
  },
  rongeurs: {
    slug: "rongeurs",
    name: "Rongeurs",
    headline: "Single & Double-Action Bone Rongeurs",
    shortDescription:
      "High-leverage compound joint rongeurs designed for rapid, low-effort bone resection and spinal laminectomy.",
    clinicalIndications: [
      "Spinal Laminectomy & Foraminotomy",
      "Orthopedic Trauma & Joint Debridement",
      "Maxillofacial Bone Contouring",
    ],
    metallurgySpec: "German AISI 420 Steel with double-spring tempered linkage",
    autoclaveReprocessing: "Lubricate moving box-joints with medical-grade paraffin oil prior to 134°C sterilization.",
    siblingSlugs: ["chisel-osteotome", "curettes", "cutters-pliers", "hammers-mallets"],
  },
  "chisel-osteotome": {
    slug: "chisel-osteotome",
    name: "Chisel & Osteotome",
    headline: "Calibrated Bone Chisels, Osteotomes & Gouges",
    shortDescription:
      "Impact-resistant blades calibrated with laser-etched depth marks for controlled osteotomies and bone grafting.",
    clinicalIndications: [
      "Reconstructive Osteotomy",
      "Autologous Bone Graft Harvesting",
      "Rhinoplasty & Craniofacial Sculpting",
    ],
    metallurgySpec: "Vacuum-hardened AISI 420 Martensitic Stainless Steel with strike-plate anvil cap",
    autoclaveReprocessing: "134°C steam sterilization.",
    siblingSlugs: ["hammers-mallets", "rongeurs", "raspatory", "elevators"],
  },
  "hammers-mallets": {
    slug: "hammers-mallets",
    name: "Hammers & Mallets",
    headline: "Orthopedic Surgical Mallets & Anvils",
    shortDescription:
      "Balanced surgical mallets with solid steel, lead-filled, or interchangeable autoclavable nylon/PE faces.",
    clinicalIndications: [
      "Driving Osteotomes & Bone Chisels",
      "Intramedullary Nail Seating",
      "Orthopedic Joint Prosthesis Compaction",
    ],
    metallurgySpec: "Solid AISI 304 Stainless Steel core with ergonomic knurled grip",
    autoclaveReprocessing: "Autoclave safe at 134°C. Replaceable heads inspectable per cycle.",
    siblingSlugs: ["chisel-osteotome", "rongeurs", "elevators"],
  },
  elevators: {
    slug: "elevators",
    name: "Elevators",
    headline: "Periosteal & Bone Elevators",
    shortDescription:
      "Beveled, semi-sharp blades for elevating periosteum and clearing soft tissue from bone cortex without cortical gouging.",
    clinicalIndications: [
      "Orthopedic Bone Exposure & Fracture Reduction",
      "Neurosurgical Cranial Flap Elevation",
      "Dental & Maxillofacial Flap Preparation",
    ],
    metallurgySpec: "German AISI 420 Martensitic Steel with polished convex bevels",
    autoclaveReprocessing: "Steam sterilization at 134°C for 18 minutes.",
    siblingSlugs: ["raspatory", "chisel-osteotome", "retractors", "curettes"],
  },
  raspatory: {
    slug: "raspatory",
    name: "Raspatory",
    headline: "Bone Raspatories & Files",
    shortDescription:
      "Fine cross-cut and unidirectional surgical rasps for smoothing osteotomy margins and shaping cartilage.",
    clinicalIndications: [
      "Plastic Rhinoplasty Dorsal Hump Smoothing",
      "Orthopedic Amputation Bone Remodeling",
      "Craniofacial Contour Refinement",
    ],
    metallurgySpec: "High-hardness AISI 420 Steel with micro-milled teeth",
    autoclaveReprocessing: "Ultrasonic cleaning required to remove particulate matter before 134°C autoclave.",
    siblingSlugs: ["elevators", "chisel-osteotome", "curettes"],
  },
  "suction-tubes": {
    slug: "suction-tubes",
    name: "Suction Tubes",
    headline: "Frazier, Yankauer & Poole Surgical Suction Cannulas",
    shortDescription:
      "Luer-lock and serrated barb suction cannulas featuring ergonomic bypass vacuum control holes for fine aspiration.",
    clinicalIndications: [
      "Neurovascular Deep Field Aspiration",
      "General Abdominal Fluid Evacuation",
      "ENT Tonsillectomy & Sinus Clearance",
    ],
    metallurgySpec: "Seamless drawn AISI 304 Austenitic Stainless Steel tubing with electro-polished lumens",
    autoclaveReprocessing: "Flush lumen with enzymatic cleaner prior to standard 134°C steam sterilization.",
    siblingSlugs: ["retractors", "clamps", "probes"],
  },
  probes: {
    slug: "probes",
    name: "Probes",
    headline: "Malleable & Graduated Surgical Probes",
    shortDescription:
      "Flexible and rigid probes featuring bulbous olivary tips for exploring fistulous tracts and navigating vascular structures.",
    clinicalIndications: [
      "Fistula Tracking & Anorectal Surgery",
      "Vascular Exploration & Shunt Verification",
      "ENT Salivary Duct Dilation",
    ],
    metallurgySpec: "Ductile pure silver alloy or annealed AISI 304 Austenitic Stainless Steel",
    autoclaveReprocessing: "Steam sterilization at 134°C.",
    siblingSlugs: ["dilators", "sounds", "hooks"],
  },
  dilators: {
    slug: "dilators",
    name: "Dilators",
    headline: "Urethral, Cervical & Vascular Dilators",
    shortDescription:
      "Graduated Hegar and Pratt dilation sets with mirror-polished transitions designed for gradual atraumatic lumen expansion.",
    clinicalIndications: [
      "Gynecological Cervical Canal Expansion",
      "Urological Urethral Stricture Dilation",
      "Vascular Arteriotomy Preparation",
    ],
    metallurgySpec: "Solid AISI 304 Stainless Steel mirror polished to Ra < 0.2 µm",
    autoclaveReprocessing: "Steam autoclave at 134°C.",
    siblingSlugs: ["sounds", "probes", "retractors"],
  },
  sounds: {
    slug: "sounds",
    name: "Sounds",
    headline: "Diagnostic & Surgical Sounds",
    shortDescription:
      "Smooth curved exploring sounds with metric depth graduations for measuring cavity dimensions and verifying patency.",
    clinicalIndications: ["Urological Bladder Sounding", "Gynecological Uterine Measurement"],
    metallurgySpec: "AISI 304 Stainless Steel with laser-annealed depth markers",
    autoclaveReprocessing: "Autoclave at 134°C for 18 minutes.",
    siblingSlugs: ["dilators", "probes", "curettes"],
  },
  hooks: {
    slug: "hooks",
    name: "Hooks",
    headline: "Nerve, Skin & Tracheal Surgical Hooks",
    shortDescription:
      "Sharp and blunt micro-hooks engineered for delicate nerve mobilization, tendon retraction, and skin margin elevation.",
    clinicalIndications: [
      "Hand & Peripheral Nerve Surgery",
      "Dermatological Plastic Flap Elevation",
      "Emergency Cricothyroidotomy & Tracheostomy",
    ],
    metallurgySpec: "High-tensile AISI 420 Stainless Steel",
    autoclaveReprocessing: "Autoclave at 134°C with tip-protective silicone sleeves.",
    siblingSlugs: ["retractors", "needle-holders", "forceps"],
  },
  "cutters-pliers": {
    slug: "cutters-pliers",
    name: "Cutters & Pliers",
    headline: "Orthopedic Wire, Pin & Plate Cutters",
    shortDescription:
      "Compound-action tungsten carbide cutters engineered to sever Kirschner wires and orthopedic fixator pins up to 3.5mm.",
    clinicalIndications: [
      "Orthopedic Trauma Pin & Wire Cutting",
      "External Fixation Removal",
      "Cerclage Wire Tightening & Contouring",
    ],
    metallurgySpec: "Drop-forged Chrome-Vanadium / AISI 420 body with Tungsten Carbide cutting jaws",
    autoclaveReprocessing: "Clean and dry hinge mechanism, lubricate, autoclave at 134°C.",
    siblingSlugs: ["rongeurs", "chisel-osteotome", "hammers-mallets"],
  },
  "biopsy-instruments": {
    slug: "biopsy-instruments",
    name: "Biopsy Instruments",
    headline: "Endoscopic, Punch & Cervical Biopsy Forceps",
    shortDescription:
      "Precision-sharpened biopsy forceps and punches engineered to excise clean diagnostic specimens without crush artifact.",
    clinicalIndications: [
      "Cervical & Colposcopic Biopsy (Tischler / Kevorkian)",
      "Gastrointestinal Mucosal Punch Biopsy",
      "Dermatological Punch Pathology",
    ],
    metallurgySpec: "German AISI 420 Stainless Steel with laser-ground cutting jaws",
    autoclaveReprocessing: "Ultrasonic bath followed by pre-vacuum steam autoclave at 134°C.",
    siblingSlugs: ["curettes", "punches-snare", "forceps"],
  },
  "punches-snare": {
    slug: "punches-snare",
    name: "Punches & Snare",
    headline: "ENT, Dermal & Sphenoid Punches",
    shortDescription:
      "Circular and Kerrison-style through-cutting punches designed for clean bone and cartilage excision without jamming.",
    clinicalIndications: [
      "ENT Sinus & Turbinate Excision",
      "Dermatological Lesion Punching",
      "Polyp Snaring & Biopsy",
    ],
    metallurgySpec: "AISI 420 Martensitic Steel with micro-ground cutting dies",
    autoclaveReprocessing: "Disassemble through-cutting parts and autoclave at 134°C.",
    siblingSlugs: ["biopsy-instruments", "rongeurs", "curettes"],
  },
  calipers: {
    slug: "calipers",
    name: "Calipers",
    headline: "Castroviejo & Jameson Ophthalmic Calipers",
    shortDescription:
      "Precision micrometric calipers featuring 0.5mm vernier graduations for exacting intraoperative distance and graft measurement.",
    clinicalIndications: [
      "Ophthalmic Strabismus & Corneal Measurement",
      "Plastic Surgery Auricular & Nasal Symmetry",
      "Maxillofacial Osteotomy Planning",
    ],
    metallurgySpec: "Non-magnetic AISI 316 Stainless Steel with laser-etched scale",
    autoclaveReprocessing: "Steam sterilization at 134°C.",
    siblingSlugs: ["probes", "hooks", "needle-holders"],
  },
  "lid-plate": {
    slug: "lid-plate",
    name: "Lid Plate",
    headline: "Ophthalmic & Blepharoplasty Lid Plates",
    shortDescription:
      "Spatulated chrome and steel lid plates designed to safeguard the ocular globe during eyelid surgery and laser procedures.",
    clinicalIndications: [
      "Blepharoplasty Tissue Stabilization",
      "Chalazion Incision & Curettage",
      "Laser Periorbital Shielding",
    ],
    metallurgySpec: "High-polish AISI 304 Stainless Steel or non-reflective anodized titanium",
    autoclaveReprocessing: "Autoclave safe at 134°C.",
    siblingSlugs: ["mirrors", "retractors", "curettes"],
  },
  mirrors: {
    slug: "mirrors",
    name: "Mirrors",
    headline: "Laryngeal, Dental & Surgical Inspection Mirrors",
    shortDescription:
      "Rhodium-coated front-surface examination mirrors designed for zero-distortion optical visualization and anti-fog performance.",
    clinicalIndications: [
      "ENT Indirect Laryngoscopy",
      "Dental & Maxillofacial Intraoral Inspection",
      "Posterior Rhinoscopy",
    ],
    metallurgySpec: "AISI 304 Stainless Steel stem with rhodium-coated optical grade glass",
    autoclaveReprocessing: "Autoclave safe at 134°C (anti-thermal shock cycle).",
    siblingSlugs: ["tongue-depressor", "probes", "suction-tubes"],
  },
  "tongue-depressor": {
    slug: "tongue-depressor",
    name: "Tongue Depressor",
    headline: "Bruenings & Wieder Surgical Tongue Depressors",
    shortDescription:
      "Fenestrated and solid blade depressors providing steady lingual displacement during oropharyngeal and tonsillar interventions.",
    clinicalIndications: [
      "ENT Tonsillectomy & Adenoidectomy",
      "Oral Cavity Examination & Surgery",
      "Anesthesia Airway Inspection",
    ],
    metallurgySpec: "Solid AISI 304 Stainless Steel with satin finish",
    autoclaveReprocessing: "Standard steam autoclaving at 134°C.",
    siblingSlugs: ["mirrors", "retractors", "suction-tubes"],
  },
  "instrument-accessories": {
    slug: "instrument-accessories",
    name: "Instrument Accessories",
    headline: "Sterilization Trays, Silicone Racks & Maintenance",
    shortDescription:
      "DIN-compliant wire mesh sterilization baskets, silicone pin mats, instrument identification tape, and autoclavable lubricants.",
    clinicalIndications: [
      "Central Sterile Services Department (CSSD) Reprocessing",
      "Micro-Surgical Tip Protection during Autoclaving",
      "Instrument Set Organization & Color Coding",
    ],
    metallurgySpec: "AISI 316 Stainless Steel wire mesh with medical-grade heat-resistant silicone",
    autoclaveReprocessing: "Validated for over 500 autoclave cycles at 134°C.",
    siblingSlugs: ["forceps", "scissors-shears", "needle-holders", "retractors"],
  },
  extractors: {
    slug: "extractors",
    name: "Extractors",
    headline: "Orthopedic Hardware, Pin & Comedone Extractors",
    shortDescription:
      "High-torque extractor tools designed for safe extraction of stripped orthopedic screws, intramedullary pins, and foreign bodies.",
    clinicalIndications: [
      "Orthopedic Revision Surgery & Screw Extraction",
      "Foreign Body Retrieval",
      "Dermatological Comedone Removal",
    ],
    metallurgySpec: "Ultra-hard tool steel AISI S7 / AISI 420 with reverse-threaded flute geometry",
    autoclaveReprocessing: "Steam sterilization at 134°C.",
    siblingSlugs: ["cutters-pliers", "rongeurs", "hammers-mallets"],
  },
};

/**
 * Helper to fetch category metadata by slug, falling back to a formatted default.
 */
export function getCategoryBySlug(slug: string): CategoryMetadata {
  const normalized = slug.toLowerCase().trim();
  const existing = CATEGORIES_METADATA[normalized];
  if (existing) return existing;

  const title = normalized
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

  return {
    slug: normalized,
    name: title,
    headline: `${title} Surgical Instruments`,
    shortDescription: `Precision-engineered ${title.toLowerCase()} manufactured to DIN EN ISO 7153-1 standards for operating room and clinical applications.`,
    clinicalIndications: [
      "General Surgery & Clinical Applications",
      "Hospital Operating Room Reprocessing",
      "Specialty Surgical Procedures",
    ],
    metallurgySpec: "German AISI 420 Martensitic Stainless Steel",
    autoclaveReprocessing: "Pre-Vacuum Steam Autoclave at 134°C (273°F) for 18 minutes.",
    siblingSlugs: ["forceps", "scissors-shears", "needle-holders", "retractors"],
  };
}

/**
 * Returns all 28 categories as an array.
 */
export function getAllCategories(): CategoryMetadata[] {
  return Object.values(CATEGORIES_METADATA);
}
