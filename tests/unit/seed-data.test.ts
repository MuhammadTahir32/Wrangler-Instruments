import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Production Seed Data Suite (P3-11: 28 Categories × 5 Products = 140 SKUs)", () => {
  const seedPath = path.resolve(process.cwd(), "supabase/seed.sql");
  const migrationPath = path.resolve(
    process.cwd(),
    "supabase/migrations/20261007000010_seed_data.sql"
  );
  const taxonomyPath = path.resolve(process.cwd(), "data/taxonomy.json");

  it("ensures seed.sql and migration 10 exist and are non-empty", () => {
    expect(fs.existsSync(seedPath)).toBe(true);
    expect(fs.existsSync(migrationPath)).toBe(true);

    const seedContent = fs.readFileSync(seedPath, "utf-8");
    expect(seedContent.length).toBeGreaterThan(10000);
  });

  it("verifies all 28 exact legacy categories are seeded in taxonomy order", () => {
    const seedContent = fs.readFileSync(seedPath, "utf-8");
    const taxonomy = JSON.parse(fs.readFileSync(taxonomyPath, "utf-8"));

    expect(taxonomy.categories).toHaveLength(28);

    for (const cat of taxonomy.categories) {
      expect(seedContent).toContain(`'${cat.slug}'`);
      expect(seedContent).toContain(`'${cat.name}'`);
    }

    const categoryInsertMatches = seedContent.match(/INSERT INTO public\.categories/g);
    expect(categoryInsertMatches).toHaveLength(28);
  });

  it("verifies all 183 distinct surgical products are seeded across all 28 categories", () => {
    const seedContent = fs.readFileSync(seedPath, "utf-8");

    const productInsertMatches = seedContent.match(/INSERT INTO public\.products/g);
    expect(productInsertMatches).toHaveLength(183);

    const variantInsertMatches = seedContent.match(/INSERT INTO public\.product_variants/g);
    expect(variantInsertMatches).toHaveLength(183);

    const inventoryInsertMatches = seedContent.match(/INSERT INTO public\.inventory_levels/g);
    expect(inventoryInsertMatches).toHaveLength(183);
  });

  it("verifies domestic delivery zones and regulatory certificates", () => {
    const seedContent = fs.readFileSync(seedPath, "utf-8");

    expect(seedContent).toContain("ZONE_MAJOR_URBAN");
    expect(seedContent).toContain("ZONE_REGIONAL");
    expect(seedContent).toContain("ZONE_REMOTE");
    expect(seedContent).toContain("ZONE_EXPRESS_LHR");

    expect(seedContent).toContain("iso-13485-2016");
    expect(seedContent).toContain("ce-mdr-class-ir");
    expect(seedContent).toContain("fda-device-listing");
    expect(seedContent).toContain("ukca-medical");
  });

  it("verifies corporate store settings and Sialkot warehouse inventory", () => {
    const seedContent = fs.readFileSync(seedPath, "utf-8");

    expect(seedContent).toContain("store_identity");
    expect(seedContent).toContain("Wrangler Surgical Instruments");
    expect(seedContent).toContain("SIALKOT_CENTRAL");
    expect(seedContent).toContain("Satin Anti-Glare");
  });
});
