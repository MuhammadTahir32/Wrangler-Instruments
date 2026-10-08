/**
 * Quote Sent / Proforma Ready Email Template (P5-10)
 * Triggered when Wrangler commercial desk issues formal pricing & terms.
 */

import type { EmailRenderResult, QuoteSentTemplateData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderQuoteSentEmail(data: QuoteSentTemplateData): EmailRenderResult {
  const customerGreeting = data.customer_name ? `Dear ${data.customer_name},` : "Dear Procurement Officer,";
  const quoteNum = data.quote_number;
  const total = data.total_amount ? `${data.currency || "USD"} ${data.total_amount}` : "Itemized in Portal";
  const validUntil = data.valid_until || "30 Days from Issuance";
  const leadTime = data.lead_time_weeks ? `${data.lead_time_weeks} Weeks Ex-Factory` : "Standard Production Schedule";
  const incoterm = data.incoterm || "FOB Karachi / CIF Destination";
  const magicToken = data.magic_token || quoteNum;
  const portalUrl = `https://wranglersurgical.com/quote/status/${encodeURIComponent(magicToken)}`;

  const itemsListHtml =
    data.items && data.items.length > 0
      ? `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:16px 0;border:1px solid #E9EDEE;border-radius:6px;overflow:hidden;">
          <tr style="background-color:#F5F7F7;border-bottom:1px solid #E9EDEE;">
            <th align="left" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">SKU</th>
            <th align="left" style="padding:8px 12px;font-size:11px;color:#4A585D;font-weight:600;">INSTRUMENT</th>
            <th align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">QTY</th>
            ${data.items.some((i) => i.unit_price !== undefined) ? `<th align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">UNIT</th>` : ""}
          </tr>
          ${data.items
            .map(
              (item) => `<tr>
                <td style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;color:#0B6272;border-top:1px solid #E9EDEE;">${escapeHtml(item.sku)}</td>
                <td style="padding:8px 12px;font-size:12px;color:#111B1E;border-top:1px solid #E9EDEE;">${escapeHtml(item.name)}</td>
                <td align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:#111B1E;border-top:1px solid #E9EDEE;">${item.quantity.toLocaleString()}</td>
                ${item.unit_price !== undefined ? `<td align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;font-weight:600;color:#084E5B;border-top:1px solid #E9EDEE;">${data.currency || "$"}${item.unit_price.toFixed(2)}</td>` : ""}
              </tr>`,
            )
            .join("")}
        </table>`
      : "";

  const contentHtml = `
    <p style="margin:0 0 16px 0;">${escapeHtml(customerGreeting)}</p>
    <p style="margin:0 0 16px 0;">
      We are pleased to inform you that Wrangler Commercial Operations has finalized the engineering review and
      issued the formal proforma quotation for dossier <strong style="font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(quoteNum)}</strong>.
    </p>

    <!-- Commercial Terms Summary -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:20px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:40%;">Commercial Total:</td>
        <td style="padding:4px 0;font-size:15px;font-weight:800;font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(total)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Incoterm / Delivery:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(incoterm)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Factory Lead Time:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(leadTime)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Price Validity Window:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#945A06;">Valid Until ${escapeHtml(validUntil)}</td>
      </tr>
    </table>

    ${itemsListHtml}

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      Please inspect the itemized quotation breakdown, download the signed proforma PDF, or accept the commercial
      terms to initiate production scheduling by visiting the secure portal below.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Formal quotation ready for ${quoteNum}: ${total}. Review terms and download proforma PDF.`,
    headline: `Proforma Quotation Ready — ${quoteNum}`,
    badgeText: "COMMERCIAL PROPOSAL ISSUED",
    badgeType: "success",
    contentHtml,
    ctaButton: {
      label: "Review Quotation & Authorize Production",
      url: portalUrl,
    },
    footerNotice: `Prices guaranteed until ${validUntil}. Production slots allocated upon commercial authorization.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
FORMAL PROFORMA QUOTATION: ${quoteNum}
--------------------------------------------------

${customerGreeting}

Wrangler Commercial Operations has issued the formal proforma quotation for RFQ ${quoteNum}.

COMMERCIAL TERMS:
- Total Amount: ${total}
- Incoterm: ${incoterm}
- Lead Time: ${leadTime}
- Validity: Until ${validUntil}

Review the itemized schedule, download your formal PDF, or accept terms at:
${portalUrl}

Sialkot Manufacturing Campus: Small Industries Estate, Sialkot 51310, Pakistan.
Lahore Commercial Office: 14-C Main Boulevard, Gulberg II, Lahore.
Direct Commercial Desk: export@wranglersurgical.com · +92 (52) 355-1200
  `.trim();

  return {
    subject: `Proforma Quotation Issued — ${quoteNum} (${total}) | Wrangler Surgical Instruments`,
    html,
    text,
  };
}
