import type { ResourceArticle } from "./types";

export const RESOURCE_ARTICLES: ResourceArticle[] = [
  {
    slug: "care-sterilization-of-equipment",
    code: "REF-GUIDE-01",
    title: "Care & Sterilization Protocol for Reusable Surgical Instruments",
    subtitle: "Complete clinical guidelines on decontamination, ultrasonic cavitation, steam autoclaving, and ASTM A967 chemical passivation to prevent corrosion and joint seizure.",
    excerpt: "A comprehensive protocol on chemical passivation, ultrasonic debridement, and autoclave loading to extend instrument longevity and ensure patient safety.",
    category: "clinical_guides",
    categoryLabel: "Clinical Protocols & IFU",
    readTime: "6 MIN READ",
    publishedDate: "October 2026",
    isFeatured: true,
    author: {
      name: "Tariq Mahmood",
      title: "Head of Metallurgical Quality Assurance",
      credentials: "M.Sc. Materials Metallurgy · ISO 13485 Lead Auditor",
    },
    reviewer: {
      name: "Dr. Ayesha Siddiqui",
      title: "Central Sterile Supply Department (CSSD) Advisor",
      certification: "Certified Registered Central Service Technician (CRCST)",
    },
    metaDescription: "Standard clinical reprocessing protocol for reusable surgical instruments. Step-by-step instructions for ultrasonic cleaning, 134°C steam autoclaving, lubrication, and ASTM A967 passivation.",
    sections: [
      {
        id: "point-of-use",
        sectionNumber: "§01",
        title: "Point-of-Use Decontamination & Enzymatic Pre-Treatment",
        content: [
          "Instrument care begins in the operating room immediately following the completion of the surgical procedure. Blood, body fluids, saline, and cellular debris contain chloride ions that initiate rapid pitting corrosion on martensitic stainless steel if permitted to dry onto instrument surfaces.",
          "Within 15 minutes post-procedure, instruments must be pre-treated with a neutral pH (pH 7.0–8.5) enzymatic foam or gel spray. Saline solution must never be used for wiping, soaking, or holding instruments, as sodium chloride directly attacks the passive chromium oxide barrier layer.",
          "Hinged instruments (forceps, clamps, needle holders, and scissors) must be kept unlatched in the open position to ensure full exposure of the box-lock or joint interface to the decontamination chemistry.",
        ],
        callout: {
          type: "warning",
          title: "Critical Saline Prohibition",
          text: "Never submerge surgical steel instruments in physiological saline (0.9% NaCl). Chloride ions actively penetrate micro-crevices in box locks, resulting in stress corrosion cracking and premature instrument fracture.",
        },
      },
      {
        id: "ultrasonic-cleaning",
        sectionNumber: "§02",
        title: "Ultrasonic Cavitation & Mechanical Debridement",
        content: [
          "Following automated washer-disinfector cycles or manual gross soil removal, instruments should undergo ultrasonic cavitation. Ultrasonic waves (typically 35–45 kHz) create millions of microscopic vacuum bubbles that implode against metal surfaces, pulling stubborn micro-debris out of serrations, teeth, and box locks.",
          "Ultrasonic baths must always be degassed for 5 to 10 minutes prior to processing instrument loads. Failure to degas reduces cavitation efficiency by up to 60% due to dissolved atmospheric gases absorbing acoustic energy.",
          "Dissimilar metals must never be co-bathed. Placing martensitic steel instruments (e.g. 400-series scissors) together with austenitic stainless steel (e.g. 300-series retractors) or brass/aluminum in an electrolyte solution creates galvanic cells, leading to surface electrolytic etching and irreversible black staining.",
        ],
        table: {
          caption: "Recommended Reprocessing Stage Parameters",
          headers: ["Stage", "Chemistry / Solution", "Temperature Range", "Duration"],
          rows: [
            ["Enzymatic Pre-Treatment", "Multi-enzyme neutral foam (pH 7.2–8.0)", "20°C – 25°C (Ambient)", "Spray within 15 min"],
            ["Ultrasonic Cavitation", "Neutral non-ionic detergent (pH 7.0–8.5)", "38°C – 48°C (Do not exceed 50°C)", "8 – 12 minutes"],
            ["Demineralized Rinse", "Deionized / Reverse Osmosis water (<10 µS/cm)", "45°C – 55°C", "3 – 5 minutes"],
            ["Lubrication (Milking)", "Water-soluble mineral-oil emulsion (autoclavable)", "Ambient", "30-second immersion"],
          ],
        },
      },
      {
        id: "steam-autoclaving",
        sectionNumber: "§03",
        title: "Steam Sterilization & Cycle Parameters (ISO 17664)",
        content: [
          "Wrangler surgical instruments are precision-engineered to withstand rigorous steam autoclaving in accordance with ISO 17664 and EN 285 standards. Pre-vacuum steam cycles are strongly recommended over gravity displacement autoclaves to ensure complete air evacuation from complex lumina and box locks.",
          "Standard operating cycle: Pre-vacuum saturated steam at 134°C (273°F) for a minimum holding plateau of 3.5 to 5.0 minutes at 2.1 to 2.2 bar pressure, followed by a minimum 20-minute drying phase.",
          "Moisture retention post-cycle is the primary driver of water-spotting and micro-rusting. Wet packs must never be accepted into sterile storage; instrument trays must remain inside the chamber until complete dry-cycle cooling is achieved.",
        ],
        callout: {
          type: "standard",
          title: "Water Quality Standard (EN 285 Annex B)",
          text: "Steam generator feed water must have an electrical conductivity below 5.0 µS/cm and silica content below 0.1 mg/L. Boiler chemical carryover or hard tap water leaves iridescent blue/brown mineral films mistakenly identified as steel tarnishing.",
        },
      },
      {
        id: "passivation-metallurgy",
        sectionNumber: "§04",
        title: "Passivation Restoration & ASTM A967 Standards",
        content: [
          "Stainless steel does not stay stainless through passive inertness; its corrosion resistance relies upon a continuous, 1–3 nanometer thin chromium oxide (Cr2O3) passive layer formed by reacting chromium with atmospheric oxygen.",
          "Repetitive processing in alkaline hospital detergents and exposure to surgical coagulants gradually strips free chromium from the surface. In our Sialkot manufacturing works, instruments undergo citric and nitric passivation conforming to ASTM A967 / ASTM F899.",
          "For clinical longevity, healthcare facilities should periodically inspect instrument luster and, if slight discoloration occurs, implement an approved hospital-grade acid-reconditioning rinse to strip surface free iron and regenerate the chromium oxide film.",
        ],
        table: {
          caption: "ASTM Passivation Chemical Specifications",
          headers: ["Method", "Acid Formulation", "Operating Temp", "Passive Film Depth"],
          rows: [
            ["ASTM A967 Citric IV", "Citric Acid 4–10 wt% + Chelators", "45°C – 60°C", "2.2 – 2.8 nm (Cr:Fe > 1.8)"],
            ["ASTM A967 Nitric II", "Nitric Acid 20–25 vol% + Sodium Dichromate", "50°C – 55°C", "2.0 – 2.5 nm (Cr:Fe > 1.5)"],
            ["ASTM F86 Medical", "Ultrasonic Citric Decontamination", "55°C", "Sub-surface free iron = 0 ppm"],
          ],
        },
      },
      {
        id: "lubrication-inspection",
        sectionNumber: "§05",
        title: "Instrument Milking, Articulation & Sharpness Testing",
        content: [
          "Before sterile wrapping, all hinged instruments must be treated with an autoclavable, water-soluble surgical instrument lubricant (often termed 'instrument milk'). Never use industrial machine lubricants or silicone sprays, as they are not steam-permeable and prevent effective steam contact with the underlying steel.",
          "Cutting edge integrity test: Metzenbaum and Mayo scissors should smoothly sever latex/synthetic test material across the entire blade length to the distal tip without snagging or bunching. Any blade pulling indicates dullness or loose joint alignment requiring factory recalibration.",
          "Needle holders must be tested by clamping a 2-0 suture needle in the first ratchet tooth. The needle should not rotate or deflect when manual torque is applied. Tungsten carbide inserts must be inspected under 5× magnification for micro-fractures or diamond-pyramid serration wear.",
        ],
      },
    ],
    relatedInstruments: [
      {
        sku: "WS-SCI-0101",
        name: "Metzenbaum Dissecting Scissors Curved 145mm",
        category: "Scissors & Shears",
        material: "AISI 420 Martensitic Steel",
        finish: "Satin Anti-Glare",
        image: "/media/products/metzenbaum-dissecting-scissors-curved-145mm/specimen-primary.webp",
        href: "/products/metzenbaum-dissecting-scissors-curved-145mm",
      },
      {
        sku: "WS-BIO-0103",
        name: "Schumacher Biopsy Forceps (Curved Jaws)",
        category: "Biopsy Instruments",
        material: "German Stainless Steel (AISI 420)",
        finish: "Satin Anti-Glare",
        image: "/media/products/schumacher-biopsy-forceps-curved-jaws/specimen-primary.webp",
        href: "/products/schumacher-biopsy-forceps-curved-jaws",
      },
      {
        sku: "WS-NH-0402",
        name: "Mayo-Hegar Tungsten Carbide Needle Holder 180mm",
        category: "Needle Holders",
        material: "AISI 410 Steel + TC Jaws",
        finish: "Gold-Plated Ring Handle",
        image: "/media/products/mayo-hegar-tc-needle-holder-180mm/specimen-primary.webp",
        href: "/products/mayo-hegar-tc-needle-holder-180mm",
      },
    ],
  },
  {
    slug: "how-electrosurgery-works",
    code: "REF-GUIDE-02",
    title: "How Electrosurgery Works: Monopolar vs Bipolar Principles & Safety",
    subtitle: "A clinical engineering analysis of high-frequency radiofrequency waveforms, thermal tissue dynamics, stray capacitance mitigation, and Cantabra non-stick alloy mechanics.",
    excerpt: "A clinical comparison of high-frequency coagulation waveforms, thermal spread mitigation, and Cantabra non-stick alloy mechanics for electrosurgical safety.",
    category: "biomedical_engineering",
    categoryLabel: "Biomedical Engineering",
    readTime: "8 MIN READ",
    publishedDate: "October 2026",
    author: {
      name: "Engr. Hamza Farooq",
      title: "Biomedical Engineering Director",
      credentials: "B.Sc. Biomedical Eng · Clinical Electrosurgery Specialist",
    },
    reviewer: {
      name: "Tariq Mahmood",
      title: "Head of Metallurgical Quality Assurance",
      credentials: "M.Sc. Materials Metallurgy · ISO 13485 Lead Auditor",
    },
    metaDescription: "Detailed engineering guide comparing monopolar and bipolar electrosurgical principles. Understand RF current density, coagulation waveforms, thermal spread, and insulation safety.",
    sections: [
      {
        id: "rf-principles",
        sectionNumber: "§01",
        title: "Biophysical Fundamentals of Radiofrequency Current",
        content: [
          "Electrosurgery operates on the principle of converting high-frequency alternating electrical current (RF) into localized intracellular thermal energy. While standard mains electricity operates at 50/60 Hz — a frequency range that induces fatal neuromuscular excitation and cardiac fibrillation — electrosurgical generators operate at frequencies between 300 kHz and 3.3 MHz.",
          "At frequencies exceeding 300 kHz, biological nerve and muscle cell membranes cannot depolarize rapidly enough to react. Electrical current passes through bodily tissue purely as resistive thermal energy without causing involuntary muscular contraction or shock.",
          "The surgical tissue effect (cutting vs coagulation vs fulguration) is governed by current density (I/A) and generator waveform modulation. Continuous, unmodulated sine waves produce rapid intracellular vaporization (>100°C) resulting in clean tissue incision without extensive lateral charring.",
        ],
        callout: {
          type: "standard",
          title: "Faraday Effect Threshold",
          text: "Electrosurgical generators operate strictly above 300,000 cycles per second. This safely bypasses the human neuro-muscular depolarization threshold while channeling maximum thermal kinetic energy into tissue hydration boiling.",
        },
      },
      {
        id: "monopolar-vs-bipolar",
        sectionNumber: "§02",
        title: "Monopolar vs Bipolar Circuit Architecture",
        content: [
          "In a monopolar electrosurgical circuit, current flows from the electrosurgical generator through an active electrode (e.g. blade, needle, or suction coagulator), focuses at high density at the surgical site, disperses through the patient's body tissues, and collects at a broad-area patient return electrode (grounding pad) before returning to the generator.",
          "In a bipolar circuit, both the active and return functions are integrated directly into the opposing tines of a single surgical instrument (such as bipolar forceps). High-frequency current passes exclusively through the narrow volume of tissue grasped between the instrument tips, requiring no dispersive grounding pad.",
          "Bipolar systems drastically reduce the risk of unintended alternate-site burns, making them the mandatory clinical standard for neurosurgery, microsurgery, ophthalmic procedures, and patients fitted with cardiac pacemakers or implantable defibrillators.",
        ],
        table: {
          caption: "Technical Comparison: Monopolar vs Bipolar Modalities",
          headers: ["Operational Parameter", "Monopolar Circuit", "Bipolar Circuit"],
          rows: [
            ["Current Path", "Generator → Active Tip → Patient Body → Return Pad → Generator", "Generator → Tine A → Target Tissue → Tine B → Generator"],
            ["Grounding Pad Required?", "Yes (Mandatory split-conductive CQM pad)", "No (Circuit contained within forceps tips)"],
            ["Typical Voltage Range", "1,000 V to 4,000 V peak-to-peak", "200 V to 600 V peak-to-peak"],
            ["Lateral Thermal Spread", "2.0 mm – 5.5 mm depending on power and duration", "0.5 mm – 1.5 mm (Highly localized)"],
            ["Pacemaker Safety", "High risk of EMI interference; consult cardiology", "Preferred safe clinical choice"],
          ],
        },
      },
      {
        id: "thermal-spread-cantabra",
        sectionNumber: "§03",
        title: "Thermal Spread Mitigation & Cantabra Non-Stick Alloys",
        content: [
          "One of the primary hazards in electrosurgical coagulation is tissue adherence to instrument tips. When desiccation occurs, proteins denature and adhere to hot stainless steel. Pulling the forceps away frequently tears the freshly coagulated vessel, causing secondary re-hemorrhage.",
          "Wrangler manufactures advanced bipolar forceps utilizing solid silver-copper Cantabra alloys. Silver exhibits exceptionally high thermal conductivity (406 W/m·K compared to 15 W/m·K for stainless steel), enabling the instrument tips to rapidly dissipate residual heat into the surrounding shank.",
          "Because the tip cools immediately upon energy deactivation, coagulated tissue never carbonizes or fuses to the alloy face. Surgeons achieve clean, repeatable vascular occlusion without continuous intraoperative scraping or saline irrigation.",
        ],
        callout: {
          type: "metallurgy",
          title: "Thermal Dissipation Ratio",
          text: "Wrangler Cantabra silver-alloy tips conduct heat 27 times faster than standard AISI 304/420 surgical steel, lowering peak tip surface retention below the 80°C protein carbonization threshold.",
        },
      },
      {
        id: "dielectric-insulation",
        sectionNumber: "§04",
        title: "Dielectric Insulation Testing & CSSD Safety Verification",
        content: [
          "Laparoscopic and open electrosurgical instruments are coated with specialized dielectric polyamide or polytetrafluoroethylene (PTFE) heat-shrink insulation. This non-conductive barrier isolates high-voltage currents up to 6,000 V.",
          "Microscopic pinholes, micro-cracks, and insulation hairline fractures often cannot be identified by naked-eye inspection. During high-voltage coagulation, current can arc through a 0.1 mm insulation pinhole directly into bowel or viscera outside the surgeon's field of view (capacitive coupling or direct arcing).",
          "All electrosurgical instruments must undergo high-voltage porosity testing (such as a 2.5 kV to 4.5 kV high-frequency spark scan) in the CSSD department prior to each packaging cycle to guarantee zero dielectric breakdown.",
        ],
      },
    ],
    relatedInstruments: [
      {
        sku: "WS-BIP-0701",
        name: "Jeweller Bipolar Forceps Straight 110mm (Micro Tip)",
        category: "Clamps & Forceps",
        material: "Cantabra Silver Alloy + Polyamide Insulation",
        finish: "Mirror Polish Non-Stick Tips",
        image: "/media/products/jeweller-bipolar-forceps-micro-110mm/specimen-primary.webp",
        href: "/products/jeweller-bipolar-forceps-micro-110mm",
      },
      {
        sku: "WS-BIP-0704",
        name: "Bayonet Bipolar Forceps Non-Stick 190mm",
        category: "Clamps & Forceps",
        material: "Solid Silver Core + Insulated Shaft",
        finish: "Satin Anti-Glare",
        image: "/media/products/bayonet-bipolar-forceps-nonstick-190mm/specimen-primary.webp",
        href: "/products/bayonet-bipolar-forceps-nonstick-190mm",
      },
      {
        sku: "WS-ELC-0902",
        name: "Electrosurgical Monopolar Pencil with Smoke Evacuation",
        category: "Instrument Accessories",
        material: "Reinforced Medical ABS + Stainless Blade",
        finish: "Medical Grade Yellow/Blue Rocker",
        image: "/media/products/monopolar-pencil-smoke-evacuation/specimen-primary.webp",
        href: "/products/monopolar-pencil-smoke-evacuation",
      },
    ],
  },
  {
    slug: "types-of-surgical-instruments",
    code: "REF-GUIDE-03",
    title: "Classification of Surgical Instruments: Functional Anatomy & Metallurgy",
    subtitle: "A detailed clinical taxonomy analyzing the four primary functional categories of surgery, metallurgical differences between martensitic and austenitic steels, and Rockwell Hardness ratings.",
    excerpt: "Analyzing the metallurgical differences between AISI 410, 420, and 440 alloys for cutting edge retention and fracture toughness across surgical disciplines.",
    category: "materials_science",
    categoryLabel: "Metallurgy & Materials Science",
    readTime: "7 MIN READ",
    publishedDate: "October 2026",
    author: {
      name: "Tariq Mahmood",
      title: "Head of Metallurgical Quality Assurance",
      credentials: "M.Sc. Materials Metallurgy · ISO 13485 Lead Auditor",
    },
    reviewer: {
      name: "Engr. Hamza Farooq",
      title: "Biomedical Engineering Director",
      credentials: "B.Sc. Biomedical Eng · Clinical Electrosurgery Specialist",
    },
    metaDescription: "Comprehensive clinical and metallurgical guide to surgical instruments. Explore cutting, clamping, retracting, and probing tools, alongside AISI alloy grades and Rockwell HRC ratings.",
    sections: [
      {
        id: "four-classes",
        sectionNumber: "§01",
        title: "The Four Functional Classes of Surgical Instrumentation",
        content: [
          "Operating room instrumentation is classified into four fundamental biomechanical categories based on clinical objective and physical tissue interaction: Cutting & Dissecting, Clamping & Occluding, Grasping & Holding, and Retracting & Exposing.",
          "1. Cutting & Dissecting: Scalpels, scissors, osteotomes, rongeurs, and dermatomes designed to divide biological tissues or bone with clean, atraumatic borders.",
          "2. Clamping & Occluding: Hemostats, vascular clamps, and bulldog clamps engineered to temporarily compress vessels or hollow viscera to halt hemorrhage without crushing endothelial walls.",
          "3. Grasping & Holding: Tissue forceps, allis clamps, and needle holders designed to stabilize delicate anatomical structures or manipulate suture needles with zero rotational slippage.",
          "4. Retracting & Exposing: Handheld and self-retaining retractors that displace overlying soft tissue, muscle bundles, or visceral organs to provide unobstructed illumination and exposure of the operative field.",
        ],
      },
      {
        id: "metallurgical-alloys",
        sectionNumber: "§02",
        title: "Surgical Metallurgy: Martensitic vs Austenitic Stainless Steels",
        content: [
          "Not all surgical steel is created equal. The physical demands of a dissecting scissor blade (which requires extreme hardness and edge retention) are diametrically opposed to those of an abdominal retractor blade (which requires ductility, malleability, and non-magnetic corrosion resistance).",
          "Martensitic Stainless Steels (AISI 410, 420A, 420B, 420C): These alloys contain 0.15% to 0.40% carbon and approximately 12% to 14% chromium. Through precision vacuum quenching and tempering, martensitic steel achieves high crystalline hardness. It is the mandatory alloy family for all cutting blades, jaw teeth, and ratcheted box-lock instruments.",
          "Austenitic Stainless Steels (AISI 304, 316, 316L): Austenitic grades contain nickel (8% to 14%) and lower carbon content (<0.03% in 316L). They cannot be hardened by heat treatment, but provide extraordinary corrosion resistance against aggressive physiological electrolytes. Austenitic steel is specified for retractors, specula, bowls, and cannulas.",
        ],
        table: {
          caption: "ASTM F899 Surgical Steel Alloy Matrix",
          headers: ["Alloy Designation", "Crystal Structure", "Carbon %", "Chromium %", "Primary Surgical Application"],
          rows: [
            ["AISI 410", "Martensitic", "0.08 – 0.15%", "11.5 – 13.5%", "Forceps shanks, retractors, hemostat handles"],
            ["AISI 420B / 420C", "Martensitic", "0.26 – 0.36%", "12.0 – 14.0%", "Precision dissecting scissors, rongeurs, chisels"],
            ["AISI 440A / 440C", "Martensitic", "0.65 – 1.20%", "16.0 – 18.0%", "Micro-surgical scalpels, dermatome blades, trephines"],
            ["AISI 316L", "Austenitic", "≤ 0.03%", "16.0 – 18.0% + 2% Mo", "Suction tubes, rib spreaders, malleable retractors"],
            ["Tungsten Carbide (TC)", "Sintered Cermet", "N/A (WC + Co binder)", "N/A", "Scissor cutting blade inserts, needle holder jaw tiles"],
          ],
        },
      },
      {
        id: "rockwell-hardness",
        sectionNumber: "§03",
        title: "Rockwell Hardness (HRC) Ratings & Edge Longevity",
        content: [
          "Hardness in surgical instruments is quantified using the Rockwell C scale (HRC). Correct heat treatment represents a calibrated balance: if steel is heat-treated too soft (<48 HRC), scissors will dull within three procedures; if hardened too aggressively (>58 HRC), the alloy becomes brittle and subject to catastrophic stress fracture during bone surgery.",
          "Wrangler dissecting scissors are triple-tempered to 52–54 HRC for standard surgical scissors, while our Tungsten Carbide (TC) inserts reach 68–72 HRC. This sintered cermet material retains razor-sharp cutting geometry through more than 300 clinical autoclave cycles without requiring re-grinding.",
          "Golden ring handles universally designate instruments fitted with Tungsten Carbide jaws, providing immediate recognition in the operating theater.",
        ],
        callout: {
          type: "standard",
          title: "The Gold Ring Standard",
          text: "International surgical standard: Gold-plated finger rings signify Tungsten Carbide inserts. Black handles designate SuperCut scissors (one razor-edge blade paired with one micro-serrated blade).",
        },
      },
      {
        id: "box-lock-mechanics",
        sectionNumber: "§04",
        title: "Box Lock vs Screw Joint Biomechanics",
        content: [
          "The mechanical articulation joint is the primary failure point in surgical clamps and scissors. Two principal joint designs dominate modern surgery:",
          "1. Box Lock Joint: One shank passes directly through a precision-milled slot in the opposing shank, held by an integral pivot rivet. Box locks distribute bilateral jaw stress across two parallel bearing walls, preventing jaw misalignment or cross-scissoring under heavy clinical loads. This is the hallmark of genuine Sialkot drop-forged hemostats.",
          "2. Screw Joint: Two individual halves held together by a threaded central fastener. Common in dissecting scissors, screw joints allow fine calibration of blade tension, ensuring silky cutting resistance from proximal pivot to distal tip.",
        ],
      },
    ],
    relatedInstruments: [
      {
        sku: "WS-SCI-0102",
        name: "Mayo Stille Dissecting Scissors Straight 150mm",
        category: "Scissors & Shears",
        material: "AISI 420B High-Carbon Martensitic",
        finish: "Satin Anti-Glare",
        image: "/media/products/mayo-stille-dissecting-scissors-straight-150mm/specimen-primary.webp",
        href: "/products/mayo-stille-dissecting-scissors-straight-150mm",
      },
      {
        sku: "WS-RET-0301",
        name: "Langenbeck Retractor 220mm Blade 35x11mm",
        category: "Retractors",
        material: "AISI 316L Austenitic Steel",
        finish: "Satin Anti-Glare",
        image: "/media/products/langenbeck-retractor-220mm/specimen-primary.webp",
        href: "/products/langenbeck-retractor-220mm",
      },
      {
        sku: "WS-RON-0501",
        name: "Liston Bone Cutting Forceps 190mm",
        category: "Rongeurs & Bone Cutters",
        material: "AISI 420C Martensitic Steel",
        finish: "Satin Matte Non-Reflective",
        image: "/media/products/liston-bone-cutting-forceps-190mm/specimen-primary.webp",
        href: "/products/liston-bone-cutting-forceps-190mm",
      },
    ],
  },
];

export function getArticleBySlug(slug: string): ResourceArticle | undefined {
  // Support aliases for care guide
  if (slug === "care-and-sterilization-guide") {
    slug = "care-sterilization-of-equipment";
  }
  return RESOURCE_ARTICLES.find((art) => art.slug === slug);
}

export function getArticlesByCategory(category: string): ResourceArticle[] {
  if (category === "all") return RESOURCE_ARTICLES;
  return RESOURCE_ARTICLES.filter((art) => art.category === category);
}
