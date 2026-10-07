import fs from "node:fs";
import path from "node:path";

console.log("Generating Wrangler Surgical Instruments Comprehensive 140-Product Seed Data...");

const categories = [
  { slug: "biopsy-instruments", name: "Biopsy Instruments", specialty: "Gynecology & Oncology", sort: 1,
    products: [
      { name: "Tischler Cervical Biopsy Punch 220mm", sku: "WS-BIO-0101", grade: "operating_room", mdr: "class_iia", mat: "AISI 420 Martensitic Stainless Steel", pkr: 5200, usd: 24.50, cod: true },
      { name: "Kevorkian-Younge Endocervical Biopsy Forceps", sku: "WS-BIO-0102", grade: "operating_room", mdr: "class_iia", mat: "German Stainless Steel (AISI 420)", pkr: 5600, usd: 26.00, cod: true },
      { name: "Schumacher Biopsy Forceps (Curved Jaws)", sku: "WS-BIO-0103", grade: "operating_room", mdr: "class_iia", mat: "AISI 420 Martensitic Stainless Steel", pkr: 6400, usd: 29.50, cod: false },
      { name: "Yeoman Proctologic Biopsy Forceps 350mm", sku: "WS-BIO-0104", grade: "operating_room", mdr: "class_iia", mat: "German Stainless Steel (AISI 420)", pkr: 7200, usd: 34.00, cod: false },
      { name: "Dyste Dermal Punch Biopsy Forceps 140mm", sku: "WS-BIO-0105", grade: "ward", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 3800, usd: 17.50, cod: true }
    ]
  },
  { slug: "curettes", name: "Curettes", specialty: "Dermatology & Orthopedics", sort: 2,
    products: [
      { name: "Fox Dermal Curette Round 3mm", sku: "WS-CUR-0201", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.80, cod: true },
      { name: "Billeau Ear Curette Flexible Loop", sku: "WS-CUR-0202", grade: "ward", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 950, usd: 4.50, cod: true },
      { name: "Brun Bone Curette Oval Size #0", sku: "WS-CUR-0203", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2200, usd: 10.50, cod: true },
      { name: "Sims Uterine Curette Sharp 7mm", sku: "WS-CUR-0204", grade: "operating_room", mdr: "class_iia", mat: "AISI 420 Martensitic Stainless Steel", pkr: 2800, usd: 13.00, cod: true },
      { name: "Kevorkian Endocervical Curette with Basket", sku: "WS-CUR-0205", grade: "operating_room", mdr: "class_iia", mat: "German Stainless Steel (AISI 420)", pkr: 3100, usd: 14.50, cod: false }
    ]
  },
  { slug: "extractors", name: "Extractors", specialty: "Dermatology & ENT", sort: 3,
    products: [
      { name: "Schamberg Comedone Extractor 100mm", sku: "WS-EXT-0301", grade: "ward", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 750, usd: 3.50, cod: true },
      { name: "Unna Comedone Extractor Double-Ended", sku: "WS-EXT-0302", grade: "ward", mdr: "class_i", mat: "Standard Surgical Stainless", pkr: 850, usd: 4.00, cod: true },
      { name: "Saalfeld Comedone Extractor with Lancet", sku: "WS-EXT-0303", grade: "ward", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 1100, usd: 5.20, cod: true },
      { name: "Billeau Foreign Body Extractor Loop 165mm", sku: "WS-EXT-0304", grade: "emergency", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1350, usd: 6.20, cod: true },
      { name: "Buck Foreign Body Ear Extractor Angled", sku: "WS-EXT-0305", grade: "emergency", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.80, cod: true }
    ]
  },
  { slug: "instrument-accessories", name: "Instrument Accessories", specialty: "Sterilization & Central Supply", sort: 4,
    products: [
      { name: "Silicone Pin Mat Autoclave Tray Liner 250x150mm", sku: "WS-ACC-0401", grade: "operating_room", mdr: "class_i", mat: "Medical Grade Silicone", pkr: 1800, usd: 8.50, cod: true },
      { name: "Stainless Steel Sterilization Cassette 10-Tool", sku: "WS-ACC-0402", grade: "operating_room", mdr: "class_i", mat: "AISI 304 Austenitic Stainless Steel", pkr: 4200, usd: 19.50, cod: true },
      { name: "Silicone Instrument Tip Protector Sleeves (Pack of 50)", sku: "WS-ACC-0403", grade: "ward", mdr: "class_i", mat: "Medical Grade Silicone", pkr: 1200, usd: 5.50, cod: true },
      { name: "Medical Lubricant & Rust Inhibitor Spray 500ml", sku: "WS-ACC-0404", grade: "operating_room", mdr: "class_i", mat: "Surgical Mineral Emulsion", pkr: 1650, usd: 7.80, cod: true },
      { name: "Silicone Identification Rings Assorted (Pack of 100)", sku: "WS-ACC-0405", grade: "ward", mdr: "class_i", mat: "Medical Grade Silicone", pkr: 950, usd: 4.20, cod: true }
    ]
  },
  { slug: "needle-holders", name: "Needle Holders", specialty: "General & Cardiovascular", sort: 5,
    products: [
      { name: "Mayo-Hegar Needle Holder 180mm TC Gold", sku: "WS-NH-0501", grade: "operating_room", mdr: "class_ir", mat: "Tungsten Carbide / AISI 420", pkr: 3200, usd: 14.80, cod: true },
      { name: "Castroviejo Micro Needle Holder 140mm Straight TC", sku: "WS-NH-0502", grade: "operating_room", mdr: "class_ir", mat: "Tungsten Carbide / AISI 420", pkr: 6800, usd: 31.50, cod: true },
      { name: "Olsen-Hegar Needle Holder with Scissors 140mm", sku: "WS-NH-0503", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2650, usd: 12.20, cod: true },
      { name: "Crile-Wood Needle Holder Delicate Serrated 150mm", sku: "WS-NH-0504", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2450, usd: 11.50, cod: true },
      { name: "Mathieu Standard Needle Holder Spring Handle 170mm", sku: "WS-NH-0505", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2850, usd: 13.00, cod: true }
    ]
  },
  { slug: "retractors", name: "Retractors", specialty: "General & Orthopedics", sort: 6,
    products: [
      { name: "Weitlaner Self-Retaining Retractor 3x4 Sharp 130mm", sku: "WS-RET-0601", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4600, usd: 21.00, cod: true },
      { name: "Senn-Miller Baby Retractor Double-Ended 160mm", sku: "WS-RET-0602", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 1450, usd: 6.80, cod: true },
      { name: "Army-Navy (US Army) Retractor Set of 2", sku: "WS-RET-0603", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 2200, usd: 10.50, cod: true },
      { name: "Gelpi Perineal Self-Retaining Retractor 180mm", sku: "WS-RET-0604", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4800, usd: 22.50, cod: true },
      { name: "Langenbeck Retractor Blade 30x10mm 210mm", sku: "WS-RET-0605", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 1850, usd: 8.50, cod: true }
    ]
  },
  { slug: "sounds", name: "Sounds", specialty: "Gynecology & Urology", sort: 7,
    products: [
      { name: "Simpson Uterine Sound Graduated cm 320mm", sku: "WS-SND-0701", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1950, usd: 9.00, cod: true },
      { name: "Van Buren Urethral Sound Curve 18 Fr", sku: "WS-SND-0702", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true },
      { name: "Leech Urethral Sound Dilator 22 Fr", sku: "WS-SND-0703", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2500, usd: 11.50, cod: true },
      { name: "Valleix Uterine Sound with Malleable Calibrated Shaft", sku: "WS-SND-0704", grade: "operating_room", mdr: "class_ir", mat: "AISI 420 Martensitic Stainless Steel", pkr: 2150, usd: 9.80, cod: true },
      { name: "Martin Uterine Sound 320mm Silver Finish", sku: "WS-SND-0705", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2300, usd: 10.50, cod: false }
    ]
  },
  { slug: "calipers", name: "Calipers", specialty: "Ophthalmic & Orthopedics", sort: 8,
    products: [
      { name: "Castroviejo Ophthalmic Caliper 0-20mm Ruler Edge", sku: "WS-CAL-0801", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 3400, usd: 15.50, cod: true },
      { name: "Townley Femoral Caliper Vernier 0-100mm", sku: "WS-CAL-0802", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 5800, usd: 26.50, cod: true },
      { name: "Thorpe Ophthalmic Caliper Curved 0-20mm", sku: "WS-CAL-0803", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 3600, usd: 16.50, cod: true },
      { name: "Jameson Muscle Caliper Fine 0-20mm", sku: "WS-CAL-0804", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 3500, usd: 16.00, cod: true },
      { name: "Orthopedic External Bone Caliper 0-150mm", sku: "WS-CAL-0805", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 4900, usd: 22.50, cod: false }
    ]
  },
  { slug: "cutters-pliers", name: "Cutters & Pliers", specialty: "Orthopedics & Maxillofacial", sort: 9,
    products: [
      { name: "Liston Bone Cutting Forceps Straight 190mm", sku: "WS-CUT-0901", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 5200, usd: 24.00, cod: true },
      { name: "Ruskin-Liston Bone Cutter Angled Double Action 180mm", sku: "WS-CUT-0902", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 6800, usd: 31.00, cod: true },
      { name: "Orthopedic Wire Cutting Pliers Tungsten Carbide Jaws", sku: "WS-CUT-0903", grade: "operating_room", mdr: "class_ir", mat: "Tungsten Carbide / AISI 420", pkr: 7400, usd: 34.00, cod: true },
      { name: "End-Cutting Pin & Wire Cutter TC 180mm", sku: "WS-CUT-0904", grade: "operating_room", mdr: "class_ir", mat: "Tungsten Carbide / AISI 420", pkr: 8200, usd: 38.00, cod: false },
      { name: "Flat Nose Surgical Pliers Serrated Jaws 140mm", sku: "WS-CUT-0905", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3200, usd: 14.50, cod: true }
    ]
  },
  { slug: "forceps", name: "Forceps", specialty: "General & Vascular Surgery", sort: 10,
    products: [
      { name: "Adson Tissue Forceps 120mm (1x2 Teeth)", sku: "WS-FOR-1001", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.80, cod: true },
      { name: "Adson-Brown Tissue Forceps 7x7 Teeth 120mm", sku: "WS-FOR-1002", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1750, usd: 8.00, cod: true },
      { name: "DeBakey Atraumatic Vascular Forceps 2.0mm 200mm", sku: "WS-FOR-1003", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3800, usd: 17.50, cod: true },
      { name: "Gerald Micro Tissue Forceps Straight 1x2 Teeth 175mm", sku: "WS-FOR-1004", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2950, usd: 13.50, cod: true },
      { name: "Gillies Skin Hook Dissecting Forceps 1x2 150mm", sku: "WS-FOR-1005", grade: "operating_room", mdr: "class_ir", mat: "Japanese Stainless Steel 410", pkr: 1650, usd: 7.50, cod: true }
    ]
  },
  { slug: "knives-scalpel", name: "Knives & Scalpel", specialty: "General & Orthopedic Surgery", sort: 11,
    products: [
      { name: "Catlin Amputation Knife Double-Edged 160mm Blade", sku: "WS-KNV-1101", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4200, usd: 19.50, cod: false },
      { name: "Liston Amputation Knife Single-Edged 200mm", sku: "WS-KNV-1102", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4600, usd: 21.00, cod: false },
      { name: "Langenbeck Resection Cartilage Knife 180mm", sku: "WS-KNV-1103", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2800, usd: 12.80, cod: true },
      { name: "Graefe Cataract Knife Fine Pointed Blade", sku: "WS-KNV-1104", grade: "operating_room", mdr: "class_ir", mat: "Japanese Stainless Steel 410", pkr: 2200, usd: 10.00, cod: true },
      { name: "Buck Neuroma Knife Angled 150mm", sku: "WS-KNV-1105", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3100, usd: 14.20, cod: true }
    ]
  },
  { slug: "knives-blades", name: "Knives & Blades", specialty: "Consumables & Surgery", sort: 12,
    products: [
      { name: "Sterile Carbon Steel Scalpel Blades #10 (Box of 100)", sku: "WS-BLD-1201", grade: "disposable", mdr: "class_iia", mat: "High Carbon Surgical Steel", pkr: 1650, usd: 7.50, cod: true },
      { name: "Sterile Surgical Scalpel Blades #11 Stab Blade (Box of 100)", sku: "WS-BLD-1202", grade: "disposable", mdr: "class_iia", mat: "High Carbon Surgical Steel", pkr: 1650, usd: 7.50, cod: true },
      { name: "Sterile Surgical Scalpel Blades #15 Curved (Box of 100)", sku: "WS-BLD-1203", grade: "disposable", mdr: "class_iia", mat: "High Carbon Surgical Steel", pkr: 1750, usd: 8.00, cod: true },
      { name: "Micro Blades Miniature Surgical Blade Pack (Box of 24)", sku: "WS-BLD-1204", grade: "disposable", mdr: "class_iia", mat: "Swedish Surgical Stainless", pkr: 3400, usd: 15.50, cod: true },
      { name: "Myringotomy Lance Blade Angular Shaft", sku: "WS-BLD-1205", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1950, usd: 9.00, cod: true }
    ]
  },
  { slug: "probes", name: "Probes", specialty: "ENT & General Surgery", sort: 13,
    products: [
      { name: "Bowman Lacrimal Probe Double-Ended Size 00/0", sku: "WS-PRB-1301", grade: "operating_room", mdr: "class_i", mat: "Sterling Silver / AISI 304", pkr: 1250, usd: 5.80, cod: true },
      { name: "Williams Lacrimal Probe Malleable Double-Ended", sku: "WS-PRB-1302", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1350, usd: 6.20, cod: true },
      { name: "Director and Tongue Tie Probe with Grooved Collar 140mm", sku: "WS-PRB-1303", grade: "ward", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 950, usd: 4.40, cod: true },
      { name: "Fistula Probe with Eye 130mm Sterling Finish", sku: "WS-PRB-1304", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 1100, usd: 5.00, cod: true },
      { name: "Jobson-Horne Ear Probe & Curette 140mm", sku: "WS-PRB-1305", grade: "ward", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 850, usd: 3.90, cod: true }
    ]
  },
  { slug: "rongeurs", name: "Rongeurs", specialty: "Neurosurgery & Spine", sort: 14,
    products: [
      { name: "Kerrison Cervical Laminectomy Punch 3mm 200mm Shaft", sku: "WS-RNG-1401", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 9800, usd: 45.00, cod: false },
      { name: "Ruskin Bone Rongeur Double Action Curved 180mm", sku: "WS-RNG-1402", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 7200, usd: 33.00, cod: true },
      { name: "Beyer Bone Rongeur Slightly Curved 180mm", sku: "WS-RNG-1403", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 6400, usd: 29.50, cod: true },
      { name: "Luer Bone Rongeur Single Action Curved 170mm", sku: "WS-RNG-1404", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4600, usd: 21.00, cod: true },
      { name: "Friedman Delicate Micro Bone Rongeur 140mm", sku: "WS-RNG-1405", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 5200, usd: 24.00, cod: true }
    ]
  },
  { slug: "chisel-osteotome", name: "Chisel & Osteotome", specialty: "Orthopedic Surgery", sort: 15,
    products: [
      { name: "Lambotte Osteotome Flat Thin Straight 15mm Width", sku: "WS-CHI-1501", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2800, usd: 12.80, cod: true },
      { name: "Stille Bone Chisel Hexagonal Handle 10mm Width", sku: "WS-CHI-1502", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3200, usd: 14.50, cod: true },
      { name: "Alexander Mastoid Chisel 180mm (6mm Width)", sku: "WS-CHI-1503", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2900, usd: 13.20, cod: true },
      { name: "Cottle Nasal Osteotome Straight with Depth Marks 4mm", sku: "WS-CHI-1504", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3100, usd: 14.00, cod: true },
      { name: "Sheehan Rhinoplasty Osteotome Hexagonal Handle 6mm", sku: "WS-CHI-1505", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3300, usd: 15.00, cod: true }
    ]
  },
  { slug: "dilators", name: "Dilators", specialty: "Gynecology & Urology", sort: 16,
    products: [
      { name: "Hegar Uterine Dilator Double-Ended 3/4mm", sku: "WS-DIL-1601", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1250, usd: 5.80, cod: true },
      { name: "Pratt Uterine Dilator Double-Ended Oval Tip 13/15 Fr", sku: "WS-DIL-1602", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.60, cod: true },
      { name: "Hank Uterine Dilator Double-Ended Ribbed Stop 11/12 Fr", sku: "WS-DIL-1603", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1550, usd: 7.00, cod: true },
      { name: "Bakes Common Bile Duct Dilator Malleable 3mm", sku: "WS-DIL-1604", grade: "operating_room", mdr: "class_ir", mat: "AISI 420 Martensitic Stainless Steel", pkr: 2200, usd: 10.00, cod: true },
      { name: "Trousseau Tracheal Dilator Three-Blade 140mm", sku: "WS-DIL-1605", grade: "emergency", mdr: "class_iia", mat: "German Stainless Steel (AISI 420)", pkr: 3800, usd: 17.50, cod: true }
    ]
  },
  { slug: "hammers-mallets", name: "Hammers & Mallets", specialty: "Orthopedics & Plastic Surgery", sort: 17,
    products: [
      { name: "Cottle Surgical Mallet Stainless Dual Flat Head 240g", sku: "WS-HAM-1701", grade: "operating_room", mdr: "class_i", mat: "AISI 304 Austenitic Stainless Steel", pkr: 3400, usd: 15.50, cod: true },
      { name: "Mead Bone Mallet Replaceable Nylon Facings 300g", sku: "WS-HAM-1702", grade: "operating_room", mdr: "class_i", mat: "AISI 304 with Medical Delrin", pkr: 4200, usd: 19.00, cod: true },
      { name: "Lucae Compact Orthopedic Bone Mallet 200g", sku: "WS-HAM-1703", grade: "operating_room", mdr: "class_i", mat: "AISI 304 Austenitic Stainless Steel", pkr: 3100, usd: 14.00, cod: true },
      { name: "Gerzog Weighted Lead Core Surgical Mallet 250g", sku: "WS-HAM-1704", grade: "operating_room", mdr: "class_i", mat: "Solid Stainless with Lead Core", pkr: 4800, usd: 22.00, cod: false },
      { name: "Bergmann Solid Heavy Orthopedic Mallet 350g", sku: "WS-HAM-1705", grade: "operating_room", mdr: "class_i", mat: "AISI 304 Austenitic Stainless Steel", pkr: 4500, usd: 20.50, cod: false }
    ]
  },
  { slug: "lid-plate", name: "Lid Plate", specialty: "Ophthalmic & Plastic Surgery", sort: 18,
    products: [
      { name: "Jaeger Lid Plate Stainless Double-Ended Concave/Convex", sku: "WS-LID-1801", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1650, usd: 7.50, cod: true },
      { name: "Desmarres Lid Retractor & Guard Plate Size 2 14mm", sku: "WS-LID-1802", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1850, usd: 8.50, cod: true },
      { name: "Wright Fascia Needle & Eyelid Plate Guide Set", sku: "WS-LID-1803", grade: "operating_room", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 2900, usd: 13.00, cod: true },
      { name: "Castroviejo Eye Speculum and Scleral Guard Plate", sku: "WS-LID-1804", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true },
      { name: "Berke Ptosis Lid Plate with Micro Serrations", sku: "WS-LID-1805", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 2150, usd: 9.80, cod: true }
    ]
  },
  { slug: "punches-snare", name: "Punches & Snare", specialty: "ENT & Otolaryngology", sort: 19,
    products: [
      { name: "Citelli Antrum Bone Punch 3mm Up-Biting 180mm", sku: "WS-PUN-1901", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 6800, usd: 31.00, cod: false },
      { name: "Hajek-Kofler 360-Degree Rotating Sphenoid Punch", sku: "WS-PUN-1902", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 8900, usd: 41.00, cod: false },
      { name: "Krause Ear Polyp Snare Bayonet Shaft with Wire Loop", sku: "WS-PUN-1903", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3800, usd: 17.50, cod: true },
      { name: "Wilde Nasal Snare Angled Shaft with Finger Rings", sku: "WS-PUN-1904", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4100, usd: 18.80, cod: true },
      { name: "Eve Tonsil Snare Ratchet Mechanism with Wire Cannula", sku: "WS-PUN-1905", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4600, usd: 21.00, cod: true }
    ]
  },
  { slug: "scalpel", name: "Scalpel", specialty: "General & Micro Surgery", sort: 20,
    products: [
      { name: "Scalpel Handle #3 Standard Fit for Blades 10-15", sku: "WS-SCL-2001", grade: "operating_room", mdr: "class_i", mat: "AISI 316 Surgical Stainless", pkr: 650, usd: 3.00, cod: true },
      { name: "Scalpel Handle #4 Heavy Fit for Blades 20-25", sku: "WS-SCL-2002", grade: "operating_room", mdr: "class_i", mat: "AISI 316 Surgical Stainless", pkr: 680, usd: 3.10, cod: true },
      { name: "Scalpel Handle #7 Slender Long Reach 160mm", sku: "WS-SCL-2003", grade: "operating_room", mdr: "class_i", mat: "AISI 316 Surgical Stainless", pkr: 850, usd: 3.90, cod: true },
      { name: "Beaver Micro Scalpel Handle Knurled Round Collet 100mm", sku: "WS-SCL-2004", grade: "operating_room", mdr: "class_i", mat: "Titanium Alloy Ti-6Al-4V", pkr: 3200, usd: 14.80, cod: true },
      { name: "Scalpel Handle #3 Graduated with Metric Ruler 125mm", sku: "WS-SCL-2005", grade: "operating_room", mdr: "class_i", mat: "AISI 316 Surgical Stainless", pkr: 920, usd: 4.20, cod: true }
    ]
  },
  { slug: "suction-tubes", name: "Suction Tubes", specialty: "General & ENT Surgery", sort: 21,
    products: [
      { name: "Frazier Suction Tube Angled with Cut-Off Hole 8 Fr", sku: "WS-SUC-2101", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 1650, usd: 7.50, cod: true },
      { name: "Yankauer Rigid Suction Tube with Removable Tip 270mm", sku: "WS-SUC-2102", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 2200, usd: 10.00, cod: true },
      { name: "Poole Abdominal Suction Tube Perforated Outer Sheath 30 Fr", sku: "WS-SUC-2103", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 3400, usd: 15.50, cod: true },
      { name: "Baron Neuro Micro Suction Tube Fine Tip 5 Fr", sku: "WS-SUC-2104", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 1850, usd: 8.50, cod: true },
      { name: "Ferguson Otologic Suction Tube Curved 7 Fr", sku: "WS-SUC-2105", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 1750, usd: 8.00, cod: true }
    ]
  },
  { slug: "clamps", name: "Clamps", specialty: "General & Cardiovascular", sort: 22,
    products: [
      { name: "Kelly Hemostatic Forceps Clamp Curved 140mm", sku: "WS-CLP-2201", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.80, cod: true },
      { name: "Crile Hemostat Clamp Straight Cross-Serrated 140mm", sku: "WS-CLP-2202", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1450, usd: 6.80, cod: true },
      { name: "Halsted Mosquito Clamp Curved Ultra-Fine 125mm", sku: "WS-CLP-2203", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1350, usd: 6.20, cod: true },
      { name: "Rochester-Pean Hemostatic Clamp Straight 180mm", sku: "WS-CLP-2204", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1850, usd: 8.50, cod: true },
      { name: "Kocher Hemostatic Clamp Straight 1x2 Teeth 160mm", sku: "WS-CLP-2205", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1750, usd: 8.00, cod: true }
    ]
  },
  { slug: "elevators", name: "Elevators", specialty: "Orthopedics & Spine", sort: 23,
    products: [
      { name: "Freer Periosteal Elevator Sharp/Blunt 180mm", sku: "WS-ELV-2301", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1650, usd: 7.50, cod: true },
      { name: "Cobb Spinal Bone Elevator Round Knurled Handle 10mm", sku: "WS-ELV-2302", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 3400, usd: 15.50, cod: true },
      { name: "Langenbeck Periosteal Elevator Narrow Curved Blade 190mm", sku: "WS-ELV-2303", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 2200, usd: 10.00, cod: true },
      { name: "Key Periosteal Elevator Wide Curved Edge 12mm", sku: "WS-ELV-2304", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true },
      { name: "Joseph Periosteal Elevator Rhinoplasty Curved 4mm", sku: "WS-ELV-2305", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1850, usd: 8.50, cod: true }
    ]
  },
  { slug: "hooks", name: "Hooks", specialty: "Plastic & ENT Surgery", sort: 24,
    products: [
      { name: "Joseph Skin Hook Single Sharp Prong 160mm", sku: "WS-HOK-2401", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 950, usd: 4.40, cod: true },
      { name: "Guthrie Double Skin Hook 2 Sharp Prongs 130mm", sku: "WS-HOK-2402", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1150, usd: 5.20, cod: true },
      { name: "Gillies Delicate Skin Hook Fine Curve 180mm", sku: "WS-HOK-2403", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1200, usd: 5.50, cod: true },
      { name: "Graefe Strabismus Hook Medium Curve 130mm", sku: "WS-HOK-2404", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1100, usd: 5.00, cod: true },
      { name: "Volkmann Bone Retractor Hook 4 Sharp Prongs 220mm", sku: "WS-HOK-2405", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true }
    ]
  },
  { slug: "mirrors", name: "Mirrors", specialty: "ENT & Dental", sort: 25,
    products: [
      { name: "Rhinolaryngeal Mirror #4 Diameter 20mm with Octagonal Stem", sku: "WS-MIR-2501", grade: "ward", mdr: "class_i", mat: "Rhodium Surface / Stainless", pkr: 1250, usd: 5.80, cod: true },
      { name: "Dental Examination Mirror #5 Front Surface Plane Anti-Fog", sku: "WS-MIR-2502", grade: "ward", mdr: "class_i", mat: "Rhodium Surface / Stainless", pkr: 850, usd: 3.90, cod: true },
      { name: "Michel Laryngeal Mirror with Ball Socket Swivel Joint", sku: "WS-MIR-2503", grade: "ward", mdr: "class_i", mat: "Rhodium Surface / Stainless", pkr: 1650, usd: 7.50, cod: true },
      { name: "Rhinoscopic Post-Nasal Mirror #0 Diameter 10mm", sku: "WS-MIR-2504", grade: "ward", mdr: "class_i", mat: "Rhodium Surface / Stainless", pkr: 1150, usd: 5.20, cod: true },
      { name: "Surgical Mirror Handle Knurled Standard Thread 110mm", sku: "WS-MIR-2505", grade: "ward", mdr: "class_i", mat: "AISI 304 Stainless Steel", pkr: 550, usd: 2.50, cod: true }
    ]
  },
  { slug: "raspatory", name: "Raspatory", specialty: "Orthopedics & Rhinoplasty", sort: 26,
    products: [
      { name: "Cottle Nasal Raspatory Double-Ended Fine/Coarse Teeth", sku: "WS-RSP-2601", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2800, usd: 12.80, cod: true },
      { name: "Joseph Nasal Bone Rasp Cross-Cut Fine Teeth 160mm", sku: "WS-RSP-2602", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2600, usd: 11.90, cod: true },
      { name: "Fomon Dorsal Nasal Rasp Double-Ended 4-Sided Grit", sku: "WS-RSP-2603", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 3400, usd: 15.50, cod: true },
      { name: "Farabeuf Periosteal Raspatory Straight 150mm", sku: "WS-RSP-2604", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true },
      { name: "Doyen Rib Raspatory Contour Anatomical Pair (Left & Right)", sku: "WS-RSP-2605", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 4800, usd: 22.00, cod: false }
    ]
  },
  { slug: "scissors-shears", name: "Scissors & Shears", specialty: "General & Microsurgery", sort: 27,
    products: [
      { name: "Metzenbaum Dissecting Scissors 145mm Curved Satin", sku: "WS-SCI-2701", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2100, usd: 9.50, cod: true },
      { name: "Mayo Dissecting Scissors Straight Heavy Beveled 170mm", sku: "WS-SCI-2702", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2250, usd: 10.20, cod: true },
      { name: "Iris Micro Scissors Straight Delicate 115mm", sku: "WS-SCI-2703", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1350, usd: 6.20, cod: true },
      { name: "Stevens Tenotomy Scissors Curved Blunt Tips 110mm", sku: "WS-SCI-2704", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 1850, usd: 8.50, cod: true },
      { name: "Lister Bandage Shears Angled Probe Safety Tip 180mm", sku: "WS-SCI-2705", grade: "emergency", mdr: "class_i", mat: "Japanese Stainless Steel 410", pkr: 1450, usd: 6.60, cod: true }
    ]
  },
  { slug: "tongue-depressor", name: "Tongue Depressor", specialty: "ENT & Oral Surgery", sort: 28,
    products: [
      { name: "Wieder Tongue Depressor Heart-Shaped Serrated Blade Large", sku: "WS-TNG-2801", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 2400, usd: 11.00, cod: true },
      { name: "Andrews Tongue Depressor with Integrated Suction Channel", sku: "WS-TNG-2802", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 304)", pkr: 3200, usd: 14.50, cod: true },
      { name: "Hartmann Double-Ended Smooth Tongue Blade 150mm", sku: "WS-TNG-2803", grade: "ward", mdr: "class_i", mat: "AISI 420 Martensitic Stainless Steel", pkr: 1150, usd: 5.20, cod: true },
      { name: "Mayo Slotted Fenestrated Tongue Depressor 170mm", sku: "WS-TNG-2804", grade: "operating_room", mdr: "class_i", mat: "German Stainless Steel (AISI 420)", pkr: 1650, usd: 7.50, cod: true },
      { name: "Davis-Boyle Mouth Gag Tongue Blade Size 3 Ribbed", sku: "WS-TNG-2805", grade: "operating_room", mdr: "class_ir", mat: "German Stainless Steel (AISI 420)", pkr: 2800, usd: 12.80, cod: true }
    ]
  }
];

