/**
 * Customer Account & Authentication Type Definitions (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import type { OrderStatus, QuoteStatus, CustomerSegment } from "@/types/database";
import type { BasketItem } from "@/features/basket/types";

export type { OrderStatus, QuoteStatus, CustomerSegment };

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  company_name?: string | null;
  designation?: string | null;
  country_code?: string;
  segment?: CustomerSegment;
  is_verified?: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserAddress {
  id: string;
  customer_id?: string;
  address_type: "shipping" | "billing";
  recipient_name: string;
  company_name?: string | null;
  street_line_1: string;
  street_line_2?: string | null;
  city: string;
  state_province: string;
  postal_code?: string | null;
  country_code: string;
  phone: string;
  delivery_instructions?: string | null;
  is_default: boolean;
}

export interface AccountOrderItem {
  sku: string;
  name: string;
  quantity: number;
  unit_price: number;
}

export interface AccountOrderSummary {
  id: string;
  order_number: string;
  placed_at: string;
  status: OrderStatus;
  payment_method: string;
  total_amount: number;
  subtotal_amount: number;
  shipping_fee_amount: number;
  currency: string;
  items_count: number;
  delivery_city: string;
  delivery_address: string;
  tracking_number?: string | null;
  courier_name?: string | null;
  items: AccountOrderItem[];
}

export interface AccountQuoteItem {
  sku: string;
  name: string;
  quantity: number;
  unit_price?: number;
}

export interface AccountQuoteSummary {
  id: string;
  quote_number: string;
  created_at: string;
  status: QuoteStatus;
  destination_country: string;
  incoterm?: string;
  items_count: number;
  total_amount?: string | null;
  currency?: string | null;
  magic_token?: string;
  items: AccountQuoteItem[];
}

export type AuthMode = "login" | "register" | "magic-link";

export interface SignInCredentials {
  email: string;
  password?: string;
}

export interface SignUpPayload {
  email: string;
  password?: string;
  full_name: string;
  company_name?: string;
  phone?: string;
  country_code?: string;
}

export interface AccountState {
  user: UserProfile | null;
  addresses: UserAddress[];
  orders: AccountOrderSummary[];
  quotes: AccountQuoteSummary[];
  savedBasket: BasketItem[];
  isAuthenticated: boolean;
  isLoading: boolean;
}
