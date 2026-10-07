# Product Photography Standard & 30-SKU Hero Shoot List
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P0-08`)

This document establishes the technical photography standards, specimen plate framing rules, automated normalization pipeline, and priority 30-SKU shoot list for the Wrangler webstore and catalog.

---

## 1. Technical Photography Specification ("The Specimen Plate")

Per **Brand Theme v1.0 (§8.4)**, all instruments are presented as clinical engineering plates rather than consumer retail products.

| Parameter | Standard | Rationale |
|---|---|---|
| **Aspect Ratio** | **4:5 vertical** (e.g. `1200 × 1500 px` master) | Accommodates elongated surgical instruments with millimeter scale callouts. |
| **Canvas Background** | Neutral Steel-50 (`#F5F7F7`) | Prevents blinding pure-white glare and unifies photos across all screen surfaces. |
| **Color Space** | sRGB, 8-bit | Accurate representation of brushed German/Japanese stainless alloys, gold tungsten inserts, and blue titanium coatings. |
| **Shadow Treatment** | Subtle contact drop shadow (`rgba(10, 18, 20, 0.08)`) directly beneath pivot / jaws | Anchors the instrument to the canvas without floating artifacts. |
| **Orientation** | Tip / active working end facing upward (12 o'clock); tool aligned vertically along center axis | Enables immediate visual comparison between sibling SKUs. |
| **Output Formats** | Modern WebP and AVIF with progressive fallback | Sub-100KB per card, responsive srcset (`400w`, `800w`, `1200w`). |

---

## 2. Three Required Image Views per Instrument

1. **View 1: Master Specimen Plate (Full Overview)**:
   * Entire instrument isolated from handle rings to jaw tips.
   * Includes dimension callout line (e.g., `145 mm · 5.7 in`) and SKU top-left in mono.
2. **View 2: Macro Working Tip / Jaw Detail (High Magnification)**:
   * 1:1 macro crop highlighting teeth (1x2 / 2x3), cross-serrations, tungsten carbide pyramid mesh, or TiAlN non-stick coating.
   * Vital for procurement validation.
3. **View 3: Curvature Profile / Articulated Action**:
   * Shows blade curvature (straight vs curved), ratchet engagement, or bayonet offset.

---

## 3. Legacy Image Normalization Pipeline (`P7-02`)

For the ~758 legacy images exported from WooCommerce that cannot be immediately re-photographed:
```
[Raw Legacy Image] 
       │
       ▼ (1. Auto-Trim bounding box to remove excess white borders)
       ▼ (2. Pad & Center onto 4:5 canvas with 12% margin)
       ▼ (3. Unify background to #F5F7F7)
       ▼ (4. Apply subtle synthetic contact shadow beneath metal contours)
       ▼ (5. Compress & generate responsive WebP / AVIF variants)
```

---

## 4. Priority 30-SKU Hero Shoot List

These 30 hero instruments will be shot or sourced to the highest master standard for the Homepage Hero, Category covers, and craft storytelling:

### A. Cutting & Dissecting (8 SKUs)
1. **Metzenbaum Scissors 145mm Curved** (Triple-Forged Premium) — *Hero Storyline Item*
2. **Mayo Dissecting Scissors 170mm Straight** (Surgical Grade)
3. **Iris Micro-Scissors 115mm Curved** (Ophthalmic & Plastic)
4. **Lister Bandage Scissors 180mm** (Heavy duty, blunt safety tip)
5. **SUSI Single-Use Scalpel Handle #3 with Metric Ruler** — *MDR / Solutions Hero*
6. **Alexander Mastoid Chisel 180mm (6mm)** (Orthopedic & ENT)
7. **Kerrison Bone Rongeur 200mm (3mm up-cut 40°)** (Spine Surgery)
8. **Liston Bone Cutting Forceps 190mm Straight**

### B. Holding & Clamping (8 SKUs)
9. **Adson Tissue Forceps 120mm (1x2 Teeth)** — *Top Requested SKU*
10. **Adson Micro-Dressing Forceps 120mm (Plain Serrated)**
11. **DeBakey Atraumatic Vascular Forceps 200mm (2.0mm tip)**
12. **Mayo-Hegar Needle Holder 180mm TC Gold** (Tungsten Carbide inserts)
13. **Castroviejo Micro Needle Holder 140mm Curved with Lock** (Micro-vascular)
14. **Halsted Mosquito Hemostatic Forceps 125mm Curved**
15. **Kelly Hemostatic Forceps 140mm Straight**
16. **Allis Intestinal Tissue Forceps 150mm (4x5 Teeth)**

### C. Exposure & Access (7 SKUs)
17. **Weitlaner Self-Retaining Retractor 130mm (3x4 Blunt Prongs)**
18. **Gelpi Spine Retractor 175mm Sharp**
19. **Senn-Miller Retractor 160mm Double-Ended (3 Prongs / Blunt Blade)**
20. **Freer Periosteal Elevator 180mm Double-Ended (Sharp/Blunt)**
21. **Yankauer Suction Tube 270mm with Removable Tip**
22. **Frazier Suction Cannula 180mm (10 French with Finger Cutoff)**
23. **Cushing Brain Spatula / Retractor 200mm (Flexible)**

### D. Electrosurgery & Advanced Solutions (4 SKUs)
24. **Cantabra TiAlN Coated Bipolar Forceps 200mm Bayonet** — *High-margin OEM*
25. **Non-Stick Bipolar Forceps 180mm Straight (Jeweler 0.5mm tip)**
26. **Monopolar Electrosurgical Knife Electrode (Hex lock, standard fitment)**
27. **Triple-Forged SUSI Procedure Pack Scissors (Sterile pouch)**

### E. Probing & Diagnostic (3 SKUs)
28. **Castroviejo Surgical Caliper 85mm (0–20mm scale)**
29. **Bowman Lacrimal Probe 130mm Double-Ended**
30. **Cottle Bone Mallet 190mm (Lead filled, 300g)**