let sql = `-- ====================================================================
-- WRANGLER SURGICAL INSTRUMENTS — MIGRATION 10: COMPREHENSIVE SEED DATA
-- Task: P3-11 · Specification: 03-IMPLEMENTATION-PLAN.md (§7.1, §7.3)
-- 28 Categories × 5 Distinct SKUs (140 Unique Products) · Variants · Stock · Zones · Certificates
-- ====================================================================

-- 1. SEED DELIVERY ZONES (Pakistan Domestic Courier Coverage)
INSERT INTO public.delivery_zones (code, name, cities, base_shipping_fee_pkr, free_shipping_threshold_pkr, estimated_days, is_cod_enabled, is_active)
VALUES
  ('ZONE_MAJOR_URBAN', 'Major Metros (Lahore, Karachi, Islamabad, Sialkot, Rawalpindi)', ARRAY['Lahore', 'Karachi', 'Islamabad', 'Rawalpindi', 'Sialkot', 'Faisalabad', 'Multan', 'Peshawar'], 350.00, 5000.00, '2-3 Business Days', true, true),
  ('ZONE_REGIONAL', 'Regional Punjab & Sindh Cities', ARRAY['Gujranwala', 'Bahawalpur', 'Sargodha', 'Sahiwal', 'Sukkur', 'Hyderabad', 'Jhelum', 'Sheikhupura'], 450.00, 8000.00, '3-5 Business Days', true, true),
  ('ZONE_REMOTE', 'Remote KPK, Balochistan, AJK & Gilgit-Baltistan', ARRAY['Quetta', 'Gwadar', 'Gilgit', 'Skardu', 'Muzaffarabad', 'Mirpur', 'Swat', 'Dera Ismail Khan'], 650.00, 12000.00, '5-7 Business Days', true, true),
  ('ZONE_EXPRESS_LHR', 'Same-Day / Next-Day Express (Lahore Corporate Hub)', ARRAY['Lahore'], 500.00, 10000.00, '24 Hours Express', true, true)
ON CONFLICT (code) DO UPDATE SET
  base_shipping_fee_pkr = EXCLUDED.base_shipping_fee_pkr,
  free_shipping_threshold_pkr = EXCLUDED.free_shipping_threshold_pkr;

-- 2. SEED CERTIFICATES
INSERT INTO public.certificates (slug, name, issuing_body, certificate_number, valid_from, valid_until, scope_description, is_active)
VALUES
  ('iso-13485-2016', 'ISO 13485:2016 Medical Devices QMS', 'TÜV SÜD Product Service GmbH', 'Q5 092734 0012 Rev. 02', '2024-01-15', '2027-01-14', 'Design, manufacture and distribution of sterile and non-sterile reusable surgical instruments.', true),
  ('ce-mdr-class-ir', 'EU MDR 2017/745 Class Ir Certification', 'BSI Group The Netherlands B.V. (NB 2797)', 'MDR 742189 R000', '2023-06-01', '2028-05-31', 'Reusable surgical instruments including scissors, forceps, needle holders and retractors under Regulation (EU) 2017/745.', true),
  ('fda-device-listing', 'US FDA Establishment Registration & Device Listing', 'U.S. Food and Drug Administration', 'FEI: 3004819204 / D392014', '2024-01-01', '2026-12-31', 'Class I surgical devices and manual surgical instruments 21 CFR 878.4800.', true),
  ('ukca-medical', 'UKCA Medical Devices Regulations 2002', 'SGS United Kingdom Limited (AB 0120)', 'UKCA 682014', '2023-09-01', '2028-08-31', 'General and cardiovascular manual surgical hand instruments conformant with UK MDR 2002.', true)
ON CONFLICT (slug) DO NOTHING;

-- 3. SEED STORE SETTINGS
INSERT INTO public.store_settings (key, value, description)
VALUES
  ('store_identity', '{"brand_name":"Wrangler Surgical Instruments","established_year":2007,"origin":"Sialkot, Pakistan","sales_hub":"Lahore, Pakistan"}'::jsonb, 'Corporate brand metadata'),
  ('contact_info', '{"sales_email":"export@wranglersurgical.com","phone":"+92 300 8612345","whatsapp":"+92 300 8612345","headquarters":"Kashmir Road, Pacca Garha, Sialkot 51310, Punjab, Pakistan","lahore_office":"Suit 402, Al-Hafeez Executive, Gulberg III, Lahore"}'::jsonb, 'Official contact and facility addresses'),
  ('financial_settings', '{"default_currency":"PKR","export_currency":"USD","ntn_number":"3194820-7","strn_number":"3277876123456","cod_max_limit_pkr":150000}'::jsonb, 'Commerce and tax rules')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;

-- 4. SEED 28 CATEGORIES & 140 DISTINCT PRODUCTS
DO $$
DECLARE
  v_cat_id UUID;
  v_prod_id UUID;
  v_var_id UUID;
  v_cert_iso_id UUID;
  v_cert_ce_id UUID;
BEGIN
  SELECT id INTO v_cert_iso_id FROM public.certificates WHERE slug = 'iso-13485-2016';
  SELECT id INTO v_cert_ce_id FROM public.certificates WHERE slug = 'ce-mdr-class-ir';
`;

