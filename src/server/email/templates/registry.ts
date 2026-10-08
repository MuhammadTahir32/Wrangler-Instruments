/**
 * Transactional Email Template Registry (P5-10)
 * Central dispatcher that resolves template names to their respective renderers.
 */

import type {
  AnyTemplateData,
  EmailRenderResult,
  EmailTemplateName,
  InquiryReceivedTemplateData,
  OrderConfirmedTemplateData,
  OrderStatusUpdatedTemplateData,
  QuoteMessageTemplateData,
  QuoteReceivedTemplateData,
  QuoteSentTemplateData,
  StaffExpiringCertificateAlertData,
  StaffLowStockAlertData,
  StaffNewInquiryAlertData,
  StaffNewOrderAlertData,
  StaffNewQuoteAlertData,
} from "../types";
import { renderQuoteReceivedEmail } from "./quote-received";
import { renderQuoteSentEmail } from "./quote-sent";
import { renderQuoteMessageEmail } from "./quote-message";
import { renderOrderConfirmedEmail } from "./order-confirmed";
import { renderOrderStatusUpdatedEmail } from "./order-status";
import {
  renderStaffExpiringCertificateAlertEmail,
  renderStaffLowStockAlertEmail,
  renderStaffNewOrderAlertEmail,
  renderStaffNewQuoteAlertEmail,
} from "./staff-alerts";
import { renderInquiryReceivedEmail, renderStaffNewInquiryAlertEmail } from "./inquiry";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderEmailTemplate(
  templateName: EmailTemplateName | string,
  data: AnyTemplateData,
): EmailRenderResult {
  switch (templateName) {
    case "quote_received":
      return renderQuoteReceivedEmail(data as QuoteReceivedTemplateData);

    case "quote_sent":
      return renderQuoteSentEmail(data as QuoteSentTemplateData);

    case "quote_message":
      return renderQuoteMessageEmail(data as QuoteMessageTemplateData);

    case "order_confirmed":
      return renderOrderConfirmedEmail(data as OrderConfirmedTemplateData);

    case "order_status_updated":
    case "status_updated":
      return renderOrderStatusUpdatedEmail(data as OrderStatusUpdatedTemplateData);

    case "staff_new_quote_alert":
      return renderStaffNewQuoteAlertEmail(data as StaffNewQuoteAlertData);

    case "staff_new_order_alert":
      return renderStaffNewOrderAlertEmail(data as StaffNewOrderAlertData);

    case "staff_low_stock_alert":
      return renderStaffLowStockAlertEmail(data as StaffLowStockAlertData);

    case "staff_expiring_certificate_alert":
      return renderStaffExpiringCertificateAlertEmail(data as StaffExpiringCertificateAlertData);

    case "staff_new_inquiry_alert":
      return renderStaffNewInquiryAlertEmail(data as StaffNewInquiryAlertData);

    case "inquiry_received":
      return renderInquiryReceivedEmail(data as InquiryReceivedTemplateData);

    default: {
      // Fallback renderer for arbitrary or custom templates
      const record = data as Record<string, unknown>;
      const fallbackSubject = String(record.subject || `Notification — Wrangler Surgical Instruments`);
      const bodyContent = String(record.message || record.body || JSON.stringify(data, null, 2));

      const html = renderEmailLayout({
        headline: fallbackSubject,
        badgeText: "TRANSACTIONAL NOTICE",
        badgeType: "neutral",
        contentHtml: `<p style="margin:0 0 16px 0;line-height:22px;">${escapeHtml(bodyContent)}</p>`,
      });

      return {
        subject: fallbackSubject,
        html,
        text: `WRANGLER SURGICAL INSTRUMENTS\n\n${fallbackSubject}\n\n${bodyContent}`,
      };
    }
  }
}
