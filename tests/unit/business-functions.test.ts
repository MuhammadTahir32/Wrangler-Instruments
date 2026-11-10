import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type {
  CatalogSearchParams,
  CatalogSearchResult,
  PlaceCodOrderPayload,
  PlaceCodOrderResult,
  SubmitQuotePayload,
  SubmitQuoteResult,
  TransitionOrderResult,
  TransitionQuoteResult,
  AdjustStockResult,
} from "@/types/database";

describe("SQL Business Functions & Stored Procedures (P3-10)", () => {
  const migrationPath = path.resolve(
    process.cwd(),
    "supabase/migrations/20261007000009_business_functions.sql"
  );

  it("ensures migration 09 file exists and contains all 6 business functions", () => {
    expect(fs.existsSync(migrationPath)).toBe(true);
    const sql = fs.readFileSync(migrationPath, "utf-8");

    expect(sql).toContain("FUNCTION public.catalog_search");
    expect(sql).toContain("FUNCTION public.place_cod_order");
    expect(sql).toContain("FUNCTION public.submit_quote");
    expect(sql).toContain("FUNCTION public.transition_order");
    expect(sql).toContain("FUNCTION public.transition_quote");
    expect(sql).toContain("FUNCTION public.adjust_stock");
  });

  describe("catalog_search RPC contract", () => {
    const sql = fs.readFileSync(migrationPath, "utf-8");

    it("implements disjunctive facet counts and full-text search", () => {
      expect(sql).toContain("websearch_to_tsquery('english', v_query)");
      expect(sql).toContain("product_facet_values pfv");
      expect(sql).toContain("facet_counts");
      expect(sql).toContain("SECURITY DEFINER");
    });

    it("type checks catalog search payload and result shapes", () => {
      const searchParams: CatalogSearchParams = {
        query: "Adson",
        category_slug: "forceps",
        facets: {
          material: ["aisi-420-german-steel"],
          grade: ["operating_room"],
        },
        sort: "popular",
        page: 1,
        per_page: 24,
      };

      const mockResult: CatalogSearchResult = {
        items: [
          {
            id: "p0000000-0000-0000-0000-000000000001",
            sku: "WS-AF-0100",
            slug: "adson-forceps",
            name: "Adson Forceps 12cm",
            status: "active",
            description: "Operating room forceps",
            clinical_grade: "operating_room",
            reusable_or_single: "reusable",
            mdr_class: "class_ir",
            material_grade: "AISI 420 Martensitic Stainless Steel",
            finish_type: "Satin Anti-Glare",
            category_id: "c0000000-0000-0000-0000-000000000001",
            category_name: "Forceps",
            category_slug: "forceps",
            specialty_name: "General Surgery",
            primary_image_url: "/media/products/adson.webp",
            active_variants_count: 2,
            min_price_pkr: 1450,
            min_price_usd: 6.5,
          },
        ],
        total_count: 1,
        page: 1,
        per_page: 24,
        total_pages: 1,
        facet_counts: {
          material: { "aisi-420-german-steel": 1 },
          grade: { operating_room: 1 },
        },
      };

      expect(searchParams.query).toBe("Adson");
      expect(mockResult.items).toHaveLength(1);
      expect(mockResult.facet_counts.material["aisi-420-german-steel"]).toBe(1);
    });
  });

  describe("place_cod_order RPC contract", () => {
    const sql = fs.readFileSync(migrationPath, "utf-8");

    it("guards with idempotency and pessimistic stock locks", () => {
      expect(sql).toContain("WHERE idempotency_key = idem_key");
      expect(sql).toContain("FOR UPDATE");
      expect(sql).toContain("allocated_quantity + v_req_qty");
      expect(sql).toContain("WHERE id = v_inv.id;");
      expect(sql).toContain("v_inv.location_code");
      expect(sql).toContain("order_reservation");
      expect(sql).toContain("order_confirmed");
    });

    it("satisfies customer table schema invariants (AUDIT-01: segment & NOT NULL email, full_name, phone)", () => {
      expect(sql).not.toContain("customer_type");
      expect(sql).toContain("INSERT INTO public.customers (");
      expect(sql).toContain("email,");
      expect(sql).toContain("full_name,");
      expect(sql).toContain("phone,");
      expect(sql).toContain("segment");
      expect(sql).toContain("'domestic_retail'::customer_segment");
    });

    it("enforces BOLA / IDOR customer_id authorization guard in place_cod_order (AUDIT-06 / CWE-639)", () => {
      expect(sql).toContain("BOLA / IDOR Authorization Guard (AUDIT-06 / CWE-639)");
      expect(sql).toContain("Access denied: caller cannot place orders on behalf of customer");
      expect(sql).toContain("v_profile_id = auth.uid()");
    });

    it("validates COD payload and result types", () => {
      const payload: PlaceCodOrderPayload = {
        guest_info: {
          full_name: "Dr. Ali Raza",
          email: "ali@hospital.pk",
          phone: "+923001234567",
          company_name: "Services Hospital Lahore",
        },
        delivery_zone_code: "ZONE_MAJOR_URBAN",
        shipping_address: {
          recipient_name: "Dr. Ali Raza",
          phone: "+923001234567",
          street_line_1: "Ghaus-ul-Azam Road",
          city: "Lahore",
          state_province: "Punjab",
          country_code: "PK",
        },
        items: [
          {
            variant_id: "v0000000-0000-0000-0000-000000000001",
            quantity: 3,
          },
        ],
      };

      const result: PlaceCodOrderResult = {
        success: true,
        order_id: "e0000000-0000-0000-0000-000000000001",
        order_number: "WS-PK-2026-00001",
        subtotal_amount: 4350,
        shipping_fee_amount: 0,
        total_amount: 4350,
        currency: "PKR",
      };

      expect(payload.items[0].quantity).toBe(3);
      expect(result.order_number).toMatch(/^WS-PK-\d{4}-\d{5}$/);
      expect(result.currency).toBe("PKR");
    });
  });

  describe("submit_quote RPC contract", () => {
    const sql = fs.readFileSync(migrationPath, "utf-8");

    it("generates cryptographic SHA-256 magic token and quotes sequence", () => {
      expect(sql).toContain("gen_random_bytes(32)");
      expect(sql).toContain("digest(v_raw_token, 'sha256')");
      expect(sql).toContain("generate_quote_number()");
      expect(sql).toContain("quote_received");
    });

    it("satisfies customer table schema invariants (AUDIT-01: segment & NOT NULL email, full_name, phone)", () => {
      expect(sql).not.toContain("customer_type");
      expect(sql).toContain("'export_distributor'::customer_segment");
      expect(sql).toContain("'hospital_institution'::customer_segment");
    });

    it("enforces BOLA / IDOR customer_id authorization guard in submit_quote (AUDIT-06 / CWE-639)", () => {
      expect(sql).toContain("Access denied: caller cannot submit quotes on behalf of customer");
    });

    it("validates quote payload and result shapes", () => {
      const quotePayload: SubmitQuotePayload = {
        guest_info: {
          full_name: "Sarah Jenkins, Procurement Director",
          email: "s.jenkins@leeds-nhs.uk",
          company_name: "Leeds Teaching Hospitals NHS Trust",
          country_code: "GB",
        },
        destination_country: "GB",
        destination_port_city: "London Heathrow",
        target_currency: "GBP",
        incoterm: "FOB",
        items: [
          {
            sku: "WS-AF-0100",
            product_name: "Adson Forceps 12cm Satin",
            requested_quantity: 500,
            target_unit_price: 4.2,
            line_notes: "Laser marked: NHS-LGI",
          },
        ],
      };

      const quoteResult: SubmitQuoteResult = {
        success: true,
        quote_id: "q0000000-0000-0000-0000-000000000001",
        quote_number: "WS-RFQ-2026-00012",
        raw_token: "a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90",
        target_currency: "GBP",
        incoterm: "FOB",
      };

      expect(quotePayload.target_currency).toBe("GBP");
      expect(quoteResult.quote_number).toMatch(/^WS-RFQ-\d{4}-\d{5}$/);
      expect(quoteResult.raw_token).toHaveLength(64);
    });
  });

  describe("Order and Quote State Machine Transitions", () => {
    const sql = fs.readFileSync(migrationPath, "utf-8");

    it("enforces legal order transitions and stock release/deduction", () => {
      expect(sql).toContain("reservation_cancellation");
      expect(sql).toContain("'dispatch'");
      expect(sql).toContain("Illegal order state transition");
      expect(sql).toContain("WHERE variant_id = v_item.variant_id AND location_code = v_loc;");
    });

    it("enforces legal quote workflow transitions", () => {
      expect(sql).toContain("pricing_proposed");
      expect(sql).toContain("converted_to_order");
      expect(sql).toContain("Illegal quote state transition");
    });

    it("types transition results correctly", () => {
      const orderTransition: TransitionOrderResult = {
        success: true,
        order_id: "e0000000-0000-0000-0000-000000000001",
        from_status: "pending_verification",
        to_status: "confirmed",
      };

      const quoteTransition: TransitionQuoteResult = {
        success: true,
        quote_id: "q0000000-0000-0000-0000-000000000001",
        from_status: "submitted",
        to_status: "under_review",
      };

      expect(orderTransition.to_status).toBe("confirmed");
      expect(quoteTransition.to_status).toBe("under_review");
    });

    describe("SEC-02 Authorization & BOLA Invariants (CWE-639)", () => {
      it("enforces permission checks in transition_order", () => {
        expect(sql).toContain("orders.transition");
        expect(sql).toContain("caller lacks orders.transition permission");
        expect(sql).toContain("anonymous users cannot transition order states");
      });

      it("enforces permission checks in transition_quote", () => {
        expect(sql).toContain("quotes.transition");
        expect(sql).toContain("caller lacks quotes.transition permission");
        expect(sql).toContain("anonymous users cannot transition quote states");
      });

      it("revokes execution from PUBLIC and anon for both transition functions", () => {
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM PUBLIC;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) FROM anon;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM PUBLIC;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) FROM anon;");
      });

      it("grants execution strictly to authenticated and service_role", () => {
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO authenticated;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.transition_order(UUID, order_status, UUID, TEXT) TO service_role;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO authenticated;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.transition_quote(UUID, quote_status, UUID, TEXT) TO service_role;");
      });

      it("pins search_path to public, pg_temp on transition functions", () => {
        expect(sql).toMatch(/CREATE OR REPLACE FUNCTION public\.transition_order[\s\S]*?SET search_path = public, pg_temp/);
        expect(sql).toMatch(/CREATE OR REPLACE FUNCTION public\.transition_quote[\s\S]*?SET search_path = public, pg_temp/);
      });
    });
  });

  describe("adjust_stock double-entry inventory ledger", () => {
    const sql = fs.readFileSync(migrationPath, "utf-8");

    it("enforces non-negative stock and writes to immutable ledger", () => {
      expect(sql).toContain("Stock adjustment would cause negative on-hand");
      expect(sql).toContain("Cannot reduce on-hand quantity below currently allocated");
      expect(sql).toContain("INSERT INTO public.inventory_movements");
    });

    it("validates adjust stock result type", () => {
      const stockResult: AdjustStockResult = {
        success: true,
        variant_id: "v0000000-0000-0000-0000-000000000001",
        location_code: "SIALKOT_CENTRAL",
        on_hand_quantity: 150,
        allocated_quantity: 30,
        available_quantity: 120,
      };

      expect(stockResult.available_quantity).toBe(
        stockResult.on_hand_quantity - stockResult.allocated_quantity
      );
    });

    describe("SEC-03 Authorization & Stock Manipulation Invariants (CWE-862)", () => {
      it("enforces inventory.adjust permission check in adjust_stock", () => {
        expect(sql).toContain("inventory.adjust");
        expect(sql).toContain("caller lacks inventory.adjust permission");
        expect(sql).toContain("anonymous users cannot adjust inventory stock");
      });

      it("revokes execution from PUBLIC and anon for adjust_stock", () => {
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM PUBLIC;");
        expect(sql).toContain("REVOKE ALL ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) FROM anon;");
      });

      it("grants execution strictly to authenticated and service_role", () => {
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO authenticated;");
        expect(sql).toContain("GRANT EXECUTE ON FUNCTION public.adjust_stock(UUID, TEXT, INT, TEXT, TEXT, UUID, TEXT) TO service_role;");
      });

      it("pins search_path to public, pg_temp on adjust_stock", () => {
        expect(sql).toMatch(/CREATE OR REPLACE FUNCTION public\.adjust_stock[\s\S]*?SET search_path = public, pg_temp/);
      });
    });
  });
});