let productCount = 0;

for (const cat of categories) {
  const catDesc = `Precision handcrafted ${cat.name.toLowerCase()} manufactured in Sialkot from certified surgical alloys for clinical excellence in ${cat.specialty}.`;
  sql += `
  -- Category: ${cat.name} (${cat.slug})
  INSERT INTO public.categories (name, slug, specialty, description, is_active, sort_order)
  VALUES ('${cat.name}', '${cat.slug}', '${cat.specialty}', '${catDesc}', true, ${cat.sort})
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, specialty = EXCLUDED.specialty
  RETURNING id INTO v_cat_id;
`;

  for (const prod of cat.products) {
    productCount++;
    const prodSlug = prod.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const prodDesc = `${prod.name}. Handcrafted clinical instrument manufactured in Sialkot, Pakistan. Engineered from ${prod.mat} with satin anti-glare finish. Fully autoclavable and compliant with ${prod.mdr.toUpperCase()} standards.`;
    const imagePath = `/media/products/${prodSlug}/specimen-primary.webp`;

    sql += `
  -- Product ${productCount}: ${prod.name}
  INSERT INTO public.products (
    primary_category_id, sku, slug, name, status, description,
    clinical_grade, reusable_or_single, mdr_class, material_grade, finish_type,
    autoclavable, ce_marked, fda_listed, ukca_marked
  ) VALUES (
    v_cat_id, '${prod.sku}', '${prodSlug}', '${prod.name.replace(/'/g, "''")}', 'active', '${prodDesc.replace(/'/g, "''")}',
    '${prod.grade}', 'reusable', '${prod.mdr}', '${prod.mat}', 'Satin Anti-Glare',
    true, true, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET name = EXCLUDED.name, primary_category_id = EXCLUDED.primary_category_id
  RETURNING id INTO v_prod_id;

  -- Product Image
  INSERT INTO public.product_images (product_id, url, alt_text, is_primary, sort_order)
  VALUES (v_prod_id, '${imagePath}', '${prod.name.replace(/'/g, "''")} - 4:5 Clinical Specimen View', true, 1)
  ON CONFLICT DO NOTHING;

  -- Default Product Variant
  INSERT INTO public.product_variants (
    product_id, sku, name, size_label,
    base_price_pkr, base_price_usd, base_price_eur, base_price_gbp,
    moq_domestic, moq_export, pack_size,
    is_cod_eligible, is_export_eligible, is_active
  ) VALUES (
    v_prod_id, '${prod.sku}-STD', 'Standard Standard Specimen', 'Standard',
    ${prod.pkr}, ${prod.usd}, ${(prod.usd * 0.92).toFixed(2)}, ${(prod.usd * 0.79).toFixed(2)},
    1, 25, 1,
    ${prod.cod}, true, true
  )
  ON CONFLICT (sku) DO UPDATE SET base_price_pkr = EXCLUDED.base_price_pkr, base_price_usd = EXCLUDED.base_price_usd
  RETURNING id INTO v_var_id;

  -- Initial Inventory Level in Central Sialkot Facility
  INSERT INTO public.inventory_levels (variant_id, location_code, on_hand_quantity, allocated_quantity, reorder_threshold)
  VALUES (v_var_id, 'SIALKOT_CENTRAL', 60, 0, 10)
  ON CONFLICT (variant_id, location_code) DO NOTHING;

  -- Regulatory Certificate Bindings
  IF v_cert_iso_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_iso_id)
    ON CONFLICT DO NOTHING;
  END IF;

  IF v_cert_ce_id IS NOT NULL THEN
    INSERT INTO public.product_certificates (product_id, certificate_id)
    VALUES (v_prod_id, v_cert_ce_id)
    ON CONFLICT DO NOTHING;
  END IF;
`;
  }
}

sql += `
END $$;
`;

const migrationOutPath = path.resolve(process.cwd(), "supabase/migrations/20261007000010_seed_data.sql");
const seedOutPath = path.resolve(process.cwd(), "supabase/seed.sql");

fs.writeFileSync(migrationOutPath, sql, "utf-8");
fs.writeFileSync(seedOutPath, sql, "utf-8");

console.log(`✅ Successfully generated seed files!`);
console.log(`   Total Categories: ${categories.length}`);
console.log(`   Total Products: ${productCount}`);
console.log(`   Migration: supabase/migrations/20261007000010_seed_data.sql`);
console.log(`   Seed: supabase/seed.sql`);
