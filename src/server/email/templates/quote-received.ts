/**
 * Quote Received Email Template (P5-10)
 * Triggered on customer submission of an Export RFQ dossier.
 */

import type { EmailRenderResult, QuoteReceivedTemplateData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderQuoteReceivedEmail(data: QuoteReceivedTemplateData): EmailRenderResult {
  const customerGreeting = data.customer_name ? `Dear ${data.customer_name},` : "Dear Procurement Officer,";
  const quoteNum = data.quote_number;
  const destination = data.destination_country || "International Export Corridor";
  const incoterm = data.incoterm || "FOB Karachi / CIF Air";
  const slaHours = data.estimated_sla_hours || 48;
  const magicToken = data.magic_token || quoteNum;
  const portalUrl = `https://wranglersurgical.com/quote/status/${encodeURIComponent(magicToken)}`;

  const itemsListHtml =
    data.items && data.items.length > 0
      ? `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:16px 0;border:1px solid #E9EDEE;border-radius:6px;overflow:hidden;">
          <tr style="background-color:#F5F7F7;border-bottom:1px solid #E9EDEE;">
            <th align="left" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">SKU</th>
            <th align="left" style="padding:8px 12px;font-size:11px;color:#4A585D;font-weight:600;">INSTRUMENT</th>
            <th align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">QTY</th>
          </tr>
          ${data.items
            .map(
              (item) => `<tr>
                <td style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;color:#0B6272;border-top:1px solid #E9EDEE;">${escapeHtml(item.sku)}</td>
                <td style="padding:8px 12px;font-size:12px;color:#111B1E;border-top:1px solid #E9EDEE;">${escapeHtml(item.name)}</td>
                <td align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:#111B1E;border-top:1px solid #E9EDEE;">${item.quantity.toLocaleString()}</td>
              </tr>`,
            )
            .join("")}
        </table>`
      : "";

  const contentHtml = `
    <p style="margin:0 0 16px 0;">${escapeHtml(customerGreeting)}</p>
    <p style="margin:0 0 16px 0;">
      Thank you for submitting your Request for Quotation to Wrangler Surgical Instruments.
      Your RFQ dossier has been received and registered under formal tracking identifier 
      <strong style="font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(quoteNum)}</strong>.
    </p>

    <!-- Logistics & Specification Summary Block -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:20px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:40%;">Target Destination:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(destination)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Preferred Incoterm:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(incoterm)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Line Items Requested:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${data.items_count} distinct instrument lines</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Commercial Review SLA:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#0B6272;">Within ${slaHours} Hours</td>
      </tr>
    </table>

    ${itemsListHtml}

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      Our commercial export engineers in Sialkot are currently reviewing your metallurgical tolerances,
      volume tier discounts, and batch delivery timelines. You can track quotation preparation, submit
      specifications, or chat directly with our engineering team using the live portal below.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Export RFQ ${quoteNum} received. Sialkot factory review in progress.`,
    headline: `RFQ Dossier Received — ${quoteNum}`,
    badgeText: "RFQ UNDER FACTORY REVIEW",
    badgeType: "info",
    contentHtml,
    ctaButton: {
      label: "View Live Quote Portal & Attachments",
      url: portalUrl,
    },
    footerNotice: `Formal reference identifier: ${quoteNum}. Keep this email for tender tracking.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
RFQ DOSSIER RECEIVED: ${quoteNum}
--------------------------------------------------

${customerGreeting}

Thank you for submitting your Request for Quotation to Wrangler Surgical Instruments.
Your RFQ has been registered under formal identifier ${quoteNum}.

LOGISTICS & SPECIFICATION SUMMARY:
- Target Destination: ${destination}
- Preferred Incoterm: ${incoterm}
- Total Line Items: ${data.items_count}
- Review SLA: Within ${slaHours} Hours

Track your quotation status and communicate with our engineering desk at:
${portalUrl}

Sialkot Manufacturing Campus: Small Industries Estate, Sialkot 51310, Pakistan.
Lahore Commercial Office: 14-C Main Boulevard, Gulberg II, Lahore.
Direct Commercial Desk: export@wranglersurgical.com · +92 (52) 355-1200
  `.trim();

  return {
    subject: `Export RFQ Received — ${quoteNum} | Wrangler Surgical Instruments`,
    html,
    text,
  };
}
