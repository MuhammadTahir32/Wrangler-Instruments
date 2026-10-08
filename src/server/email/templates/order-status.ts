/**
 * Order Status Updated Email Template (P5-10)
 * Triggered on courier milestone transitions (Confirmed, Packed, Dispatched, Delivered).
 */

import type { EmailRenderResult, OrderStatusUpdatedTemplateData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderOrderStatusUpdatedEmail(data: OrderStatusUpdatedTemplateData): EmailRenderResult {
  const customerGreeting = data.customer_name ? `Dear ${data.customer_name},` : "Dear Medical Practitioner,";
  const orderNum = data.order_number;
  const status = data.new_status.toLowerCase();
  const portalUrl = `https://wranglersurgical.com/order/status/${encodeURIComponent(orderNum)}`;

  let badgeText = "STATUS UPDATED";
  let badgeType: "info" | "success" | "warning" | "neutral" = "info";
  let statusTitle = "Order Status Update";
  let statusDescription = `Your order status has transitioned to ${data.new_status}.`;

  if (status === "confirmed") {
    badgeText = "ORDER CONFIRMED FOR DISPATCH";
    badgeType = "success";
    statusTitle = "Order Verified & Allocated";
    statusDescription = "Our Lahore dispatch desk has verified your procurement details. Your instruments are allocated from sterile reserve storage and queued for packing.";
  } else if (status === "packed") {
    badgeText = "INSTRUMENTS SEALED & PACKED";
    badgeType = "info";
    statusTitle = "Packaging & Quality Inspection Completed";
    statusDescription = "Your surgical instruments have passed pre-dispatch visual inspection and are secured in tamper-evident clinical packaging.";
  } else if (status === "dispatched") {
    badgeText = "DISPATCHED WITH COURIER";
    badgeType = "info";
    statusTitle = "Package Handed Over to Courier";
    statusDescription = "Your shipment is on the road. The courier partner has collected your package and scheduled delivery to your clinic.";
  } else if (status === "delivered" || status === "cod_collected") {
    badgeText = "DELIVERED & REMITTED";
    badgeType = "success";
    statusTitle = "Delivery Completed Successfully";
    statusDescription = "Your package has been successfully delivered and doorstep cash collection completed. Thank you for partnering with Wrangler Surgical Instruments.";
  } else if (status === "cancelled") {
    badgeText = "ORDER CANCELLED";
    badgeType = "warning";
    statusTitle = "Order Cancellation Notice";
    statusDescription = "This order has been cancelled per your request or verification review. Reserved instruments have been returned to inventory.";
  }

  // Courier tracking block if available
  let courierBlockHtml = "";
  if (data.courier_name || data.tracking_number) {
    const courier = data.courier_name || "Express Courier";
    const trackingNum = data.tracking_number || "Pending Allocation";
    const trackingLink = data.tracking_url
      ? `<a href="${escapeHtml(data.tracking_url)}" target="_blank" style="color:#0B6272;text-decoration:underline;font-weight:600;">Track on ${escapeHtml(courier)} Website &rarr;</a>`
      : "";

    courierBlockHtml = `
      <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:20px 0;">
        <tr>
          <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">Courier Partner:</td>
          <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(courier)}</td>
        </tr>
        <tr>
          <td style="padding:4px 0;font-size:12px;color:#66767B;">Tracking Docket #:</td>
          <td style="padding:4px 0;font-size:14px;font-weight:700;font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(trackingNum)}</td>
        </tr>
        ${data.estimated_delivery ? `<tr>
          <td style="padding:4px 0;font-size:12px;color:#66767B;">Estimated Delivery:</td>
          <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.estimated_delivery)}</td>
        </tr>` : ""}
        ${trackingLink ? `<tr>
          <td colspan="2" style="padding-top:12px;">${trackingLink}</td>
        </tr>` : ""}
      </table>
    `;
  }

  const contentHtml = `
    <p style="margin:0 0 16px 0;">${escapeHtml(customerGreeting)}</p>
    <p style="margin:0 0 16px 0;">
      Here is the latest progress update regarding your surgical instrument order 
      <strong style="font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(orderNum)}</strong>:
    </p>

    <div style="background-color:#FFFFFF;border-left:4px solid #0B6272;padding:12px 16px;margin:16px 0;border-top:1px solid #E9EDEE;border-right:1px solid #E9EDEE;border-bottom:1px solid #E9EDEE;border-radius:4px;">
      <div style="font-size:14px;font-weight:700;color:#111B1E;margin-bottom:4px;">${escapeHtml(statusTitle)}</div>
      <div style="font-size:13px;line-height:20px;color:#4A585D;">${escapeHtml(statusDescription)}</div>
    </div>

    ${courierBlockHtml}

    ${data.notes ? `<p style="margin:16px 0;font-size:13px;color:#2F3A3F;background-color:#F5F7F7;padding:12px;border-radius:4px;border:1px solid #E9EDEE;">
      <strong>Dispatch Note:</strong> ${escapeHtml(data.notes)}
    </p>` : ""}

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      You can review complete order milestones, inspect delivery status, or download your receipt at any time.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Update on order ${orderNum}: ${statusTitle}. ${data.tracking_number ? `Tracking #${data.tracking_number}` : ""}`,
    headline: `Order Milestone Update — ${orderNum}`,
    badgeText,
    badgeType,
    contentHtml,
    ctaButton: {
      label: "View Real-Time Order Tracking",
      url: portalUrl,
    },
    footerNotice: `Reference: ${orderNum}. For assistance, contact dispatch@wranglersurgical.com.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
ORDER STATUS UPDATE: ${orderNum}
--------------------------------------------------

${customerGreeting}

Latest status update for order ${orderNum}:
${statusTitle}
${statusDescription}

${data.courier_name ? `Courier: ${data.courier_name}\n` : ""}${data.tracking_number ? `Tracking Docket: ${data.tracking_number}\n` : ""}${data.estimated_delivery ? `Estimated Delivery: ${data.estimated_delivery}\n` : ""}
${data.notes ? `Note: ${data.notes}\n` : ""}
Track live fulfillment status at:
${portalUrl}

Lahore Dispatch & Operations Desk
Wrangler Surgical Instruments
  `.trim();

  return {
    subject: `Order Update — ${orderNum}: ${statusTitle} | Wrangler Surgical Instruments`,
    html,
    text,
  };
}
