import { describe, it, expect } from "vitest";
import type {
  FacetType,
  FacetValue,
  Certificate,
  InventoryLevel,
  InventoryMovement,
} from "@/types/database";

describe("Facets, Regulatory Certificates & Stock Ledger Modeling", () => {
  it("models procurement facet types and values correctly", () => {
    const materialFacet: FacetType = {
      id: "facet-type-material-01",
      slug: "material",
      name: "Material Alloy",
      filter_type: "multi-select",
      sort_order: 2,
      is_searchable: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const germanSteelValue: FacetValue = {
      id: "facet-val-german-steel-01",
      facet_type_id: materialFacet.id,
      slug: "german-stainless-steel-aisi-420",
      value: "German Stainless Steel (AISI 420)",
      sort_order: 1,
      created_at: new Date().toISOString(),
    };

    expect(materialFacet.slug).toBe("material");
    expect(germanSteelValue.slug).toBe("german-stainless-steel-aisi-420");
    expect(germanSteelValue.facet_type_id).toBe(materialFacet.id);
  });

  it("models regulatory certificates with validity and issuing body", () => {
    const isoCert: Certificate = {
      id: "cert-iso-13485-01",
      slug: "iso-13485-2016",
      name: "ISO 13485:2016 Medical Devices Quality Management",
      issuing_body: "TÜV SÜD",
      certificate_number: "Q5 092471 0001 Rev. 02",
      valid_from: "2024-01-15",
      valid_until: "2027-01-14",
      document_url: "https://documents.wranglersurgical.com/iso-13485-2016.pdf",
      scope_description: "Manufacture and distribution of non-active surgical instruments.",
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    expect(isoCert.is_active).toBe(true);
    expect(isoCert.issuing_body).toBe("TÜV SÜD");
    expect(new Date(isoCert.valid_until).getTime()).toBeGreaterThan(
      new Date(isoCert.valid_from).getTime()
    );
  });

  it("validates inventory levels and available quantity invariants", () => {
    const stockRow: InventoryLevel = {
      id: "inv-sialkot-01",
      variant_id: "variant-forceps-125s",
      location_code: "SIALKOT_CENTRAL",
      on_hand_quantity: 450,
      allocated_quantity: 50,
      reorder_threshold: 100,
      updated_at: new Date().toISOString(),
    };

    const availableQuantity = stockRow.on_hand_quantity - stockRow.allocated_quantity;
    expect(availableQuantity).toBe(400);
    expect(availableQuantity).toBeGreaterThanOrEqual(0);
    expect(stockRow.on_hand_quantity).toBeGreaterThanOrEqual(stockRow.allocated_quantity);
  });

  it("models immutable double-entry movement ledger entries", () => {
    const dispatchMovement: InventoryMovement = {
      id: "mov-0001",
      variant_id: "variant-forceps-125s",
      location_code: "SIALKOT_CENTRAL",
      delta: -50,
      reason: "dispatch",
      reference_id: "ORD-2026-0042",
      actor_id: "staff-dispatch-manager",
      notes: "Export order dispatched to Heathrow Air Cargo",
      created_at: new Date().toISOString(),
    };

    expect(dispatchMovement.delta).toBe(-50);
    expect(dispatchMovement.reason).toBe("dispatch");
    expect(dispatchMovement.reference_id).toBe("ORD-2026-0042");
  });
});
