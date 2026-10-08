/**
 * Transactional Email Subsystem Type Definitions (P5-10)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import type { EmailOutboxItem, EmailStatus } from "@/types/database";

export type { EmailOutboxItem, EmailStatus };

/**
 * Standard transactional template identifiers
 */
export type EmailTemplateName =
  | "quote_received"
  | "quote_sent"
  | "quote_message"
  | "order_confirmed"
  | "order_status_updated"
  | "status_updated"
  | "staff_new_quote_alert"
  | "staff_new_order_alert"
  | "staff_low_stock_alert"
  | "staff_expiring_certificate_alert"
  | "staff_new_inquiry_alert"
  | "inquiry_received";

export interface EmailRenderResult {
  subject: string;
  html: string;
  text: string;
}

/**
 * Template data payloads
 */
export interface QuoteReceivedTemplateData {
  quote_number: string;
  customer_name?: string;
  destination_country: string;
  incoterm?: string;
  items_count: number;
  magic_token?: string;
  estimated_sla_hours?: number;
  items?: Array<{
    sku: string;
    name: string;
    quantity: number;
  }>;
}

export interface QuoteSentTemplateData {
  quote_number: string;
  customer_name?: string;
  total_amount?: string;
  currency?: string;
  valid_until?: string;
  lead_time_weeks?: number;
  incoterm?: string;
  magic_token?: string;
  items?: Array<{
    sku: string;
    name: string;
    quantity: number;
    unit_price?: number;
  }>;
}

export interface QuoteMessageTemplateData {
  quote_number: string;
  recipient_name: string;
  sender_name: string;
  message_excerpt: string;
  magic_token?: string;
}

export interface OrderConfirmedTemplateData {
  order_number: string;
  customer_name?: string;
  total_amount: number;
  subtotal_amount?: number;
  shipping_fee_amount?: number;
  currency: string;
  items_count: number;
  delivery_city?: string;
  delivery_address?: string;
  contact_phone?: string;
  items?: Array<{
    sku: string;
    name: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface OrderStatusUpdatedTemplateData {
  order_number: string;
  customer_name?: string;
  previous_status?: string;
  new_status: string;
  courier_name?: string;
  tracking_number?: string;
  tracking_url?: string;
  estimated_delivery?: string;
  notes?: string;
}

export interface StaffNewQuoteAlertData {
  quote_number: string;
  customer_name: string;
  email: string;
  company?: string;
  destination_country: string;
  items_count: number;
}

export interface StaffNewOrderAlertData {
  order_number: string;
  customer_name: string;
  phone: string;
  total_amount: number;
  city: string;
  items_count: number;
}

export interface StaffLowStockAlertData {
  variant_id: string;
  sku: string;
  product_name: string;
  current_stock: number;
  reorder_point: number;
}

export interface StaffExpiringCertificateAlertData {
  certificate_id: string;
  title: string;
  issuing_body: string;
  expiry_date: string;
  days_remaining: number;
}

export interface StaffNewInquiryAlertData {
  inquiry_id: string;
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  country?: string;
  inquiry_type: string;
  message: string;
}

export interface InquiryReceivedTemplateData {
  inquiry_id: string;
  name: string;
  inquiry_type: string;
  company?: string | null;
}

/**
 * Union of all supported template data structures
 */
export type AnyTemplateData =
  | QuoteReceivedTemplateData
  | QuoteSentTemplateData
  | QuoteMessageTemplateData
  | OrderConfirmedTemplateData
  | OrderStatusUpdatedTemplateData
  | StaffNewQuoteAlertData
  | StaffNewOrderAlertData
  | StaffLowStockAlertData
  | StaffExpiringCertificateAlertData
  | StaffNewInquiryAlertData
  | InquiryReceivedTemplateData
  | Record<string, unknown>;

/**
 * Email Provider & Sender Types
 */
export interface EmailSendPayload {
  to: string;
  toName?: string | null;
  subject: string;
  html: string;
  text: string;
  from?: string;
  replyTo?: string;
  headers?: Record<string, string>;
}

export interface EmailSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailSender {
  send(payload: EmailSendPayload): Promise<EmailSendResult>;
}

/**
 * Outbox Processor Types
 */
export interface OutboxProcessOptions {
  batchSize?: number;
  maxAttempts?: number;
  lockTimeoutMinutes?: number;
  now?: Date;
}

export interface OutboxProcessResult {
  totalProcessed: number;
  sent: number;
  failed: number;
  retried: number;
  errors: Array<{ id: string; error: string }>;
}

/**
 * SPF / DKIM / DMARC Deliverability & DNS Health Types
 */
export interface SpfValidationResult {
  isValid: boolean;
  version: string;
  mechanisms: string[];
  qualifier: string;
  dnsLookupsCount: number;
  warnings: string[];
  errors: string[];
}

export interface DkimValidationResult {
  isValid: boolean;
  selector: string;
  keyType: string;
  hasPublicKey: boolean;
  warnings: string[];
  errors: string[];
}

export interface DmarcValidationResult {
  isValid: boolean;
  policy: "none" | "quarantine" | "reject" | "invalid";
  subdomainPolicy?: string;
  reportingUri?: string;
  percentage?: number;
  warnings: string[];
  errors: string[];
}

export interface DomainDnsHealthReport {
  domain: string;
  isReadyForProduction: boolean;
  spf: SpfValidationResult;
  dkim: DkimValidationResult;
  dmarc: DmarcValidationResult;
  recommendations: string[];
}
