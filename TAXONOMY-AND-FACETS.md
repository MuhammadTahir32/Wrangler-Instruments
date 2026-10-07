# Surgical Instrument Taxonomy & Facet Dictionary
### Wrangler Surgical Instruments · v1.0
**Status:** Completed (`P0-06`)

This document resolves the catalog categorization and facet standardization across the 758+ instruments in the Wrangler catalog, correcting legacy overlapping categories and establishing clinical specialty groupings for the mega-menu.

---

## 1. Resolution of Legacy Overlapping Categories

During our audit of the legacy WordPress site (PRD §2.1 Screenshot 16), several redundant, confusing categories were identified:

| Legacy Problem | Conflict Details | Unified Solution | Clinical Specialty |
|---|---|---|---|
| **Scalpel / Knife Redundancy** | 3 separate categories: `Knives & Scalpel`, `Knives & Blades`, and `Scalpel` contained identical products. | Merged into single canonical category: **`Scalpels, Knives & Blades`** (`scalpels-blades`) | Cutting & Dissecting |
| **Chisel & Rongeur Merging** | `Rongeurs · Chisel & Osteotome` lumped bone nipping forceps together with chisels. | Separated into **`Chisels & Osteotomes`** (`chisels-osteotomes`) and **`Rongeurs & Bone Cutters`** (`rongeurs`) | Cutting & Dissecting |
| **Suction & Clamp Bundling** | `Suction Tubes · Clamps` bundled aspiration cannulas with occlusion clamps. | Separated into **`Suction Tubes & Cannulas`** (`suction-tubes`) and **`Surgical Clamps`** (`clamps`) | Exposure & Access / Grasping |
| **Diagnostic Instruments** | `Biopsy Instruments` and `Curettes` scattered in alphabetical order. | Grouped under **`Biopsy Punches & Curettes`** (`biopsy-instruments`) | Probing & Measuring |

---

## 2. Four Clinical Specialty Departments (Mega-Menu Architecture)

Instead of forcing users to scroll through 28 disorganized alphabetical items, the header mega-menu (`P4-01`) renders four structured clinical departments:

### Department 1: Cutting & Dissecting
1. **Scissors & Shears** (`scissors-shears`): Metzenbaum, Mayo, Iris, Tenotomy, Bandage/Cast.
2. **Scalpels, Knives & Blades** (`scalpels-blades`): Scalpel handles (#3, #4, #7), surgical blades, micro knives.
3. **Chisels & Osteotomes** (`chisels-osteotomes`): Alexander, Lambotte, Cottle, bone gouges.
4. **Rongeurs & Bone Cutters** (`rongeurs`): Kerrison, Ruskin, Beyer, Liston bone cutters.
5. **Cutters & Pliers** (`cutters-pliers`): Wire cutters, pin pullers, extraction pliers.
6. **Raspatories & Bone Files** (`raspatory-curettes`): Joseph, Cottle, Fomon raspatories.
7. **Punches & Snares** (`punches-snares`): Antrum punches, nasal snares.

### Department 2: Holding & Clamping
1. **Forceps** (`forceps`): Adson, DeBakey, Potts-Smith, Halsted Mosquito, Crile, Kelly, Allis.
2. **Needle Holders** (`needle-holders`): Mayo-Hegar, Crile-Wood, Castroviejo (TC Gold and Surgical grades).
3. **Surgical Clamps** (`clamps`): Satinsky, Cooley, Bulldog, Towel clamps.
4. **Hooks & Tenaculums** (`hooks`): Skin hooks, nerve hooks, Guthrie, Gillies.
5. **Extractors** (`extractors`): Comedone, foreign body, fragment extractors.

### Department 3: Exposure & Access
1. **Retractors** (`retractors`): Weitlaner, Gelpi, Balfour, Senn-Miller, Richardson, Deaver.
2. **Periosteal Elevators** (`elevators`): Freer, Cobb, Key, Langenbeck dissectors.
3. **Dilators & Sounds** (`dilators`): Hegar, Pratt, urethral sounds.
4. **Suction Tubes** (`suction-tubes`): Yankauer, Frazier, Poole abdominal cannulas.
5. **Mirrors & Specula** (`specula-mirrors`): Laryngeal mirrors, nasal specula, vaginal specula.
6. **Access Accessories** (`access-accessories`): Lid plates, cheek retractors, tongue depressors.

### Department 4: Probing & Measuring
1. **Probes & Directors** (`probes-directors`): Grooved directors, probe with eye, Bowman.
2. **Calipers & Gauges** (`calipers-gauges`): Castroviejo calipers, bone calipers, depth gauges.
3. **Biopsy & Curettes** (`biopsy-instruments`): Tischler biopsy punches, adenoid curettes, bone curettes.
4. **Mallets & Percussion** (`mallets-hammers`): Cottle, Mead, Lucae surgical mallets.
5. **Accessories & Trays** (`accessories`): Sterilization baskets, silicone mats, instrument cassettes.

---

## 3. The 11 Procurement Facet Dictionaries

These exact dictionaries power the Postgres database facet tables and disjunctive search filters:

1. **Category**: 23 canonical clinical categories across the 4 specialties.
2. **Family**: Major eponyms (*Adson, Metzenbaum, Mayo-Hegar, Halsted, Weitlaner, Freer, etc.*).
3. **Application**: *General Surgery, Plastic & Reconstructive, Cardiovascular, Orthopedic & Spine, ENT, Ophthalmic, Oral & Maxillofacial, Neurosurgery, OB/GYN, Urology*.
4. **Size (mm & in)**: Discrete length bands (<100mm, 100-140mm, 140-180mm, 180-220mm, >220mm).
5. **Style**: *Straight, Curved, Bayonet, Angled, Double-Ended, Self-Retaining Ratchet*.
6. **Tip Style**: *Delicate, Blunt/Blunt, Sharp/Blunt, Sharp/Sharp, Beveled, Serrated, Fitment #3/#4*.
7. **Tip Type**: *Plain, 1x2 Teeth, 2x3 Teeth, Cross-Serrated, TC Gold (Tungsten Carbide), Non-Stick TiAlN*.
8. **Brand**: *Wrangler*.
9. **Grade**: *Disposable Single Use, Superior, Surgical, Val OR, Triple Forged Premium*.
10. **Material**: *German Stainless Steel (AISI 420/440), Japanese Stainless, Titanium Alloy, Cantabra TiAlN Coated, Standard Surgical Stainless*.
11. **Sterility**: *Non-sterile, Sterile, Sterilized*.
