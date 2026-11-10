/**
 * Customer Account & Auth Unit Test Suite (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import * as supabaseLib from "@/lib/supabase";
import {
  signInCustomer,
  signUpCustomer,
  requestCustomerMagicLink,
  signOutCustomer,
  getStoredUser,
  saveStoredUser,
  getUserAddresses,
  saveUserAddress,
  deleteUserAddress,
  getUserOrders,
  getUserQuotes,
  syncBasketWithAccount,
  reorderFromQuote,
  SEED_PROFILE,
  SEED_ADDRESSES,
  type AccountQuoteSummary,
} from "@/features/account";
import { loadBasketFromStorage, saveBasketToStorage } from "@/features/basket/basket-store";
import type { BasketItem } from "@/features/basket/types";

describe("Account & Authentication Functional Engine (P5-11)", () => {
  beforeEach(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  });

  describe("Authentication Operations", () => {
    it("successfully signs in customer with valid email and initializes session", async () => {
      const res = await signInCustomer({ email: "dr.klaus@charite.de", password: "password123" });

      expect(res.success).toBe(true);
      expect(res.user).toBeDefined();
      expect(res.user?.email).toBe("dr.klaus@charite.de");
      expect(res.user?.is_verified).toBe(true);

      const stored = getStoredUser();
      expect(stored?.email).toBe("dr.klaus@charite.de");
    });

    it("rejects invalid email formats during sign in", async () => {
      const res = await signInCustomer({ email: "invalid-email" });

      expect(res.success).toBe(false);
      expect(res.error).toContain("valid institutional email");
      expect(getStoredUser()).toBeNull();
    });

    it("registers new institutional practitioner account with hospital segment", async () => {
      const res = await signUpCustomer({
        email: "procurement@aga-khan.pk",
        full_name: "Dr. Ayesha Siddiqui",
        company_name: "Aga Khan University Hospital",
        phone: "+92 321 5556677",
      });

      expect(res.success).toBe(true);
      expect(res.user?.full_name).toBe("Dr. Ayesha Siddiqui");
      expect(res.user?.company_name).toBe("Aga Khan University Hospital");
      expect(res.user?.segment).toBe("hospital_institution");

      const stored = getStoredUser();
      expect(stored?.full_name).toBe("Dr. Ayesha Siddiqui");
    });

    it("dispatches passwordless magic link to verified email", async () => {
      const res = await requestCustomerMagicLink("surgeon@mayohospital.pk");

      expect(res.success).toBe(true);
      expect(res.message).toContain("surgeon@mayohospital.pk");
    });

    it("signs out customer and removes session from storage", () => {
      saveStoredUser(SEED_PROFILE);
      expect(getStoredUser()).toBeDefined();

      signOutCustomer();
      expect(getStoredUser()).toBeNull();
    });
  });

  describe("Address Book Management", () => {
    beforeEach(() => {
      saveStoredUser(SEED_PROFILE);
    });

    it("returns seeded clinical destinations when no custom addresses exist", () => {
      const addresses = getUserAddresses();
      expect(addresses.length).toBeGreaterThanOrEqual(2);
      expect(addresses[0]?.city).toBe("Lahore");
    });

    it("saves new delivery address and maintains default shipping flag", () => {
      const saved = saveUserAddress({
        recipient_name: "Dr. Tariq Mahmood",
        company_name: "Jinnah Hospital Surgical Unit 3",
        street_line_1: "Ferozepur Road",
        city: "Lahore",
        state_province: "Punjab",
        phone: "0300-8889999",
        country_code: "PK",
        address_type: "shipping",
        is_default: true,
      });

      expect(saved.id).toBeDefined();
      expect(saved.recipient_name).toBe("Dr. Tariq Mahmood");

      const addresses = getUserAddresses();
      const newlyAdded = addresses.find((a) => a.id === saved.id);
      expect(newlyAdded).toBeDefined();
      expect(newlyAdded?.is_default).toBe(true);

      // Verify other shipping address is no longer default
      const olderShipping = addresses.find((a) => a.id === SEED_ADDRESSES[0]?.id);
      if (olderShipping) {
        expect(olderShipping.is_default).toBe(false);
      }
    });

    it("deletes a saved address by ID", () => {
      const initial = getUserAddresses();
      const targetId = initial[0]?.id;
      expect(targetId).toBeDefined();

      deleteUserAddress(targetId!);
      const updated = getUserAddresses();
      expect(updated.find((a) => a.id === targetId)).toBeUndefined();
    });
  });

  describe("Order & Quote Tracking", () => {
    it("retrieves domestic COD order history with status and courier dockets", () => {
      const orders = getUserOrders();
      expect(orders.length).toBeGreaterThanOrEqual(2);

      const codOrder = orders.find((o) => o.order_number === "WR-2026-000456");
      expect(codOrder).toBeDefined();
      expect(codOrder?.payment_method).toContain("COD");
      expect(codOrder?.delivery_city).toBe("Lahore");
      expect(codOrder?.courier_name).toBe("TCS Express");
      expect(codOrder?.tracking_number).toBe("TCS-9988776655");
    });

    it("retrieves export RFQ dossiers with destinations and Incoterms", () => {
      const quotes = getUserQuotes();
      expect(quotes.length).toBeGreaterThanOrEqual(2);

      const rfq = quotes.find((q) => q.quote_number === "Q-2026-000101");
      expect(rfq).toBeDefined();
      expect(rfq?.destination_country).toBe("Germany");
      expect(rfq?.incoterm).toContain("CIF");
      expect(rfq?.status).toBe("pricing_proposed");
    });
  });

  describe("Basket Sync & Reorder Automation", () => {
    it("synchronizes guest basket into account store without data loss", () => {
      const sampleItem: BasketItem = {
        id: "item-01",
        variant_id: "var-01",
        product_id: "prod-01",
        sku: "WS-RON-150",
        name: "Rongeurs Calibrated Specimen Model 3",
        variant_name: "150mm Curved",
        price_mode: "public",
        price_pkr: 5150,
        cod_eligible: true,
        quantity: 2,
        moq: 1,
        pack_size: 1,
        lead_time_days: 2,
      };

      const synced = syncBasketWithAccount([sampleItem]);
      expect(synced).toHaveLength(1);
      expect(synced[0]?.sku).toBe("WS-RON-150");

      const inStorage = loadBasketFromStorage();
      expect(inStorage).toHaveLength(1);
      expect(inStorage[0]?.quantity).toBe(2);
    });

    it("reorders line items directly from a historical quote into active basket", () => {
      saveBasketToStorage([]); // clear

      const testQuote: AccountQuoteSummary = {
        id: "q-test-01",
        quote_number: "Q-2026-000999",
        created_at: new Date().toISOString(),
        status: "accepted",
        destination_country: "United Kingdom",
        items_count: 2,
        total_amount: "5,000.00",
        currency: "GBP",
        items: [
          { sku: "WS-MET-140", name: "Metzenbaum Dissecting Scissors 140mm", quantity: 20, unit_price: 15 },
          { sku: "WS-FOR-120", name: "Adson Micro Tissue Forceps 120mm", quantity: 30, unit_price: 12 },
        ],
      };

      const updatedBasket = reorderFromQuote(testQuote);

      expect(updatedBasket).toHaveLength(2);
      expect(updatedBasket[0]?.sku).toBe("WS-MET-140");
      expect(updatedBasket[0]?.quantity).toBe(20);
      expect(updatedBasket[1]?.sku).toBe("WS-FOR-120");
      expect(updatedBasket[1]?.quantity).toBe(30);

      // Verify persisted to storage
      const loaded = loadBasketFromStorage();
      expect(loaded).toHaveLength(2);
    });
  });

  describe("VULN-04: Customer Authentication Hardening & Data Isolation", () => {
    it("rejects sign-in attempt when password is empty or missing", async () => {
      const res = await signInCustomer({ email: "victim@hospital.org" });
      expect(res.success).toBe(false);
      expect(res.error).toContain("Password is required");
      expect(getStoredUser()).toBeNull();
    });

    it("rejects sign-in attempt when password is shorter than 6 characters", async () => {
      const res = await signInCustomer({ email: "victim@hospital.org", password: "123" });
      expect(res.success).toBe(false);
      expect(res.error).toContain("at least 6 characters");
      expect(getStoredUser()).toBeNull();
    });

    it("prevents cross-customer data leakage by isolating orders, quotes, and addresses to customer UUID", async () => {
      // Sign in as new customer Klaus
      const klausRes = await signInCustomer({
        email: "klaus@charite.de",
        password: "securePassword123",
      });
      expect(klausRes.success).toBe(true);
      expect(klausRes.user?.id).not.toBe(SEED_PROFILE.id);

      // Klaus must have ZERO orders, ZERO quotes, and ZERO addresses (cannot see Dr. Hamza's seeded records)
      expect(getUserOrders()).toEqual([]);
      expect(getUserQuotes()).toEqual([]);
      expect(getUserAddresses()).toEqual([]);
    });

    it("isolates saved addresses to active customer and prevents access across customer accounts", async () => {
      // 1. Sign in as Klaus and save an address
      const klausRes = await signInCustomer({
        email: "klaus@charite.de",
        password: "securePassword123",
      });
      expect(klausRes.success).toBe(true);

      const klausAddr = saveUserAddress({
        recipient_name: "Dr. Klaus Mueller",
        street_line_1: "Chariteplatz 1",
        city: "Berlin",
        state_province: "Berlin",
        country_code: "DE",
        phone: "+49 30 45050",
        address_type: "shipping",
        is_default: true,
      });

      expect(getUserAddresses()).toHaveLength(1);
      expect(getUserAddresses()[0]?.recipient_name).toBe("Dr. Klaus Mueller");

      // 2. Sign out Klaus and sign in as Aisha
      signOutCustomer();
      expect(getStoredUser()).toBeNull();

      const aishaRes = await signInCustomer({
        email: "aisha@aku.edu.pk",
        password: "password456!",
      });
      expect(aishaRes.success).toBe(true);

      // Aisha must have an empty address book (cannot see Klaus's Berlin address)
      expect(getUserAddresses()).toEqual([]);

      // 3. Switch back to Klaus
      signOutCustomer();
      await signInCustomer({
        email: "klaus@charite.de",
        password: "securePassword123",
      });
      expect(getUserAddresses()).toHaveLength(1);
      expect(getUserAddresses()[0]?.id).toBe(klausAddr.id);
    });
  });

  describe("SEC-AUDIT-03: Address Book Authorization & SEED_PROFILE.id Fallback Defense", () => {
    it("strictly rejects saveUserAddress when unauthenticated and no customerId provided", () => {
      signOutCustomer();
      expect(getStoredUser()).toBeNull();

      expect(() =>
        saveUserAddress({
          recipient_name: "Intruder Clinic",
          street_line_1: "Hackers Alley",
          city: "Lahore",
          phone: "0300-1112222",
          country_code: "PK",
          address_type: "shipping",
          is_default: false,
        }),
      ).toThrow(/Authentication required.*SEC-AUDIT-03/i);
    });

    it("strictly rejects deleteUserAddress when unauthenticated and no customerId provided", () => {
      signOutCustomer();
      expect(getStoredUser()).toBeNull();

      expect(() => deleteUserAddress("addr-1")).toThrow(
        /Authentication required.*SEC-AUDIT-03/i,
      );
    });

    it("preserves SEED_PROFILE addresses unmodified when unauthenticated operations are attempted", () => {
      signOutCustomer();
      const addressesBefore = getUserAddresses(SEED_PROFILE.id);
      expect(addressesBefore.length).toBeGreaterThanOrEqual(2);

      expect(() => deleteUserAddress(addressesBefore[0]!.id)).toThrow();

      const addressesAfter = getUserAddresses(SEED_PROFILE.id);
      expect(addressesAfter).toHaveLength(addressesBefore.length);
      expect(addressesAfter[0]?.id).toBe(addressesBefore[0]?.id);
    });
  });

  describe("AUDIT-13: Customer Authentication Bypass & Mock Profile Elimination", () => {
    it("fails fast on signInCustomer in non-test runtime when Supabase is unconfigured", async () => {
      signOutCustomer();
      const spy = vi.spyOn(supabaseLib, "isSupabaseConfigured").mockReturnValue(false);

      const result = await signInCustomer(
        { email: "dr.hamza@shadmanclinic.pk", password: "arbitrary-password" },
        false, // overrideIsTest = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Authentication service is currently unavailable.*credentials are not configured/i);
      expect(getStoredUser()).toBeNull();

      spy.mockRestore();
    });

    it("fails fast on signUpCustomer in non-test runtime when Supabase is unconfigured", async () => {
      signOutCustomer();
      const spy = vi.spyOn(supabaseLib, "isSupabaseConfigured").mockReturnValue(false);

      const result = await signUpCustomer(
        {
          email: "procurement@cityhospital.pk",
          full_name: "Dr. Production User",
          password: "password123",
          company_name: "City Hospital Lahore",
        },
        false, // overrideIsTest = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/Registration service is currently unavailable.*credentials are not configured/i);
      expect(getStoredUser()).toBeNull();

      spy.mockRestore();
    });

    it("fails fast on requestCustomerMagicLink in non-test runtime when Supabase is unconfigured", async () => {
      const spy = vi.spyOn(supabaseLib, "isSupabaseConfigured").mockReturnValue(false);

      const result = await requestCustomerMagicLink(
        "surgeon@cityhospital.pk",
        false, // overrideIsTest = false (simulates production runtime)
      );

      expect(result.success).toBe(false);
      expect(result.message).toMatch(/Authentication service is currently unavailable.*credentials are not configured/i);

      spy.mockRestore();
    });

    it("sanitizes network/auth failures in non-test runtime and never falls back to mock user profile", async () => {
      signOutCustomer();

      const result = await signInCustomer(
        { email: "intruder@clinic.pk", password: "password123" },
        false, // overrideIsTest = false
      );

      expect(result.success).toBe(false);
      expect(result.error).toMatch(/temporarily unavailable|invalid/i);
      expect(getStoredUser()).toBeNull();
    });
  });
});
