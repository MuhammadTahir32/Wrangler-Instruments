/**
 * Contact & Inquiry Email Templates (P5-10)
 * Triggered on customer inquiry submission from /contact or /private-label.
 */

import type { EmailRenderResult, InquiryReceivedTemplateData, StaffNewInquiryAlertData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderInquiryReceivedEmail(data: InquiryReceivedTemplateData): EmailRenderResult {
  const contentHtml = `
    <p style="margin:0 0 16px 0;">Dear ${escapeHtml(data.name)},</p>
    <p style="margin:0 0 16px 0;">
      Thank you for reaching out to Wrangler Surgical Instruments. We have received your inquiry
      regarding <strong>${escapeHtml(data.inquiry_type.replace(/_/g, " ").toUpperCase())}</strong>.
    </p>

    <div style="background-color:#FAFCFC;border-left:4px solid #0B6272;padding:12px 16px;margin:16px 0;border-top:1px solid #E9EDEE;border-right:1px solid #E9EDEE;border-bottom:1px solid #E9EDEE;border-radius:4px;">
      <div style="font-size:12px;color:#66767B;">Inquiry Reference ID:</div>
      <div style="font-size:14px;font-weight:700;font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(data.inquiry_id)}</div>
    </div>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      A technical representative from our Sialkot manufacturing desk or Lahore commercial office
      will review your specifications and contact you directly within 24 to 48 business hours.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `Thank you for contacting Wrangler Surgical Instruments (Ref: ${data.inquiry_id}).`,
    headline: "Inquiry Received — Wrangler Surgical",
    badgeText: "INQUIRY LOGGED",
    badgeType: "info",
    contentHtml,
    ctaButton: {
      label: "Browse Surgical Catalog",
      url: "https://wranglersurgical.com/products",
    },
    footerNotice: `Reference: ${data.inquiry_id}. Replies to this email route directly to our client desk.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
INQUIRY RECEIVED: ${data.inquiry_id}
--------------------------------------------------

Dear ${data.name},

Thank you for contacting Wrangler Surgical Instruments regarding ${data.inquiry_type}.
Reference ID: ${data.inquiry_id}

Our commercial team will review your specifications and contact you within 24-48 business hours.

Lahore Commercial Desk · Sialkot Manufacturing Campus
export@wranglersurgical.com
  `.trim();

  return {
    subject: `Inquiry Received — Wrangler Surgical Instruments (${data.inquiry_id})`,
    html,
    text,
  };
}

export function renderStaffNewInquiryAlertEmail(data: StaffNewInquiryAlertData): EmailRenderResult {
  const adminUrl = "https://wranglersurgical.com/admin/inquiries";

  const contentHtml = `
    <p style="margin:0 0 16px 0;"><strong>Attention Commercial Lead Desk:</strong></p>
    <p style="margin:0 0 16px 0;">
      A new web inquiry has been received through the website contact portal.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAFCFC;border:1px solid #D6DDDF;border-radius:6px;padding:16px;margin:16px 0;">
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;width:35%;">Inquirer Name:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:700;color:#111B1E;">${escapeHtml(data.name)}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Email Address:</td>
        <td style="padding:4px 0;font-size:13px;color:#0B6272;">${escapeHtml(data.email)}</td>
      </tr>
      ${data.phone ? `<tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Phone Number:</td>
        <td style="padding:4px 0;font-size:13px;font-family:ui-monospace,monospace;color:#111B1E;">${escapeHtml(data.phone)}</td>
      </tr>` : ""}
      ${data.company ? `<tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Company / Clinic:</td>
        <td style="padding:4px 0;font-size:13px;color:#111B1E;">${escapeHtml(data.company)}</td>
      </tr>` : ""}
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Country / Region:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#111B1E;">${escapeHtml(data.country || "Not specified")}</td>
      </tr>
      <tr>
        <td style="padding:4px 0;font-size:12px;color:#66767B;">Inquiry Type:</td>
        <td style="padding:4px 0;font-size:13px;font-weight:600;color:#084E5B;">${escapeHtml(data.inquiry_type.toUpperCase())}</td>
      </tr>
    </table>

    <div style="background-color:#FFFFFF;border:1px solid #E9EDEE;border-radius:4px;padding:14px;margin:16px 0;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#66767B;margin-bottom:6px;">Message Content:</div>
      <div style="font-size:13px;line-height:20px;color:#111B1E;white-space:pre-wrap;">${escapeHtml(data.message)}</div>
    </div>
  `;

  const html = renderEmailLayout({
    preheader: `[NEW INQUIRY] from ${data.name} (${data.inquiry_type}) - ${data.email}`,
    headline: `New Web Inquiry — ${data.name}`,
    badgeText: "NEW PROSPECT LEAD",
    badgeType: "info",
    contentHtml,
    ctaButton: {
      label: "Respond via Admin Portal",
      url: adminUrl,
    },
    footerNotice: `Inquiry ID: ${data.inquiry_id}. Registered from web contact gateway.`,
  });

  const text = `
[NEW INQUIRY] from ${data.name}
--------------------------------------------------

Name: ${data.name}
Email: ${data.email}
Phone: ${data.phone || "N/A"}
Company: ${data.company || "N/A"}
Country: ${data.country || "N/A"}
Type: ${data.inquiry_type}

Message:
${data.message}

Admin Portal: ${adminUrl}
  `.trim();

  return {
    subject: `[NEW INQUIRY] ${data.inquiry_type.toUpperCase()} from ${data.name} (${data.country || "Global"})`,
    html,
    text,
  };
}
