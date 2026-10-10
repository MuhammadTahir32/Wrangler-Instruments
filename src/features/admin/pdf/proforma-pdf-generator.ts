/**
 * Official International Commercial Proforma Quotation PDF Generator
 * Wrangler Surgical Instruments · P6-16
 * Matches 01-PRD.md §11.3 & §12.2 and HIFI-ADMIN-SPEC.md §7.2
 * Strict TypeScript: Zero `any` policy
 */

import { PDFDocument, StandardFonts, PDFFont, PDFPage } from "pdf-lib";
import {
  PDF_COLORS,
  A4_DIMENSIONS,
  sanitizePdfText,
  wrapText,
} from "./pdf-theme";
import { formatPdfCurrency, formatPdfDate } from "./pdf-download-utils";

export interface ProformaPdfItem {
  id?: string;
  sku: string;
  name: string;
  finish: string;
  quantity: number;
  quotedUnitPrice: number;
  lineTotal: number;
  laserEtching?: string;
  specNotes?: string;
}

export interface ProformaPdfInput {
  proformaNumber: string;
  issueDate?: string;
  quoteNumber: string;
  expiryDate?: string;
  buyer: {
    organizationName: string;
    contactName: string;
    country: string;
    countryCode: string;
    email: string;
    phone: string;
    destinationPort?: string;
    taxId?: string;
  };
  commercialTerms: {
    incoterm: string;
    currency: string;
    paymentTerms: string;
    priceValidityDays: number;
    estimatedLeadTimeWeeks: number;
  };
  items: ProformaPdfItem[];
  subtotalFob: number;
  freightAndInsurance: number;
  totalQuotedValue: number;
  bankDetails?: {
    beneficiary?: string;
    bankName?: string;
    swiftBic?: string;
    iban?: string;
  };
  signatory?: {
    name?: string;
    title?: string;
    location?: string;
  };
}

/**
 * Generates an official, validated commercial proforma invoice PDF document.
 * Returns a raw Uint8Array that can be downloaded or previewed.
 */
