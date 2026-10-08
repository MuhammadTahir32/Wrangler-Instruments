/**
 * Staff & Back-Office Alert Email Templates (P5-10)
 * Internal operational notifications for commercial, dispatch, warehouse, and QA desks.
 */

import type {
  EmailRenderResult,
  StaffExpiringCertificateAlertData,
  StaffLowStockAlertData,
  StaffNewOrderAlertData,
  StaffNewQuoteAlertData,
} from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderStaffNewQuoteAlertEmail(data: StaffNewQuoteAlertData): EmailRenderResult {
  const quoteNum = data.quote_number;
  const adminUrl = `https://wranglersurgical.com/admin/quotes/${encodeURIComponent(quoteNum)}`;

  const contentHtml = `
    <p style="margin:0 0 16px 0;"><strong>Attention Commercial Export Desk:</strong></p>
    <p style="margin:0 0 16px 0;">
      A new Export Request for Quotation (RFQ) has been registered on the public webstore.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:16px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">RFQ Identifier:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:700;font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(quoteNum)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Buyer / Institution:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.customer_name)} ${data.company ? `(${escapeHtml(data.company)})` : ""}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Email Address:</td>
        <td style="padding:4px 0;font-size:13px;color:#111B1E;">${escapeHtml(data.email)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Destination Corridor:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.destination_country)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Instruments Requested:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${data.items_count} distinct line items</td>
      </tr>
    </table>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      <strong>Action Required:</strong> Review specifications, assign production line pricing, verify CAD/PDF attachments, and issue proforma proposal within the 48h SLA window.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `[STAFF ALERT] New RFQ ${quoteNum} from ${data.customer_name} (${data.destination_country}) - ${data.items_count} items.`,
    headline: `New Export RFQ Dossier — ${quoteNum}`,
    badgeText: "ACTION REQUIRED · 48H SLA",
    badgeType: "warning",
    contentHtml,
    ctaButton: {
      label: "Open RFQ in Back-Office Pipeline",
      url: adminUrl,
    },
    footerNotice: "Confidential Back-Office Alert · Sialkot Commercial Operations.",
  });

  const text = `
[STAFF ALERT] NEW EXPORT RFQ: ${quoteNum}
--------------------------------------------------

Buyer: ${data.customer_name} ${data.company ? `(${data.company})` : ""}
Email: ${data.email}
Corridor: ${data.destination_country}
Items: ${data.items_count} lines

Action Required: Review specifications and issue proforma proposal in admin:
${adminUrl}
  `.trim();

  return {
    subject: `[NEW RFQ] ${quoteNum} — ${data.customer_name} (${data.destination_country})`,
    html,
    text,
  };
}

export function renderStaffNewOrderAlertEmail(data: StaffNewOrderAlertData): EmailRenderResult {
  const orderNum = data.order_number;
  const adminUrl = `https://wranglersurgical.com/admin/orders/${encodeURIComponent(orderNum)}`;
  const totalFormatted = `PKR ${data.total_amount.toLocaleString()}`;

  const contentHtml = `
    <p style="margin:0 0 16px 0;"><strong>Attention Lahore Logistics &amp; Dispatch Desk:</strong></p>
    <p style="margin:0 0 16px 0;">
      A domestic Cash on Delivery order has been lodged and requires phone verification prior to courier handover.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:16px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">Order Identifier:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:700;font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(orderNum)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Purchaser:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.customer_name)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Contact Mobile:</td>
        <td style="padding:4px 0;font-size:14px;font-weight:700;font-family:ui-monospace,monospace;color:#111B1E;">${escapeHtml(data.phone)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Destination City:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.city)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Cash Payable:</td>
        <td style="padding:4px 0;font-size:15px;font-weight:800;font-family:ui-monospace,monospace;color:#17704A;">${escapeHtml(totalFormatted)}</td>
      </tr>
    </table>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      <strong>Action Required:</strong> Execute outbound confirmation phone call to verify practitioner credentials and delivery address. Mark order as confirmed to print packing slip and dispatch via TCS / Leopards.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `[STAFF ALERT] New COD order ${orderNum} from ${data.customer_name} (${data.city}) - ${totalFormatted}.`,
    headline: `New Domestic COD Order — ${orderNum}`,
    badgeText: "ACTION REQUIRED · PHONE VERIFICATION",
    badgeType: "warning",
    contentHtml,
    ctaButton: {
      label: "Process Order in Dispatch Panel",
      url: adminUrl,
    },
    footerNotice: "Lahore Central Logistics Desk · Domestic Cash on Delivery.",
  });

  const text = `
[STAFF ALERT] NEW DOMESTIC COD ORDER: ${orderNum}
--------------------------------------------------

Purchaser: ${data.customer_name}
Mobile: ${data.phone}
City: ${data.city}
Amount: ${totalFormatted} (Doorstep Cash)
Total Items: ${data.items_count}

Action Required: Verify order by phone and allocate courier docket:
${adminUrl}
  `.trim();

  return {
    subject: `[NEW COD ORDER] ${orderNum} — ${data.customer_name} (${data.city}, ${totalFormatted})`,
    html,
    text,
  };
}

export function renderStaffLowStockAlertEmail(data: StaffLowStockAlertData): EmailRenderResult {
  const adminUrl = "https://wranglersurgical.com/admin/inventory";

  const contentHtml = `
    <p style="margin:0 0 16px 0;"><strong>Attention Inventory &amp; Production Scheduling:</strong></p>
    <p style="margin:0 0 16px 0;">
      A stock SKU has breached safety inventory threshold and requires immediate production reorder.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FCEAE8;border:1px solid #ECCF98;border-radius:6px;padding:16px;margin:16px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">SKU:</td>
        <td style="padding:4px 0;font-size:14px;font-weight:700;font-family:ui-monospace,monospace;color:#B3261E;">${escapeHtml(data.sku)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Product Name:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.product_name)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Current Stock:</td>
        <td style="padding:4px 0;font-size:14px;font-weight:800;font-family:ui-monospace,monospace;color:#B3261E;">${data.current_stock} Units</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Reorder Point:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;font-family:ui-monospace,monospace;color:#111B1E;">${data.reorder_point} Units</td>
      </tr>
    </table>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      <strong>Action Required:</strong> Issue manufacturing batch order to Sialkot forging shop to replenish inventory before stockouts affect pending surgical orders.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `[LOW STOCK ALERT] ${data.sku} (${data.product_name}) at ${data.current_stock} units (below threshold ${data.reorder_point}).`,
    headline: `Low Inventory Alert — ${data.sku}`,
    badgeText: "INVENTORY THRESHOLD BREACH",
    badgeType: "warning",
    contentHtml,
    ctaButton: {
      label: "Open Inventory Replenishment Panel",
      url: adminUrl,
    },
    footerNotice: "Warehouse & Supply Chain Logistics Desk.",
  });

  const text = `
[STAFF ALERT] LOW INVENTORY: ${data.sku}
--------------------------------------------------

SKU: ${data.sku}
Product: ${data.product_name}
Current Stock: ${data.current_stock} Units
Reorder Point: ${data.reorder_point} Units

Action: Replenish inventory via Sialkot manufacturing floor:
${adminUrl}
  `.trim();

  return {
    subject: `[LOW STOCK] ${data.sku} (${data.current_stock} remaining) | Wrangler Surgical Instruments`,
    html,
    text,
  };
}

