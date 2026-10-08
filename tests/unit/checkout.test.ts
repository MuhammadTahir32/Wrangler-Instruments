import { describe, it, expect, beforeEach } from "vitest";
import {
  calculateShippingFee,
  DELIVERY_ZONES,
  formatPakistaniPhone,
  getZoneForCity,
  isValidPakistaniPhone,
} from "@/features/checkout/delivery-zones";
import {
  generateOrderNumber,
  getOrderLocally,
  placeCodOrder,
  fetchOrderDetails,
} from "@/features/checkout/checkout-client";
import type { BasketItem } from "@/features/basket/types";
import type { CodOrderPayload } from "@/features/checkout/types";

describe("Domestic Delivery Zones & Phone Validation Engine (P5-09)", () => {
  it("resolves correct delivery zone for major metros and regional cities", () => {
    const lahoreZone = getZoneForCity("Lahore");
    expect(lahoreZone.code).toBe("ZONE_MAJOR_URBAN");
    expect(lahoreZone.baseShippingFeePkr).toBe(350);

    const karachiZone = getZoneForCity("Karachi");
    expect(karachiZone.code).toBe("ZONE_MAJOR_URBAN");

    const quettaZone = getZoneForCity("Quetta");
    expect(quettaZone.code).toBe("ZONE_REMOTE");
    expect(quettaZone.baseShippingFeePkr).toBe(650);

    const sukkurZone = getZoneForCity("Sukkur");
    expect(sukkurZone.code).toBe("ZONE_REGIONAL");
    expect(sukkurZone.baseShippingFeePkr).toBe(450);

    // Fallback for unrecognized city
    const unknownZone = getZoneForCity("Unlisted Town");
    expect(unknownZone).toBeDefined();
  });

  it("calculates courier shipping fees and free delivery threshold waivers", () => {
    const majorZone = DELIVERY_ZONES[0]!; // Free threshold: PKR 5000, base fee: PKR 350

    // Below threshold: fee applies
    const below = calculateShippingFee(3500, majorZone);
    expect(below.isFree).toBe(false);
    expect(below.fee).toBe(350);
    expect(below.amountNeededForFree).toBe(1500);

    // Equal or above threshold: free shipping
    const exact = calculateShippingFee(5000, majorZone);
    expect(exact.isFree).toBe(true);
    expect(exact.fee).toBe(0);
    expect(exact.amountNeededForFree).toBe(0);

    const above = calculateShippingFee(12500, majorZone);
    expect(above.isFree).toBe(true);
    expect(above.fee).toBe(0);
  });

  it("validates Pakistani mobile numbers strictly", () => {
    // Valid patterns
    expect(isValidPakistaniPhone("03001234567")).toBe(true);
    expect(isValidPakistaniPhone("0321-9876543")).toBe(true);
    expect(isValidPakistaniPhone("+923001234567")).toBe(true);
    expect(isValidPakistaniPhone("00923001234567")).toBe(true);
    expect(isValidPakistaniPhone("+92 300 1234567")).toBe(true);
    expect(isValidPakistaniPhone("0345 1122334")).toBe(true);

    // Invalid patterns
    expect(isValidPakistaniPhone("")).toBe(false);
    expect(isValidPakistaniPhone("02131234567")).toBe(false); // Karachi landline
    expect(isValidPakistaniPhone("04231234567")).toBe(false); // Lahore landline
    expect(isValidPakistaniPhone("1234567890")).toBe(false);
    expect(isValidPakistaniPhone("+447911123456")).toBe(false); // UK mobile
    expect(isValidPakistaniPhone("0300123456")).toBe(false); // Too short (10 digits)
  });

  it("formats valid Pakistani mobile numbers to 03xx-xxxxxxx", () => {
    expect(formatPakistaniPhone("03001234567")).toBe("0300-1234567");
    expect(formatPakistaniPhone("+923001234567")).toBe("0300-1234567");
    expect(formatPakistaniPhone("00923451234567")).toBe("0345-1234567");
  });
});

describe("Cash on Delivery (COD) Client & Storage Engine (P5-09)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  const sampleBasketItems: BasketItem[] = [
    {
      id: "var-01",
      sku: "WR-101-120",
      slug: "adson-forceps-120mm",
      name: "Adson Tissue Forceps 120mm",
      category_name: "Forceps",
      category_slug: "forceps",
      clinical_grade: "operating_room",
      length_mm: 120,
      quantity: 4,
      moq: 1,
      pack_size: 1,
      price_pkr: 1500,
      price_usd: 12,
      is_cod_eligible: true,
      is_quote_only: false,
      primary_image_url: null,
    },
  ];

  it("generates authentic order numbers matching WR-YYYY-NNNNNN", () => {
    const orderNumber = generateOrderNumber();
    expect(orderNumber).toMatch(/^WR-\d{4}-\d{6}$/);
  });

  it("places COD order, computes subtotal and shipping, and persists record", async () => {
    const payload: CodOrderPayload = {
      items: [
        {
          variant_id: "var-01",
          sku: "WR-101-120",
          product_name: "Adson Tissue Forceps 120mm",
          quantity: 4,
          unit_price_pkr: 1500,
        },
      ],
      shipping_address: {
        full_name: "Dr. Zeeshan Haider",
        phone: "0300-9876543",
        province: "Punjab",
        city: "Lahore",
        street_address: "Clinic 12, Jail Road",
        postal_code: "54000",
      },
      guest_info: {
        full_name: "Dr. Zeeshan Haider",
        phone: "0300-9876543",
        email: "haider@clinic.com.pk",
        company_name: "Haider Surgical Hospital",
      },
      delivery_zone_code: "ZONE_MAJOR_URBAN",
      customer_notes: "Call when rider reaches main gate",
    };

    const result = await placeCodOrder(payload, "idem-key-test-1", sampleBasketItems);

    expect(result.orderId).toBeDefined();
    expect(result.orderNumber).toMatch(/^WR-\d{4}-\d{6}$/);
    expect(result.currency).toBe("PKR");
    expect(result.subtotalAmount).toBe(6000); // 4 * 1500
    expect(result.shippingFeeAmount).toBe(0); // 6000 >= 5000 threshold -> Free shipping
    expect(result.totalAmount).toBe(6000);
    expect(result.trackingUrl).toContain(`/order/confirmation/${result.orderNumber}`);

    // Verify storage persistence
    const saved = getOrderLocally(result.orderNumber);
    expect(saved).not.toBeNull();
    expect(saved?.shipping_address.full_name).toBe("Dr. Zeeshan Haider");
    expect(saved?.status).toBe("pending_verification");
    expect(saved?.payment_method).toBe("cod");
    expect(saved?.items).toHaveLength(1);
  });

  it("retrieves demonstration record for unlisted WR- order numbers", async () => {
    const fetched = await fetchOrderDetails("WR-2026-999888");
    expect(fetched).not.toBeNull();
    expect(fetched?.order_number).toBe("WR-2026-999888");
    expect(fetched?.payment_method).toBe("cod");
    expect(fetched?.currency).toBe("PKR");
  });
});
