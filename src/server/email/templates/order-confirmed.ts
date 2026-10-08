/**
 * Order Confirmed / Cash on Delivery Email Template (P5-10)
 * Triggered on domestic Pakistani Cash on Delivery order placement.
 */

import type { EmailRenderResult, OrderConfirmedTemplateData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderOrderConfirmedEmail(data: OrderConfirmedTemplateData): EmailRenderResult {
  const customerGreeting = data.customer_name ? `Dear ${data.customer_name},` : "Dear Medical Practitioner,";
  const orderNum = data.order_number;
  const currency = data.currency || "PKR";
  const totalFormatted = `${currency} ${data.total_amount.toLocaleString()}`;
  const city = data.delivery_city || "Domestic Pakistan Destination";
  const address = data.delivery_address || "";
  const phone = data.contact_phone || "Registered Mobile";
  const portalUrl = `https://wranglersurgical.com/order/confirmation/${encodeURIComponent(orderNum)}`;

  const itemsListHtml =
    data.items && data.items.length > 0
      ? `<table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin:16px 0;border:1px solid #E9EDEE;border-radius:6px;overflow:hidden;">
          <tr style="background-color:#F5F7F7;border-bottom:1px solid #E9EDEE;">
            <th align="left" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">SKU</th>
            <th align="left" style="padding:8px 12px;font-size:11px;color:#4A585D;font-weight:600;">INSTRUMENT</th>
            <th align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">QTY</th>
            <th align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:11px;color:#4A585D;font-weight:600;">AMOUNT</th>
          </tr>
          ${data.items
            .map(
              (item) => `<tr>
                <td style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;color:#0B6272;border-top:1px solid #E9EDEE;">${escapeHtml(item.sku)}</td>
                <td style="padding:8px 12px;font-size:12px;color:#111B1E;border-top:1px solid #E9EDEE;">${escapeHtml(item.name)}</td>
                <td align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;font-weight:700;color:#111B1E;border-top:1px solid #E9EDEE;">${item.quantity.toLocaleString()}</td>
                <td align="right" style="padding:8px 12px;font-family:ui-monospace,monospace;font-size:12px;font-weight:600;color:#111B1E;border-top:1px solid #E9EDEE;">${currency} ${(item.unit_price * item.quantity).toLocaleString()}</td>
              </tr>`,
            )
            .join("")}
        </table>`
      : "";

  const contentHtml = `
    <p style="margin:0 0 16px 0;">${escapeHtml(customerGreeting)}</p>
    <p style="margin:0 0 16px 0;">
      Your Cash on Delivery order has been successfully placed under tracking identifier 
      <strong style="font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(orderNum)}</strong>.
      Our Lahore dispatch desk has received your instrument schedule and will verify dispatch shortly.
    </p>

    <!-- Doorstep Payment Highlight Card -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#E3F3EA;border:1px solid #A8DCBC;border-radius:6px;padding:16px;margin:20px 0;">
      <tr>
        <td>
          <div style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#17704A;margin-bottom:4px;">
            DOORSTEP CASH COLLECTION
          </div>
          <div style="font-size:20px;font-weight:800;font-family:ui-monospace,monospace;color:#17704A;">
            ${escapeHtml(totalFormatted)}
          </div>
          <div style="font-size:12px;color:#2F3A3F;margin-top:4px;">
            Zero upfront advance paid. Full payment payable directly to the courier rider upon package inspection and handover.
          </div>
        </td>
      </tr>
    </table>

    <!-- Destination & Contact Summary -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:20px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">Delivery Destination:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(city)}</td>
      </tr>
      ${address ? `<tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Street Address:</td>
        <td style="padding:4px 0;font-size:13px;color:#111B1E;">${escapeHtml(address)}</td>
      </tr>` : ""}
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Verification Mobile:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;font-family:ui-monospace,monospace;color:#111B1E;">${escapeHtml(phone)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Items Ordered:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${data.items_count} instruments</td>
      </tr>
    </table>

    ${itemsListHtml}

    <!-- 4-Step Fulfillment Milestone Timeline -->
    <div style="margin:24px 0 16px 0;padding:16px;border:1px solid #E9EDEE;border-radius:6px;background-color:#FFFFFF;">
      <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#4A585D;margin-bottom:12px;">
        Domestic Courier Milestones:
      </div>
      <ol style="margin:0;padding-left:20px;font-size:12px;line-height:22px;color:#2F3A3F;">
        <li><strong>Order Lodged:</strong> Recorded in Lahore central logistics hub.</li>
        <li><strong>Phone Verification:</strong> Outbound call from Lahore dispatch to confirm delivery availability.</li>
        <li><strong>Courier Handover:</strong> Handed over to TCS or Leopards with formal tracking docket.</li>
        <li><strong>Doorstep Delivery & Cash Collection:</strong> Inspect tamper-evident security tape, pay exact cash amount.</li>
      </ol>
    </div>
  `;

  const html = renderEmailLayout({
    preheader: `COD Order ${orderNum} confirmed. Total payable at doorstep: ${totalFormatted}.`,
    headline: `Order Confirmed — ${orderNum}`,
    badgeText: "CASH ON DELIVERY · ZERO UPFRONT PAID",
    badgeType: "success",
    contentHtml,
    ctaButton: {
      label: "View Receipt & Live Tracking Status",
      url: portalUrl,
    },
    footerNotice: `Order Reference: ${orderNum}. For urgent delivery schedule inquiries, contact our Lahore desk at +92 (42) 3571-0020.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
CASH ON DELIVERY ORDER CONFIRMATION: ${orderNum}
--------------------------------------------------

${customerGreeting}

Your order ${orderNum} has been placed successfully.

DOORSTEP AMOUNT PAYABLE: ${totalFormatted}
(Zero upfront advance paid. Payable in cash to courier rider upon delivery.)

DELIVERY DESTINATION:
City: ${city}
${address ? `Address: ${address}\n` : ""}Contact Phone: ${phone}
Total Items: ${data.items_count}

FULFILLMENT TIMELINE:
1. Order Lodged (Recorded in Lahore dispatch)
2. Phone Verification (Outbound call to confirm address)
3. Courier Handover (TCS / Leopards tracking assigned)
4. Doorstep Delivery & Cash Collection

Track order and view printable receipt at:
${portalUrl}

Lahore Commercial Office: 14-C Main Boulevard, Gulberg II, Lahore.
Sialkot Manufacturing Campus: Small Industries Estate, Sialkot 51310, Pakistan.
  `.trim();

  return {
    subject: `Order Confirmation — ${orderNum} (${totalFormatted} COD) | Wrangler Surgical Instruments`,
    html,
    text,
  };
}
