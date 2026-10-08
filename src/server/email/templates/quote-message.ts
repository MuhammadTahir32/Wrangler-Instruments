/**
 * Quote Message / Discussion Thread Email Template (P5-10)
 * Triggered on new communications in the quotation collaboration thread.
 */

import type { EmailRenderResult, QuoteMessageTemplateData } from "../types";
import { escapeHtml, renderEmailLayout } from "./base-layout";

export function renderQuoteMessageEmail(data: QuoteMessageTemplateData): EmailRenderResult {
  const quoteNum = data.quote_number;
  const magicToken = data.magic_token || quoteNum;
  const portalUrl = `https://wranglersurgical.com/quote/status/${encodeURIComponent(magicToken)}`;

  const contentHtml = `
    <p style="margin:0 0 16px 0;">Dear ${escapeHtml(data.recipient_name)},</p>
    <p style="margin:0 0 16px 0;">
      A new message has been posted regarding quotation 
      <strong style="font-family:ui-monospace,monospace;color:#0B6272;">${escapeHtml(quoteNum)}</strong>
      by <strong>${escapeHtml(data.sender_name)}</strong>:
    </p>

    <!-- Message Excerpt Box -->
    <div style="background-color:#FAFCFC;border-left:4px solid #0B6272;border-top:1px solid #E9EDEE;border-right:1px solid #E9EDEE;border-bottom:1px solid #E9EDEE;border-radius:4px;padding:16px 20px;margin:20px 0;font-style:italic;color:#111B1E;font-size:14px;line-height:22px;">
      "${escapeHtml(data.message_excerpt)}"
    </div>

    <p style="margin:16px 0 0 0;font-size:13px;line-height:20px;color:#4A585D;">
      To keep all technical specifications and commercial records consolidated, please post your reply directly
      within the quotation thread using the button below.
    </p>
  `;

  const html = renderEmailLayout({
    preheader: `New message on RFQ ${quoteNum} from ${data.sender_name}: "${data.message_excerpt.slice(0, 80)}"`,
    headline: `New Message on RFQ ${quoteNum}`,
    badgeText: "THREAD COMMUNICATION",
    badgeType: "info",
    contentHtml,
    ctaButton: {
      label: "Open Discussion Thread & Reply",
      url: portalUrl,
    },
    footerNotice: `Quote Thread Reference: ${quoteNum}. All correspondence is archived for quality audit trails.`,
  });

  const text = `
WRANGLER SURGICAL INSTRUMENTS
NEW MESSAGE ON QUOTATION: ${quoteNum}
--------------------------------------------------

Dear ${data.recipient_name},

A new message has been posted by ${data.sender_name} regarding quotation ${quoteNum}:

"${data.message_excerpt}"

Reply directly within the secure portal thread:
${portalUrl}

Sialkot Manufacturing Campus: Small Industries Estate, Sialkot 51310, Pakistan.
Lahore Commercial Office: 14-C Main Boulevard, Gulberg II, Lahore.
  `.trim();

  return {
    subject: `New Message on RFQ ${quoteNum} (${data.sender_name}) | Wrangler Surgical Instruments`,
    html,
    text,
  };
}
