import type { DeliveryZone } from "./types";

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    code: "ZONE_MAJOR_URBAN",
    name: "Major Metros (Lahore, Karachi, Islamabad, Rawalpindi, Sialkot, Faisalabad, Multan, Peshawar)",
    cities: [
      "Lahore",
      "Karachi",
      "Islamabad",
      "Rawalpindi",
      "Sialkot",
      "Faisalabad",
      "Multan",
      "Peshawar",
    ],
    baseShippingFeePkr: 350,
    freeShippingThresholdPkr: 5000,
    estimatedDelivery: "2–3 Business Days",
    isCodEnabled: true,
  },
  {
    code: "ZONE_REGIONAL",
    name: "Regional Punjab & Sindh Cities (Gujranwala, Bahawalpur, Sukkur, Hyderabad, etc.)",
    cities: [
      "Gujranwala",
      "Bahawalpur",
      "Sargodha",
      "Sahiwal",
      "Sukkur",
      "Hyderabad",
      "Jhelum",
      "Sheikhupura",
      "Kasur",
      "Gujrat",
      "Rahim Yar Khan",
      "Larkana",
      "Nawabshah",
      "Mirpur Khas",
      "Chiniot",
      "Okara",
    ],
    baseShippingFeePkr: 450,
    freeShippingThresholdPkr: 8000,
    estimatedDelivery: "3–5 Business Days",
    isCodEnabled: true,
  },
  {
    code: "ZONE_REMOTE",
    name: "Remote Corridors (Balochistan, KPK High-Valley, AJK & Gilgit-Baltistan)",
    cities: [
      "Quetta",
      "Gwadar",
      "Gilgit",
      "Skardu",
      "Muzaffarabad",
      "Mirpur",
      "Swat",
      "Dera Ismail Khan",
      "Abbottabad",
      "Mardan",
      "Bannu",
      "Turbat",
      "Khuzdar",
      "Zhob",
      "Chitral",
      "Hunza",
      "Kotli",
      "Rawalakot",
    ],
    baseShippingFeePkr: 650,
    freeShippingThresholdPkr: 12000,
    estimatedDelivery: "5–7 Business Days",
    isCodEnabled: true,
  },
  {
    code: "ZONE_EXPRESS_LHR",
    name: "Lahore Central Express (Same-Day / 24h Express Courier Handover)",
    cities: ["Lahore Express"],
    baseShippingFeePkr: 500,
    freeShippingThresholdPkr: 10000,
    estimatedDelivery: "24 Hours Express",
    isCodEnabled: true,
  },
];

export const DEFAULT_DELIVERY_ZONE = DELIVERY_ZONES[0]!;

export const PAKISTAN_PROVINCES = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
  "Azad Jammu & Kashmir",
  "Gilgit-Baltistan",
] as const;

export const POPULAR_CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Sialkot",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Gujranwala",
  "Quetta",
  "Hyderabad",
  "Bahawalpur",
  "Sargodha",
  "Abbottabad",
  "Sukkur",
  "Muzaffarabad",
  "Gilgit",
] as const;

/**
 * Resolves delivery zone matching given city name
 */
export function getZoneForCity(cityName: string): DeliveryZone {
  const clean = cityName.trim().toLowerCase();
  if (!clean) return DEFAULT_DELIVERY_ZONE;

  for (const zone of DELIVERY_ZONES) {
    if (zone.cities.some((c) => c.toLowerCase() === clean)) {
      return zone;
    }
  }

  // If city is not explicitly categorized, default to regional or major urban
  return DELIVERY_ZONES[1] || DEFAULT_DELIVERY_ZONE;
}

/**
 * Computes domestic courier shipping fee based on subtotal and zone threshold
 */
export function calculateShippingFee(
  subtotalPkr: number,
  zone: DeliveryZone,
): { fee: number; isFree: boolean; freeThreshold: number; amountNeededForFree: number } {
  const isFree = subtotalPkr >= zone.freeShippingThresholdPkr;
  const fee = isFree ? 0 : zone.baseShippingFeePkr;
  const amountNeededForFree = Math.max(0, zone.freeShippingThresholdPkr - subtotalPkr);

  return {
    fee,
    isFree,
    freeThreshold: zone.freeShippingThresholdPkr,
    amountNeededForFree,
  };
}

/**
 * Validates Pakistani mobile numbers (03xx-xxxxxxx, +923xxxxxxxxx, or 03xxxxxxxxx)
 */
export function isValidPakistaniPhone(phone: string): boolean {
  if (!phone) return false;
  // Strip whitespace, dashes, parens
  const clean = phone.replace(/[\s\-()]/g, "");
  // Matches: 03001234567 (11 digits starting with 03) or +923001234567 or 923001234567 or 00923001234567
  return (
    /^03\d{9}$/.test(clean) ||
    /^\+923\d{9}$/.test(clean) ||
    /^923\d{9}$/.test(clean) ||
    /^00923\d{9}$/.test(clean)
  );
}

/**
 * Standardizes Pakistani mobile number format to 03xx-xxxxxxx
 */
export function formatPakistaniPhone(phone: string): string {
  const clean = phone.replace(/[\s\-()]/g, "");
  let normalized = clean;

  if (normalized.startsWith("+92")) {
    normalized = `0${normalized.slice(3)}`;
  } else if (normalized.startsWith("92")) {
    normalized = `0${normalized.slice(2)}`;
  } else if (normalized.startsWith("0092")) {
    normalized = `0${normalized.slice(4)}`;
  }

  if (/^03\d{9}$/.test(normalized)) {
    return `${normalized.slice(0, 4)}-${normalized.slice(4)}`;
  }

  return phone;
}
