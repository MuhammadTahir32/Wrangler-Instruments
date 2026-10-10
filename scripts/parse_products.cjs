const fs = require('fs');
const path = require('path');

const mdContent = fs.readFileSync('All docs/All products info.md', 'utf8');
const taxonomy = JSON.parse(fs.readFileSync('data/taxonomy.json', 'utf8'));

// Build a map of CAT-XX to category_slug
const catMap = {
  'CAT-27': 'scissors-shears',
  'CAT-11': 'knives-scalpel',
  'CAT-12': 'knives-blades',
  'CAT-20': 'scalpel',
  'CAT-15': 'chisel-osteotome',
  'CAT-14': 'rongeurs',
  'CAT-69': 'cutters-pliers',
  'CAT-19': 'punches-snare',
  'CAT-26': 'raspatory',
  'CAT-10': 'forceps',
  'CAT-22': 'clamps',
  'CAT-05': 'needle-holders',
  'CAT-24': 'hooks',
  'CAT-03': 'extractors',
  'CAT-06': 'retractors',
  'CAT-23': 'elevators',
  'CAT-16': 'dilators',
  'CAT-25': 'mirrors',
  'CAT-28': 'tongue-depressor',
  'CAT-18': 'lid-plate',
  'CAT-21': 'suction-tubes',
  'CAT-13': 'probes',
  'CAT-07': 'sounds',
  'CAT-08': 'calipers',
  'CAT-02': 'curettes',
  'CAT-01': 'biopsy-instruments',
  'CAT-17': 'hammers-mallets',
  'CAT-04': 'instrument-accessories'
};

const lines = mdContent.split('\n');
let currentCatSlug = null;
const catalog = [];
let idx = 1;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trim();
  
  if (line.startsWith('### CAT-')) {
    const match = line.match(/### (CAT-\d+)/);
    if (match && catMap[match[1]]) {
      currentCatSlug = catMap[match[1]];
    }
  }
  
  if (line.startsWith('| WR-') && currentCatSlug) {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length >= 6) {
      const sku = parts[1];
      const name = parts[2];
      const shape = parts[3];
      const lengthStr = parts[4];
      const diff = parts[5];
      
      // Extract length in mm
      let length_mm = 140; // default
      const mmMatch = lengthStr.match(/(\d+)\s*mm/);
      if (mmMatch) {
        length_mm = parseInt(mmMatch[1], 10);
      } else if (lengthStr.includes('×')) {
        const xMatch = lengthStr.match(/×\s*(\d+)\s*mm/);
        if (xMatch) length_mm = parseInt(xMatch[1], 10);
      } else if (lengthStr.match(/(\d+)\s*mm/i)) {
        length_mm = parseInt(lengthStr.match(/(\d+)\s*mm/i)[1], 10);
      }

      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      
      const isDisposable = name.includes('Blade No.') || name.includes('Single-Use');
      
      // Check if product is specific or generic
      let price = 1500 + (Math.floor(Math.random() * 5) * 200);
      if (isDisposable) price = 300;
      
      // Get category image index based on how many items we already have for this category
      const catItemsCount = catalog.filter(c => c.category_slug === currentCatSlug).length;
      // We limit to max 5 distinct svg images per category as per the spec, loop back if more
      const imageIndex = (catItemsCount % 5) + 1;

      catalog.push({
        sku,
        name,
        slug,
        category_slug: currentCatSlug,
        length_mm,
        length_inch: parseFloat((length_mm / 25.4).toFixed(2)),
        family: name.split(' ')[0],
        application: diff,
        style: shape,
        tip_style: "Standard",
        tip_type: "Standard",
        brand: "Wrangler Surgical",
        grade: isDisposable ? "Disposable Single Use" : "Operating Room Grade",
        material: isDisposable ? "Carbon Steel" : "AISI 420 Stainless Steel",
        sterility: isDisposable ? "Sterile Single-Use" : "Reusable",
        price_mode: "cod",
        price_pkr: price,
        cod_eligible: true,
        moq: isDisposable ? 100 : 10,
        pack_size: isDisposable ? 100 : 1,
        lead_time_days: 7,
        images: [
          `/products/${currentCatSlug}/product-${imageIndex}.jpg`
        ],
        certifications: ["ISO 13485:2016", "CE Mark"]
      });
    }
  }
}

fs.writeFileSync('data/sample-catalog.json', JSON.stringify(catalog, null, 2));

console.log(`Successfully parsed ${catalog.length} products into data/sample-catalog.json`);