export async function generateProformaPdf(input: ProformaPdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  // Standard fonts
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await doc.embedFont(StandardFonts.Courier);
  const fontMonoBold = await doc.embedFont(StandardFonts.CourierBold);
  const fontSerifBold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const { width: PAGE_WIDTH, height: PAGE_HEIGHT, margin: MARGIN, contentWidth: CONTENT_WIDTH } = A4_DIMENSIONS;

  const proformaNumber = sanitizePdfText(input.proformaNumber || "PI-2026-EXPORT");
  const issueDate = formatPdfDate(input.issueDate);
  const quoteRef = sanitizePdfText(input.quoteNumber || "WR-RFQ");
  const currency = sanitizePdfText(input.commercialTerms.currency || "USD").toUpperCase();

  // Helper for drawing right-aligned text
  function drawTextRight(
    page: PDFPage,
    text: string,
    rightX: number,
    y: number,
    font: PDFFont,
    size: number,
    color = PDF_COLORS.ink950
  ) {
    const textWidth = font.widthOfTextAtSize(text, size);
    page.drawText(text, {
      x: rightX - textWidth,
      y,
      size,
      font,
      color,
    });
  }

  // Draw corporate header
  function drawHeader(page: PDFPage) {
    // Top emblem badge
    page.drawRectangle({
      x: MARGIN,
      y: PAGE_HEIGHT - MARGIN - 38,
      width: 36,
      height: 38,
      color: PDF_COLORS.ink950,
      borderColor: PDF_COLORS.gold500,
      borderWidth: 1,
    });

    page.drawText("W", {
      x: MARGIN + 9,
      y: PAGE_HEIGHT - MARGIN - 28,
      size: 20,
      font: fontSerifBold,
      color: PDF_COLORS.gold400,
    });

    // Company Title & Description
    page.drawText("WRANGLER SURGICAL INSTRUMENTS (PVT) LTD", {
      x: MARGIN + 44,
      y: PAGE_HEIGHT - MARGIN - 12,
      size: 11,
      font: fontBold,
      color: PDF_COLORS.ink950,
    });

    page.drawText("Manufacturer & Exporter of Precision Drop-Forged Surgical Instrumentation", {
      x: MARGIN + 44,
      y: PAGE_HEIGHT - MARGIN - 23,
      size: 7.5,
      font: fontRegular,
      color: PDF_COLORS.steel700,
    });

    page.drawText("Small Industrial Estate, Sialkot 51310, Punjab, Pakistan | Web: wrangler.pk | Tel: +92 52 3550123", {
      x: MARGIN + 44,
      y: PAGE_HEIGHT - MARGIN - 33,
      size: 6.8,
      font: fontRegular,
      color: PDF_COLORS.steel500,
    });

    // Chamber & Regulatory Credentials Strip
    page.drawText("SCCI Reg: SCCI-M-110294  |  NTN: 2984102-7  |  STRN: 32-77-8761-002-19  |  ISO 13485:2016  |  CE MDR 2017/745 Class Ir", {
      x: MARGIN + 44,
      y: PAGE_HEIGHT - MARGIN - 42,
      size: 6.3,
      font: fontBold,
      color: PDF_COLORS.petrol800,
    });

    // Right-side Document Badge
    const badgeW = 160;
    const badgeH = 18;
    const badgeX = PAGE_WIDTH - MARGIN - badgeW;
    const badgeY = PAGE_HEIGHT - MARGIN - badgeH;

    page.drawRectangle({
      x: badgeX,
      y: badgeY,
      width: badgeW,
      height: badgeH,
      color: PDF_COLORS.petrol800,
    });

    const badgeTitle = "OFFICIAL PROFORMA INVOICE";
    const badgeTitleW = fontBold.widthOfTextAtSize(badgeTitle, 7.5);
    page.drawText(badgeTitle, {
      x: badgeX + (badgeW - badgeTitleW) / 2,
      y: badgeY + 5.5,
      size: 7.5,
      font: fontBold,
      color: PDF_COLORS.gold400,
    });

    drawTextRight(page, proformaNumber, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN - 32, fontMonoBold, 11, PDF_COLORS.ink950);
    drawTextRight(page, `Date: ${issueDate}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN - 42, fontRegular, 7.5, PDF_COLORS.steel700);
    drawTextRight(page, `Ref Quote: ${quoteRef}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN - 51, fontMono, 7, PDF_COLORS.steel500);

    // Header dividing line
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - MARGIN - 58 },
      end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - MARGIN - 58 },
      thickness: 1.5,
      color: PDF_COLORS.ink950,
    });
  }

  // Draw footer
  function drawFooter(page: PDFPage, pageNum: number, totalPages: number) {
    page.drawLine({
      start: { x: MARGIN, y: MARGIN + 18 },
      end: { x: PAGE_WIDTH - MARGIN, y: MARGIN + 18 },
      thickness: 0.5,
      color: PDF_COLORS.steel300,
    });

    page.drawText("Wrangler Surgical Instruments (Pvt) Ltd - Official Export Commercial Quotation - Confidential", {
      x: MARGIN,
      y: MARGIN + 8,
      size: 6.5,
      font: fontRegular,
      color: PDF_COLORS.steel500,
    });

    const pageStr = `Page ${pageNum} of ${totalPages}`;
    drawTextRight(page, pageStr, PAGE_WIDTH - MARGIN, MARGIN + 8, fontMono, 6.5, PDF_COLORS.steel500);
  }

  // Setup first page
  let currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const pages: PDFPage[] = [currentPage];

  drawHeader(currentPage);

  // ==========================================================================
  // DUAL CARDS: BUYER INSTITUTION & COMMERCIAL TERMS
  // ==========================================================================
  const cardsY = PAGE_HEIGHT - MARGIN - 66;
  const cardHeight = 84;
  const cardGap = 12;
  const cardWidth = (CONTENT_WIDTH - cardGap) / 2;

  // Left Card: Buyer Institution
  currentPage.drawRectangle({
    x: MARGIN,
    y: cardsY - cardHeight,
    width: cardWidth,
    height: cardHeight,
    color: PDF_COLORS.steel50,
    borderColor: PDF_COLORS.steel200,
    borderWidth: 0.8,
  });

  currentPage.drawText("BUYER / CONSIGNEE INSTITUTION", {
    x: MARGIN + 10,
    y: cardsY - 14,
    size: 7.5,
    font: fontBold,
    color: PDF_COLORS.petrol800,
  });

  currentPage.drawLine({
    start: { x: MARGIN + 10, y: cardsY - 18 },
    end: { x: MARGIN + cardWidth - 10, y: cardsY - 18 },
    thickness: 0.5,
    color: PDF_COLORS.steel200,
  });

  const orgName = sanitizePdfText(input.buyer.organizationName || "Hospital Institution");
  const contactName = sanitizePdfText(input.buyer.contactName || "Procurement Director");
  const country = sanitizePdfText(input.buyer.country || "International");
  const countryCode = sanitizePdfText(input.buyer.countryCode || "");
  const contactLine = `${sanitizePdfText(input.buyer.email)}  |  ${sanitizePdfText(input.buyer.phone)}`;

  currentPage.drawText(orgName, {
    x: MARGIN + 10,
    y: cardsY - 32,
    size: 9.5,
    font: fontBold,
    color: PDF_COLORS.ink950,
  });

  currentPage.drawText(`Attn: ${contactName}`, {
    x: MARGIN + 10,
    y: cardsY - 45,
    size: 8,
    font: fontRegular,
    color: PDF_COLORS.steel700,
  });

  currentPage.drawText(`Country: ${country} ${countryCode ? `(${countryCode})` : ""}`, {
    x: MARGIN + 10,
    y: cardsY - 57,
    size: 7.5,
    font: fontRegular,
    color: PDF_COLORS.steel700,
  });

  currentPage.drawText(contactLine, {
    x: MARGIN + 10,
    y: cardsY - 70,
    size: 6.8,
    font: fontMono,
    color: PDF_COLORS.steel500,
  });

  // Right Card: Commercial Export Terms
  const rightCardX = MARGIN + cardWidth + cardGap;
  currentPage.drawRectangle({
    x: rightCardX,
    y: cardsY - cardHeight,
    width: cardWidth,
    height: cardHeight,
    color: PDF_COLORS.steel50,
    borderColor: PDF_COLORS.steel200,
    borderWidth: 0.8,
  });

  currentPage.drawText("COMMERCIAL TERMS & INCOTERMS 2020", {
    x: rightCardX + 10,
    y: cardsY - 14,
    size: 7.5,
    font: fontBold,
    color: PDF_COLORS.petrol800,
  });

  currentPage.drawLine({
    start: { x: rightCardX + 10, y: cardsY - 18 },
    end: { x: rightCardX + cardWidth - 10, y: cardsY - 18 },
    thickness: 0.5,
    color: PDF_COLORS.steel200,
  });

  const terms = input.commercialTerms;
  const col1X = rightCardX + 10;
  const col2X = rightCardX + cardWidth / 2 + 5;

  // Row 1
  currentPage.drawText("Trade Terms:", { x: col1X, y: cardsY - 30, size: 7, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(sanitizePdfText(terms.incoterm || "FOB Sialkot"), { x: col1X, y: cardsY - 40, size: 8, font: fontBold, color: PDF_COLORS.ink950 });

  currentPage.drawText("Trade Currency:", { x: col2X, y: cardsY - 30, size: 7, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(currency, { x: col2X, y: cardsY - 40, size: 8, font: fontMonoBold, color: PDF_COLORS.ink950 });

  // Row 2
  currentPage.drawText("Destination Port:", { x: col1X, y: cardsY - 52, size: 7, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(sanitizePdfText(input.buyer.destinationPort || "To Be Advised"), { x: col1X, y: cardsY - 62, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });

  currentPage.drawText("Price Validity:", { x: col2X, y: cardsY - 52, size: 7, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(`${terms.priceValidityDays || 30} Days Firm Lock`, { x: col2X, y: cardsY - 62, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });

  // Row 3
  currentPage.drawText("Lead Time:", { x: col1X, y: cardsY - 73, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(`${terms.estimatedLeadTimeWeeks || 4} Wks Ex-Factory`, { x: col1X + 45, y: cardsY - 73, size: 6.8, font: fontBold, color: PDF_COLORS.steel700 });

  currentPage.drawText("Payment:", { x: col2X, y: cardsY - 73, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(sanitizePdfText(terms.paymentTerms || "30% Adv / 70% LC").slice(0, 22), { x: col2X + 38, y: cardsY - 73, size: 6.8, font: fontBold, color: PDF_COLORS.steel700 });

  // ==========================================================================
  // TABLE HEADER
  // ==========================================================================
  let cursorY = cardsY - cardHeight - 16;

  currentPage.drawText("ITEMIZED WHOLESALE PRICING MATRIX", {
    x: MARGIN,
    y: cursorY,
    size: 8,
    font: fontBold,
    color: PDF_COLORS.ink950,
  });

  drawTextRight(currentPage, "Harmonized System Code (HS Code): 9018.9000 (Surgical Instruments)", PAGE_WIDTH - MARGIN, cursorY, fontRegular, 6.8, PDF_COLORS.steel500);

  cursorY -= 14;

  const tableHeaderH = 18;
  currentPage.drawRectangle({
    x: MARGIN,
    y: cursorY - tableHeaderH,
    width: CONTENT_WIDTH,
    height: tableHeaderH,
    color: PDF_COLORS.petrol800,
  });

  // Column X offsets
  const colIndexX = MARGIN + 4;
  const colSkuX = MARGIN + 22;
  const colDescX = MARGIN + 105;
  const colFinishX = MARGIN + 310;
  const colQtyRightX = MARGIN + 380;
  const colUnitPriceRightX = MARGIN + 450;
  const colTotalRightX = PAGE_WIDTH - MARGIN - 6;

  currentPage.drawText("#", { x: colIndexX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("SKU Code", { x: colSkuX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("Description & Custom Specification", { x: colDescX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("Finish", { x: colFinishX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  drawTextRight(currentPage, "Qty", colQtyRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
  drawTextRight(currentPage, `Unit Price (${currency})`, colUnitPriceRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
  drawTextRight(currentPage, `Total (${currency})`, colTotalRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);

  cursorY -= tableHeaderH;

  // ==========================================================================
  // TABLE ROWS WITH AUTOMATIC MULTI-PAGE FLOW
  // ==========================================================================
  const bottomThreshold = 220; // Space reserved on the last page for financial summary + wire instructions + signatures

  for (let i = 0; i < input.items.length; i++) {
    const item = input.items[i];
    if (!item) continue;

    const itemSku = sanitizePdfText(item.sku);
    const itemName = sanitizePdfText(item.name);
    const itemFinish = sanitizePdfText(item.finish).replace(/_/g, " ");
    const itemQty = Number(item.quantity || 0);
    const itemPrice = Number(item.quotedUnitPrice || 0);
    const itemTotal = Number(item.lineTotal || 0);
    const laserEtch = item.laserEtching ? sanitizePdfText(item.laserEtching) : "";
    const specNotes = item.specNotes ? sanitizePdfText(item.specNotes) : "";

    const descLines = wrapText(itemName, fontBold, 7.5, 200);
    let rowH = 18 + (descLines.length - 1) * 9;
    if (laserEtch) rowH += 8;
    if (specNotes) rowH += 8;
    rowH = Math.max(rowH, 20);

    // If row would cross threshold, start new page
    if (cursorY - rowH < (i === input.items.length - 1 ? bottomThreshold : 50)) {
      currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      pages.push(currentPage);
      drawHeader(currentPage);

      cursorY = PAGE_HEIGHT - MARGIN - 70;
      // Re-draw table header
      currentPage.drawRectangle({
        x: MARGIN,
        y: cursorY - tableHeaderH,
        width: CONTENT_WIDTH,
        height: tableHeaderH,
        color: PDF_COLORS.petrol800,
      });
      currentPage.drawText("#", { x: colIndexX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("SKU Code", { x: colSkuX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("Description & Custom Specification", { x: colDescX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("Finish", { x: colFinishX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      drawTextRight(currentPage, "Qty", colQtyRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
      drawTextRight(currentPage, `Unit Price (${currency})`, colUnitPriceRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
      drawTextRight(currentPage, `Total (${currency})`, colTotalRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);

      cursorY -= tableHeaderH;
    }

    // Row Background (Alternating subtle tint)
    if (i % 2 === 1) {
      currentPage.drawRectangle({
        x: MARGIN,
        y: cursorY - rowH,
        width: CONTENT_WIDTH,
        height: rowH,
        color: PDF_COLORS.steel50,
      });
    }

    // Row border bottom
    currentPage.drawLine({
      start: { x: MARGIN, y: cursorY - rowH },
      end: { x: PAGE_WIDTH - MARGIN, y: cursorY - rowH },
      thickness: 0.5,
      color: PDF_COLORS.steel200,
    });

    const textTopY = cursorY - 11;

    // Index & SKU
    currentPage.drawText(String(i + 1), { x: colIndexX, y: textTopY, size: 7, font: fontMono, color: PDF_COLORS.steel500 });
    currentPage.drawText(itemSku, { x: colSkuX, y: textTopY, size: 7.5, font: fontMonoBold, color: PDF_COLORS.petrol800 });

    // Multi-line Description
    let descY = textTopY;
    for (const dLine of descLines) {
      currentPage.drawText(dLine, { x: colDescX, y: descY, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });
      descY -= 9;
    }

    if (laserEtch) {
      currentPage.drawText(`Marking: "${laserEtch}"`, { x: colDescX, y: descY, size: 6.5, font: fontMono, color: PDF_COLORS.petrol700 });
      descY -= 8;
    }
    if (specNotes) {
      currentPage.drawText(`Spec: ${specNotes}`, { x: colDescX, y: descY, size: 6.2, font: fontRegular, color: PDF_COLORS.steel500 });
    }

    // Finish
    currentPage.drawText(itemFinish.slice(0, 14), { x: colFinishX, y: textTopY, size: 7, font: fontRegular, color: PDF_COLORS.steel700 });

    // Qty, Unit price, Total
    drawTextRight(currentPage, itemQty.toLocaleString(), colQtyRightX, textTopY, fontMonoBold, 7.5, PDF_COLORS.ink950);
    drawTextRight(currentPage, formatPdfCurrency(itemPrice, currency), colUnitPriceRightX, textTopY, fontMono, 7.5, PDF_COLORS.ink950);
    drawTextRight(currentPage, formatPdfCurrency(itemTotal, currency), colTotalRightX, textTopY, fontMonoBold, 7.5, PDF_COLORS.ink950);

    cursorY -= rowH;
  }

  // Border enclosing whole table
  currentPage.drawLine({
    start: { x: MARGIN, y: cursorY },
    end: { x: PAGE_WIDTH - MARGIN, y: cursorY },
    thickness: 1,
    color: PDF_COLORS.steel300,
  });

  cursorY -= 12;

  // ==========================================================================
  // FINANCIAL SUMMARY CARD (Right aligned)
  // ==========================================================================
  const sumW = 210;
  const sumX = PAGE_WIDTH - MARGIN - sumW;
  const sumH = 54;

  currentPage.drawRectangle({
    x: sumX,
    y: cursorY - sumH,
    width: sumW,
    height: sumH,
    color: PDF_COLORS.steel50,
    borderColor: PDF_COLORS.steel300,
    borderWidth: 0.8,
  });

  // Subtotal line
  currentPage.drawText("Subtotal (FOB Sialkot):", { x: sumX + 8, y: cursorY - 14, size: 7.2, font: fontRegular, color: PDF_COLORS.steel700 });
  drawTextRight(currentPage, formatPdfCurrency(input.subtotalFob, currency), sumX + sumW - 8, cursorY - 14, fontMono, 7.5, PDF_COLORS.ink950);

  // Freight & Insurance line
  currentPage.drawText("Freight & Transit Insurance:", { x: sumX + 8, y: cursorY - 26, size: 7.2, font: fontRegular, color: PDF_COLORS.steel700 });
  drawTextRight(currentPage, formatPdfCurrency(input.freightAndInsurance, currency), sumX + sumW - 8, cursorY - 26, fontMono, 7.5, PDF_COLORS.ink950);

  // Total Quoted line (Gold highlight)
  const totalBoxY = cursorY - sumH;
  currentPage.drawRectangle({
    x: sumX,
    y: totalBoxY,
    width: sumW,
    height: 22,
    color: PDF_COLORS.gold100,
    borderColor: PDF_COLORS.gold500,
    borderWidth: 0.8,
  });

  currentPage.drawText(`TOTAL QUOTED (${currency}):`, {
    x: sumX + 8,
    y: totalBoxY + 6.5,
    size: 7.5,
    font: fontBold,
    color: PDF_COLORS.petrol900,
  });

  drawTextRight(
    currentPage,
    formatPdfCurrency(input.totalQuotedValue, currency),
    sumX + sumW - 8,
    totalBoxY + 6.5,
    fontMonoBold,
    9.5,
    PDF_COLORS.petrol900
  );

  cursorY = cursorY - sumH - 12;

  // ==========================================================================
  // BANK WIRE TRANSFER INSTRUCTIONS (HABIB METROPOLITAN BANK)
  // ==========================================================================
  const bankH = 46;
  currentPage.drawRectangle({
    x: MARGIN,
    y: cursorY - bankH,
    width: CONTENT_WIDTH,
    height: bankH,
    color: PDF_COLORS.petrol50,
    borderColor: PDF_COLORS.petrol700,
    borderWidth: 0.8,
  });

  currentPage.drawText("INTERNATIONAL BANK WIRE INSTRUCTIONS (HABIB METROPOLITAN BANK LTD)", {
    x: MARGIN + 8,
    y: cursorY - 12,
    size: 7.2,
    font: fontBold,
    color: PDF_COLORS.petrol900,
  });

  const bCol1X = MARGIN + 8;
  const bCol2X = MARGIN + 140;
  const bCol3X = MARGIN + 270;
  const bCol4X = MARGIN + 375;

  currentPage.drawText("Beneficiary:", { x: bCol1X, y: cursorY - 23, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText("Wrangler Surgical (Pvt) Ltd", { x: bCol1X, y: cursorY - 32, size: 7.2, font: fontBold, color: PDF_COLORS.ink950 });

  currentPage.drawText("Bank / Branch:", { x: bCol2X, y: cursorY - 23, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText("Habib Metro Bank, Sialkot", { x: bCol2X, y: cursorY - 32, size: 7.2, font: fontBold, color: PDF_COLORS.ink950 });

  currentPage.drawText("SWIFT / BIC:", { x: bCol3X, y: cursorY - 23, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(input.bankDetails?.swiftBic || "HMBKPKKA", { x: bCol3X, y: cursorY - 32, size: 7.5, font: fontMonoBold, color: PDF_COLORS.petrol800 });

  currentPage.drawText(`IBAN (${currency} Account):`, { x: bCol4X, y: cursorY - 23, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(input.bankDetails?.iban || "PK36HMBK0001249009180101", { x: bCol4X, y: cursorY - 32, size: 7.5, font: fontMonoBold, color: PDF_COLORS.petrol900 });

  currentPage.drawText(`* Mandatory: Please cite Proforma Invoice ${proformaNumber} in wire transfer narrative.`, {
    x: bCol1X,
    y: cursorY - 42,
    size: 6.2,
    font: fontRegular,
    color: PDF_COLORS.steel500,
  });

  cursorY = cursorY - bankH - 14;

  // ==========================================================================
  // SIGNATURES & CORPORATE SEAL
  // ==========================================================================
  const sigColW = (CONTENT_WIDTH - 40) / 2;

  // Left Signatory (Wrangler Export Directorate)
  currentPage.drawText("ISSUED FOR WRANGLER SURGICAL INSTRUMENTS:", {
    x: MARGIN,
    y: cursorY - 8,
    size: 6.8,
    font: fontBold,
    color: PDF_COLORS.steel700,
  });

  currentPage.drawLine({
    start: { x: MARGIN, y: cursorY - 28 },
    end: { x: MARGIN + sigColW, y: cursorY - 28 },
    thickness: 0.8,
    color: PDF_COLORS.steel400,
  });

  currentPage.drawText(sanitizePdfText(input.signatory?.name || "Hamza Farooq"), {
    x: MARGIN,
    y: cursorY - 25,
    size: 8.5,
    font: fontSerifBold,
    color: PDF_COLORS.ink950,
  });

  currentPage.drawText(
    `${sanitizePdfText(input.signatory?.title || "Export Director")} - ${sanitizePdfText(input.signatory?.location || "Factory Directorate Sialkot")}`,
    {
      x: MARGIN,
      y: cursorY - 37,
      size: 6.5,
      font: fontRegular,
      color: PDF_COLORS.steel500,
    }
  );

  // Right Signatory (Authorized Buyer Acceptance)
  const buyerSigX = PAGE_WIDTH - MARGIN - sigColW;
  currentPage.drawText("ACCEPTED BY AUTHORIZED BUYER / TENDER DIRECTOR:", {
    x: buyerSigX,
    y: cursorY - 8,
    size: 6.8,
    font: fontBold,
    color: PDF_COLORS.steel700,
  });

  currentPage.drawLine({
    start: { x: buyerSigX, y: cursorY - 28 },
    end: { x: buyerSigX + sigColW, y: cursorY - 28 },
    thickness: 0.8,
    color: PDF_COLORS.steel400,
  });

  currentPage.drawText("Authorized Signature & Official Hospital Stamp", {
    x: buyerSigX + 15,
    y: cursorY - 25,
    size: 7,
    font: fontRegular,
    color: PDF_COLORS.steel400,
  });

  currentPage.drawText("Date: ________________________", {
    x: buyerSigX,
    y: cursorY - 37,
    size: 6.5,
    font: fontRegular,
    color: PDF_COLORS.steel500,
  });

  // ==========================================================================
  // FOOTERS ON ALL PAGES
  // ==========================================================================
  const totalPages = pages.length;
  for (let p = 0; p < totalPages; p++) {
    const pageTarget = pages[p];
    if (pageTarget) {
      drawFooter(pageTarget, p + 1, totalPages);
    }
  }

  return await doc.save();
}
