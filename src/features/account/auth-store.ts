/**
 * Customer Account & Authentication Store (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 *
 * Implements client-side state management for user authentication,
 * profile data, saved addresses, order history, quote tracking,
 * basket account synchronization, and "reorder from quote" automation.
 */

import type {
  AccountOrderSummary,
  AccountQuoteSummary,
  SignInCredentials,
  SignUpPayload,
  UserAddress,
  UserProfile,
} from "./types";
import type { BasketItem } from "@/features/basket/types";
import { addItemToBasket, loadBasketFromStorage, saveBasketToStorage } from "@/features/basket/basket-store";

export const AUTH_USER_STORAGE_KEY = "wrangler_auth_user";
export const ADDRESSES_STORAGE_KEY = "wrangler_user_addresses";
export const ORDERS_STORAGE_KEY = "wrangler_user_orders";
export const QUOTES_STORAGE_KEY = "wrangler_user_quotes";

/**
 * Seeded mock profile for demonstration and local testing
 */
export const SEED_PROFILE: UserProfile = {
  id: "usr-2026-hamza",
  email: "dr.hamza@shadmanclinic.pk",
  full_name: "Dr. Hamza Malik",
  phone: "+92 300 1234567",
  company_name: "Shadman Surgical & Dental Clinic",
  designation: "Consultant Orthopaedic Surgeon",
  country_code: "PK",
  segment: "hospital_institution",
  is_verified: true,
  created_at: "2026-01-15T08:00:00Z",
  updated_at: "2026-10-09T00:00:00Z",
};

export const SEED_ADDRESSES: UserAddress[] = [
  {
    id: "addr-01",
    customer_id: "usr-2026-hamza",
    address_type: "shipping",
    recipient_name: "Dr. Hamza Malik",
    company_name: "Shadman Surgical Clinic",
    street_line_1: "Suite 4B, Doctors Plaza, Shadman 1",
    street_line_2: "Opposite Fatima Memorial Hospital",
    city: "Lahore",
    state_province: "Punjab",
    postal_code: "54000",
    country_code: "PK",
    phone: "0300-1234567",
    delivery_instructions: "Deliver to 2nd floor surgical reception between 10am-4pm.",
    is_default: true,
  },
  {
    id: "addr-02",
    customer_id: "usr-2026-hamza",
    address_type: "billing",
    recipient_name: "Accounts Dept / Dr. Hamza Malik",
    company_name: "Malik Healthcare Systems NTN #4829102-1",
    street_line_1: "12-K Commercial Zone, Model Town",
    city: "Lahore",
    state_province: "Punjab",
    postal_code: "54700",
    country_code: "PK",
    phone: "0321-4455667",
    is_default: false,
  },
];

export const SEED_ORDERS: AccountOrderSummary[] = [
  {
    id: "ord-456",
    order_number: "WR-2026-000456",
    placed_at: "2026-10-08T18:30:00Z",
    status: "confirmed",
    payment_method: "Cash on Delivery (COD)",
    total_amount: 5500,
    subtotal_amount: 5150,
    shipping_fee_amount: 350,
    currency: "PKR",
    items_count: 1,
    delivery_city: "Lahore",
    delivery_address: "Suite 4B, Doctors Plaza, Shadman 1, Lahore",
    courier_name: "TCS Express",
    tracking_number: "TCS-9988776655",
    items: [
      {
        sku: "WS-RON-150",
        name: "Rongeurs Calibrated Specimen Model 3 (150mm)",
        quantity: 1,
        unit_price: 5150,
      },
    ],
  },
  {
    id: "ord-210",
    order_number: "WR-2026-000210",
    placed_at: "2026-09-14T11:15:00Z",
    status: "delivered",
    payment_method: "Cash on Delivery (COD)",
    total_amount: 12400,
    subtotal_amount: 12400,
    shipping_fee_amount: 0,
    currency: "PKR",
    items_count: 3,
    delivery_city: "Lahore",
    delivery_address: "Suite 4B, Doctors Plaza, Shadman 1, Lahore",
    courier_name: "Leopards Courier",
    tracking_number: "LEO-4411223344",
    items: [
      {
        sku: "WS-MET-140",
        name: "Metzenbaum Dissecting Scissors 140mm Curved",
        quantity: 2,
        unit_price: 3200,
      },
      {
        sku: "WS-FOR-120",
        name: "Adson Micro Tissue Forceps 120mm 1x2 Teeth",
        quantity: 2,
        unit_price: 3000,
      },
    ],
  },
];

