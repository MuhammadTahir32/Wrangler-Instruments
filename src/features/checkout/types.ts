import type { BasketItem } from "@/features/basket/types";

export interface DeliveryZone {
  code: string;
  name: string;
  cities: string[];
  baseShippingFeePkr: number;
  freeShippingThresholdPkr: number;
  estimatedDelivery: string;
  isCodEnabled: boolean;
}

export interface CheckoutFormData {
  // Block 1: Contact
  fullName: string;
  phone: string;
  email: string;
  clinicName: string;

  // Block 2: Delivery
  province: string;
  city: string;
  streetAddress: string;
  postalCode: string;
  deliveryNotes: string;
  selectedZoneCode: string;

  // Block 3: Compliance & terms
  lawfulUseAgreed: boolean;
}

export interface CodOrderItemPayload {
  variant_id: string;
  sku: string;
  product_name: string;
  quantity: number;
  unit_price_pkr: number;
}

export interface CodOrderPayload {
  items: CodOrderItemPayload[];
  shipping_address: {
    full_name: string;
    phone: string;
    province: string;
    city: string;
    street_address: string;
    postal_code: string;
  };
  billing_address?: {
    full_name: string;
    phone: string;
    province: string;
    city: string;
    street_address: string;
    postal_code: string;
  };
  guest_info: {
    full_name: string;
    phone: string;
    email?: string;
    company_name?: string;
  };
  delivery_zone_code: string;
  customer_notes?: string;
}

export interface CodOrderResult {
  orderId: string;
  orderNumber: string;
  subtotalAmount: number;
  shippingFeeAmount: number;
  totalAmount: number;
  currency: string;
  placedAt: string;
  deliveryZone: DeliveryZone;
  trackingUrl: string;
  isDuplicate?: boolean;
}

export type OrderStatus =
  | "pending_verification"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "out_for_delivery"
  | "delivered"
  | "returned_rto"
  | "cancelled";

export interface OrderStatusHistoryItem {
  status: OrderStatus;
  timestamp: string;
  actor: "customer" | "staff" | "system";
  comment: string;
}

export interface OrderDetailRecord {
  id: string;
  order_number: string;
  status: OrderStatus;
  currency: "PKR";
  subtotal_amount: number;
  shipping_fee_amount: number;
  total_amount: number;
  payment_method: "cod";
  payment_status: "pending" | "collected" | "remitted" | "refunded";
  shipping_address: {
    full_name: string;
    phone: string;
    province: string;
    city: string;
    street_address: string;
    postal_code: string;
  };
  guest_info: {
    full_name: string;
    phone: string;
    email?: string;
    company_name?: string;
  };
  delivery_zone_code: string;
  customer_notes?: string;
  items: BasketItem[];
  status_history: OrderStatusHistoryItem[];
  created_at: string;
  estimated_delivery?: string;
}

/**
 * Strategy interface for multi-lane payment systems
 */
export interface PaymentMethod {
  id: string;
  name: string;
  canUse: (subtotalPkr: number, zone: DeliveryZone) => boolean;
  placeOrder: (payload: CodOrderPayload, idemKey: string) => Promise<CodOrderResult>;
}
