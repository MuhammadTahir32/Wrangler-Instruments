/**
 * Base Email Layout & HTML Escaper (P5-10)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 *
 * Implements high-deliverability, table-based responsive HTML layout
 * adhering strictly to brand design tokens (Petrol-600 #0B6272, Steel-50 #F5F7F7).
 */

export function escapeHtml(unsafe: string | null | undefined): string {
  if (!unsafe) return "";
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export interface EmailLayoutOptions {
  preheader?: string;
  headline: string;
  badgeText?: string;
  badgeType?: "info" | "success" | "warning" | "neutral";
  contentHtml: string;
  ctaButton?: {
    label: string;
    url: string;
  };
  footerNotice?: string;
}

export function renderEmailLayout(options: EmailLayoutOptions): string {
  const preheaderText = options.preheader
    ? `<div style="display:none;font-size:1px;color:#333333;line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
        ${escapeHtml(options.preheader)}
        &nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;
      </div>`
    : "";

  let badgeBg = "#EDF6F7";
  let badgeColor = "#0B6272";
  let badgeBorder = "#A9D5DB";

  if (options.badgeType === "success") {
    badgeBg = "#E3F3EA";
    badgeColor = "#17704A";
    badgeBorder = "#A8DCBC";
  } else if (options.badgeType === "warning") {
    badgeBg = "#FBF1DC";
    badgeColor = "#945A06";
    badgeBorder = "#ECCF98";
  } else if (options.badgeType === "neutral") {
    badgeBg = "#E9EDEE";
    badgeColor = "#4A585D";
    badgeBorder = "#D6DDDF";
  }

  const badgeHtml = options.badgeText
    ? `<span style="display:inline-block;padding:4px 10px;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:${badgeColor};background-color:${badgeBg};border:1px solid ${badgeBorder};border-radius:4px;margin-bottom:12px;">
        ${escapeHtml(options.badgeText)}
      </span>`
    : "";

  const ctaHtml = options.ctaButton
    ? `<table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin:28px 0 16px 0;">
        <tr>
          <td align="left" style="border-radius:6px;background-color:#0B6272;">
            <a href="${escapeHtml(options.ctaButton.url)}" target="_blank" style="display:inline-block;padding:12px 24px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;border-radius:6px;background-color:#0B6272;border:1px solid #084E5B;">
              ${escapeHtml(options.ctaButton.label)} &rarr;
            </a>
          </td>
        </tr>
      </table>`
    : "";

  const footerNoticeHtml = options.footerNotice
    ? `<p style="margin:0 0 12px 0;font-size:12px;line-height:18px;color:#8A999D;">
        ${escapeHtml(options.footerNotice)}
      </p>`
    : "";

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${escapeHtml(options.headline)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
  </style>
  <![endif]-->
</head>
<body style="margin:0;padding:0;background-color:#F5F7F7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;color:#111B1E;">
  ${preheaderText}

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#F5F7F7;padding:32px 16px;">
    <tr>
      <td align="center">
        <!-- Main Shell Container (600px max) -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;background-color:#FFFFFF;border:1px solid #D6DDDF;border-radius:8px;overflow:hidden;box-shadow:0 1px 3px rgba(17,27,30,0.04);">
          
          <!-- Top Accent Teal Bar -->
          <tr>
            <td style="height:4px;background-color:#0B6272;"></td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td style="padding:28px 32px 20px 32px;border-bottom:1px solid #E9EDEE;background-color:#FAFCFC;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="left">
                    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;font-size:16px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:#0B6272;line-height:20px;">
                      WRANGLER <span style="color:#111B1E;font-weight:400;">SURGICAL</span>
                    </div>
                    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;color:#66767B;margin-top:4px;">
                      CE Mark · ISO 13485:2016 · Sialkot Metallurgy
                    </div>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:10px;color:#8A999D;letter-spacing:0.05em;border:1px solid #D6DDDF;padding:3px 8px;border-radius:4px;">
                      VERIFIED DISPATCH
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body Content Area -->
          <tr>
            <td style="padding:32px 32px 28px 32px;">
              ${badgeHtml}
              <h1 style="margin:0 0 16px 0;font-size:20px;font-weight:700;line-height:28px;color:#111B1E;letter-spacing:-0.01em;">
                ${escapeHtml(options.headline)}
              </h1>

              <div style="font-size:14px;line-height:22px;color:#2F3A3F;">
                ${options.contentHtml}
              </div>

              ${ctaHtml}
            </td>
          </tr>

          <!-- Compliance & Origin Footer -->
          <tr>
            <td style="padding:24px 32px;background-color:#F5F7F7;border-top:1px solid #E9EDEE;">
              ${footerNoticeHtml}
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="left" style="font-size:11px;line-height:16px;color:#8A999D;">
                    <strong>Wrangler Surgical Instruments</strong><br />
                    Manufacturing Campus: Small Industries Estate, Sialkot 51310, Pakistan<br />
                    Lahore Commercial Office: 14-C Main Boulevard, Gulberg II, Lahore<br />
                    Direct Commercial Desk: export@wranglersurgical.com · +92 (52) 355-1200
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>

        <!-- Unsubscribe / Transactional Notice -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin-top:16px;">
          <tr>
            <td align="center" style="font-size:11px;line-height:16px;color:#8A999D;padding:0 8px;">
              This is a critical transactional procurement message regarding your clinical account.
              Replies to this email are monitored directly by our Lahore &amp; Sialkot operations desks.
            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
</body>
</html>`;
}