export function renderStaffExpiringCertificateAlertEmail(data: StaffExpiringCertificateAlertData): EmailRenderResult {
  const adminUrl = "https://wranglersurgical.com/admin/certificates";

  const contentHtml = `
    <p style="margin:0 0 16px 0;"><strong>Attention Regulatory Affairs &amp; QA Desk:</strong></p>
    <p style="margin:0 0 16px 0;">
      A controlled compliance certificate is approaching its validity expiration date.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:16px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">Certificate Title:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:700;color:#111B1E;">${escapeHtml(data.title)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Issuing Body:</td>
        <td style="padding:4px 0;font-size:13px;color:#111B1E;">${escapeHtml(data.issuing_body)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Expiry Date:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;font-family:ui-monospace,monospace;color:#945A06;">${escapeHtml(data.expiry_date)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Days Remaining:</td>
        <td style="padding:4px 0;font-size:15px;font-weight:800;font-family:ui-monospace,monospace;color:#B3261E;">${data.days_remaining} Days</td>
      </tr>
    </table>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      <strong>Action Required:</strong> Coordinate renewal audit with the notified certification registrar to maintain export clearance for UK/EU MDR and international tenders.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `[REGULATORY ALERT] Certificate ${data.title} expires in ${data.days_remaining} days.`,
    headline: `Certificate Validity Notice — ${data.title}`,
    badgeText: "REGULATORY COMPLIANCE ACTION",
    badgeType: "warning",
    contentHtml,
    ctaButton: {
      label: "Manage Certificates in Admin",
      url: adminUrl,
    },
    footerNotice: "Quality Assurance & Regulatory Compliance Department.",
  });

  const text = `
[STAFF ALERT] EXPIRING CERTIFICATE: ${data.title}
--------------------------------------------------

Certificate: ${data.title}
Issuer: ${data.issuing_body}
Expiry Date: ${data.expiry_date}
Days Remaining: ${data.days_remaining}

Action: Coordinate renewal audit:
${adminUrl}
  `.trim();

  return {
    subject: `[REGULATORY ALERT] ${data.title} Expires in ${data.days_remaining} Days`,
    html,
    text,
  };
}