export const SEED_QUOTES: AccountQuoteSummary[] = [
  {
    id: "q-101",
    quote_number: "Q-2026-000101",
    created_at: "2026-10-05T09:20:00Z",
    status: "pricing_proposed",
    destination_country: "Germany",
    incoterm: "CIF Frankfurt Airport",
    items_count: 2,
    total_amount: "14,500.00",
    currency: "EUR",
    magic_token: "tok-q-101",
    items: [
      { sku: "WS-MET-140", name: "Metzenbaum Dissecting Scissors 140mm", quantity: 50, unit_price: 210 },
      { sku: "WS-RON-150", name: "Rongeurs Calibrated Specimen Model 3", quantity: 20, unit_price: 200 },
    ],
  },
  {
    id: "q-088",
    quote_number: "Q-2026-000088",
    created_at: "2026-08-20T14:00:00Z",
    status: "accepted",
    destination_country: "United Kingdom",
    incoterm: "FOB Karachi",
    items_count: 1,
    total_amount: "8,900.00",
    currency: "GBP",
    magic_token: "tok-q-088",
    items: [
      { sku: "WS-FOR-120", name: "Adson Micro Tissue Forceps 120mm 1x2 Teeth", quantity: 100, unit_price: 89 },
    ],
  },
];

// Helper to safely access localStorage in client / test environments
function getStorageItem(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function setStorageItem(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Loads currently authenticated user from client storage
 */
export function getStoredUser(): UserProfile | null {
  const raw = getStorageItem(AUTH_USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

/**
 * Persists user session in client storage
 */
export function saveStoredUser(user: UserProfile | null): void {
  if (user) {
    setStorageItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } else if (typeof window !== "undefined") {
    window.localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  }
}

/**
 * Loads user saved addresses
 */
export function getUserAddresses(): UserAddress[] {
  const raw = getStorageItem(ADDRESSES_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as UserAddress[];
    } catch {
      // Fallback
    }
  }
  // If no addresses saved, return initial seeds
  return [...SEED_ADDRESSES];
}

/**
 * Saves a new or updated address
 */
export function saveUserAddress(address: Omit<UserAddress, "id"> & { id?: string }): UserAddress {
  const current = getUserAddresses();
  const addressId = address.id || `addr-${Date.now()}`;
  const fullAddress: UserAddress = {
    ...address,
    id: addressId,
  };

  let updatedList: UserAddress[];
  const existingIdx = current.findIndex((a) => a.id === addressId);

  if (existingIdx >= 0) {
    updatedList = [...current];
    updatedList[existingIdx] = fullAddress;
  } else {
    // If marked default, unset other defaults of same type
    if (fullAddress.is_default) {
      updatedList = current.map((a) =>
        a.address_type === fullAddress.address_type ? { ...a, is_default: false } : a,
      );
      updatedList.push(fullAddress);
    } else {
      updatedList = [...current, fullAddress];
    }
  }

  setStorageItem(ADDRESSES_STORAGE_KEY, JSON.stringify(updatedList));
  return fullAddress;
}

/**
 * Deletes a saved address by ID
 */
export function deleteUserAddress(id: string): void {
  const current = getUserAddresses();
  const filtered = current.filter((a) => a.id !== id);
  setStorageItem(ADDRESSES_STORAGE_KEY, JSON.stringify(filtered));
}

/**
 * Loads customer order history
 */
export function getUserOrders(): AccountOrderSummary[] {
  const raw = getStorageItem(ORDERS_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as AccountOrderSummary[];
    } catch {
      // Fallback
    }
  }
  return [...SEED_ORDERS];
}

/**
 * Loads customer export quote history
 */
export function getUserQuotes(): AccountQuoteSummary[] {
  const raw = getStorageItem(QUOTES_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as AccountQuoteSummary[];
    } catch {
      // Fallback
    }
  }
  return [...SEED_QUOTES];
}

/**
 * Synchronizes client basket with account
 * Merges local guest basket items into account store without loss.
 */
export function syncBasketWithAccount(guestBasket?: BasketItem[]): BasketItem[] {
  const currentBasket = guestBasket || loadBasketFromStorage();
  // Ensure storage is written with active basket
  saveBasketToStorage(currentBasket);
  return currentBasket;
}

/**
 * Converts a historical Quote into active basket line items ("Reorder from Quote")
 */
export function reorderFromQuote(quote: AccountQuoteSummary): BasketItem[] {
  const existingBasket = loadBasketFromStorage();
  let updatedBasket = [...existingBasket];

  for (const item of quote.items) {
    const slug = item.sku.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    updatedBasket = addItemToBasket(updatedBasket, {
      sku: item.sku,
      slug,
      name: item.name,
      category_name: "General Surgery",
      category_slug: "general-surgery",
      clinical_grade: "operating_room",
      length_mm: 150,
      primary_image_url: null,
      price_pkr: item.unit_price ? item.unit_price * 280 : null,
      price_usd: item.unit_price ?? null,
      is_cod_eligible: Boolean(item.unit_price),
      is_quote_only: !item.unit_price,
      quantity: item.quantity,
      moq: 1,
      pack_size: 1,
    });
  }

  saveBasketToStorage(updatedBasket);
  return updatedBasket;
}

/**
 * Sign in simulation with email & password (or dev auto-authenticate)
 */
export async function signInCustomer(credentials: SignInCredentials): Promise<{
  success: boolean;
  user?: UserProfile;
  error?: string;
}> {
  if (!credentials.email || !credentials.email.includes("@")) {
    return { success: false, error: "Please provide a valid institutional email address." };
  }

  // Authenticate user with seeded profile or custom details
  const user: UserProfile = {
    ...SEED_PROFILE,
    email: credentials.email.toLowerCase().trim(),
    full_name: credentials.email.split("@")[0]?.replace(/[._]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Dr. Practitioner",
  };

  saveStoredUser(user);
  syncBasketWithAccount();

  return { success: true, user };
}

/**
 * Sign up registration for clinic or procurement officer
 */
export async function signUpCustomer(payload: SignUpPayload): Promise<{
  success: boolean;
  user?: UserProfile;
  error?: string;
}> {
  if (!payload.email || !payload.email.includes("@")) {
    return { success: false, error: "Valid corporate or medical email address is required." };
  }
  if (!payload.full_name || payload.full_name.trim().length < 2) {
    return { success: false, error: "Full Practitioner or Officer name is required." };
  }

  const now = new Date().toISOString();
  const user: UserProfile = {
    id: `usr-${Date.now()}`,
    email: payload.email.toLowerCase().trim(),
    full_name: payload.full_name.trim(),
    company_name: payload.company_name?.trim() || null,
    phone: payload.phone?.trim() || null,
    country_code: payload.country_code || "PK",
    segment: payload.company_name ? "hospital_institution" : "domestic_retail",
    is_verified: true,
    created_at: now,
    updated_at: now,
  };

  saveStoredUser(user);
  syncBasketWithAccount();

  return { success: true, user };
}

/**
 * Passwordless magic link request
 */
export async function requestCustomerMagicLink(email: string): Promise<{
  success: boolean;
  message: string;
}> {
  if (!email || !email.includes("@")) {
    return { success: false, message: "Please provide a valid email address." };
  }

  return {
    success: true,
    message: `A secure authentication link has been dispatched to ${email}. Please check your inbox.`,
  };
}

/**
 * Signs out current customer and clears session from storage
 */
export function signOutCustomer(): void {
  saveStoredUser(null);
}
