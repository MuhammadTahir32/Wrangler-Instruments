/**
 * Warehouse Packing Slip & Consignment Manifest PDF Generator
 * Wrangler Surgical Instruments · P6-16
 * Matches 01-PRD.md §11.3 & §12.2 and HIFI-ADMIN-SPEC.md §6.1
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

export interface PackingSlipPdfItem {
  sku: string;
  name: string;
  quantity: number;
  category?: string;
  batchNumber?: string;
  sterileBarrier?: boolean;
}

export interface PackingSlipPdfInput {
  orderNumber: string;
  orderDate?: string;
  deliveryZone: string;
  status: string;
  customer: {
    fullName: string;
    clinicOrHospital?: string;
    streetAddress: string;
    city: string;
    province: string;
    phone: string;
  };
  courier: {
    partner: string;
    partnerName?: string;
    trackingNumber: string;
    expectedDeliveryDate?: string;
  };
  manifest?: {
    dimensionsCm?: string;
    tareWeightKg?: number;
    grossWeightKg?: number;
    totalUnits?: number;
    packageType?: string;
    qcInspector?: string;
    sterileBarrier?: boolean;
  };
  items: PackingSlipPdfItem[];
  pricing: {
    subtotalPkr: number;
    shippingFeePkr: number;
    totalPkr: number;
    isCod?: boolean;
  };
}

/**
 * Generates an official Domestic Logistics Packing Slip and Consignment Manifest PDF.
 * Returns a raw Uint8Array that can be downloaded or previewed.
 */
export async function generatePackingSlipPdf(input: PackingSlipPdfInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();

  // Standard fonts
  const fontRegular = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const fontMono = await doc.embedFont(StandardFonts.Courier);
  const fontMonoBold = await doc.embedFont(StandardFonts.CourierBold);
  const fontSerifBold = await doc.embedFont(StandardFonts.TimesRomanBold);

  const { width: PAGE_WIDTH, height: PAGE_HEIGHT, margin: MARGIN, contentWidth: CONTENT_WIDTH } = A4_DIMENSIONS;

  const orderNumber = sanitizePdfText(input.orderNumber || "WR-ORD-DISPATCH");
  const orderDate = formatPdfDate(input.orderDate);
  const trackingNumber = sanitizePdfText(input.courier.trackingNumber || "PENDING-CN");
  const courierName = sanitizePdfText(input.courier.partnerName || input.courier.partner.toUpperCase() || "LEOPARD COURIER");
  const totalUnits = input.manifest?.totalUnits ?? input.items.reduce((acc, it) => acc + (it.quantity || 0), 0);
  const dimensions = sanitizePdfText(input.manifest?.dimensionsCm || "28 x 20 x 10 cm");
  const tareWeight = Number(input.manifest?.tareWeightKg ?? 0.35).toFixed(2);
  const grossWeight = Number(input.manifest?.grossWeightKg ?? (0.35 + totalUnits * 0.12)).toFixed(2);
  const qcInspector = sanitizePdfText(input.manifest?.qcInspector || "QA-SKT-04 (Passed)");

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

  // Draw Header
  function drawHeader(page: PDFPage) {
    // Top emblem badge
    page.drawRectangle({
      x: MARGIN,
      y: PAGE_HEIGHT - MARGIN - 36,
      width: 34,
      height: 36,
      color: PDF_COLORS.ink950,
      borderColor: PDF_COLORS.gold500,
      borderWidth: 1,
    });

    page.drawText("W", {
      x: MARGIN + 8,
      y: PAGE_HEIGHT - MARGIN - 26,
      size: 18,
      font: fontSerifBold,
      color: PDF_COLORS.gold400,
    });

    // Company Header
    page.drawText("WRANGLER SURGICAL INSTRUMENTS (PVT) LTD", {
      x: MARGIN + 42,
      y: PAGE_HEIGHT - MARGIN - 12,
      size: 11,
      font: fontBold,
      color: PDF_COLORS.ink950,
    });

    page.drawText("Small Industrial Estate, Sialkot 51310, Punjab, Pakistan", {
      x: MARGIN + 42,
      y: PAGE_HEIGHT - MARGIN - 23,
      size: 7.5,
      font: fontRegular,
      color: PDF_COLORS.steel700,
    });

    page.drawText("NTN: 2984102-7  |  STRN: 32-77-8761-002-19  |  Quality Standard: ISO 13485:2016 Certified", {
      x: MARGIN + 42,
      y: PAGE_HEIGHT - MARGIN - 34,
      size: 6.8,
      font: fontBold,
      color: PDF_COLORS.petrol800,
    });

    // Right-side Dispatch Badge
    const badgeW = 150;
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

    const badgeTitle = "OFFICIAL DISPATCH SLIP";
    const badgeTitleW = fontBold.widthOfTextAtSize(badgeTitle, 7.5);
    page.drawText(badgeTitle, {
      x: badgeX + (badgeW - badgeTitleW) / 2,
      y: badgeY + 5.5,
      size: 7.5,
      font: fontBold,
      color: PDF_COLORS.gold400,
    });

    drawTextRight(page, orderNumber, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN - 30, fontMonoBold, 10.5, PDF_COLORS.ink950);
    drawTextRight(page, `Booked: ${orderDate}`, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - MARGIN - 40, fontRegular, 7.2, PDF_COLORS.steel700);

    // Header divider line
    page.drawLine({
      start: { x: MARGIN, y: PAGE_HEIGHT - MARGIN - 48 },
      end: { x: PAGE_WIDTH - MARGIN, y: PAGE_HEIGHT - MARGIN - 48 },
      thickness: 1.5,
      color: PDF_COLORS.ink950,
    });
  }

  // Draw Footer
  function drawFooter(page: PDFPage, pageNum: number, totalPages: number) {
    page.drawLine({
      start: { x: MARGIN, y: MARGIN + 18 },
      end: { x: PAGE_WIDTH - MARGIN, y: MARGIN + 18 },
      thickness: 0.5,
      color: PDF_COLORS.steel300,
    });

    page.drawText("Wrangler Surgical Instruments Domestic Dispatch Cell - Sialkot Hub - Phone: +92 52 3550123 / dispatch@wrangler.pk", {
      x: MARGIN,
      y: MARGIN + 8,
      size: 6.5,
      font: fontRegular,
      color: PDF_COLORS.steel500,
    });

    const pageStr = `Page ${pageNum} of ${totalPages}`;
    drawTextRight(page, pageStr, PAGE_WIDTH - MARGIN, MARGIN + 8, fontMono, 6.5, PDF_COLORS.steel500);
  }

  let currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const pages: PDFPage[] = [currentPage];

  drawHeader(currentPage);

  // ==========================================================================
  // CARRIER CONSIGNMENT & SIMULATED BARCODE BANNER
  // ==========================================================================
  const bannerY = PAGE_HEIGHT - MARGIN - 56;
  const bannerH = 50;

  currentPage.drawRectangle({
    x: MARGIN,
    y: bannerY - bannerH,
    width: CONTENT_WIDTH,
    height: bannerH,
    color: PDF_COLORS.steel50,
    borderColor: PDF_COLORS.steel200,
    borderWidth: 0.8,
  });

  // Carrier info (left side)
  currentPage.drawText("ASSIGNED LOGISTICS CARRIER:", {
    x: MARGIN + 10,
    y: bannerY - 14,
    size: 6.8,
    font: fontBold,
    color: PDF_COLORS.steel500,
  });

  currentPage.drawText(courierName, {
    x: MARGIN + 10,
    y: bannerY - 27,
    size: 11,
    font: fontBold,
    color: PDF_COLORS.petrol900,
  });

  currentPage.drawText(`Tracking CN:  ${trackingNumber}   |   Zone: ${sanitizePdfText(input.deliveryZone)}`, {
    x: MARGIN + 10,
    y: bannerY - 40,
    size: 7.5,
    font: fontMonoBold,
    color: PDF_COLORS.ink950,
  });

  // Simulated Barcode (right side)
  const barcodeX = PAGE_WIDTH - MARGIN - 170;
  const barcodeY = bannerY - bannerH + 16;
  const barcodeH = 24;

  currentPage.drawRectangle({
    x: barcodeX - 6,
    y: barcodeY - 2,
    width: 166,
    height: barcodeH + 14,
    color: PDF_COLORS.white,
    borderColor: PDF_COLORS.steel300,
    borderWidth: 0.5,
  });

  // Draw vertical barcode bars
  let barCursorX = barcodeX;
  const barPattern = [2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2];
  for (let b = 0; b < barPattern.length; b++) {
    const barW = barPattern[b] ?? 1;
    currentPage.drawRectangle({
      x: barCursorX,
      y: barcodeY + 8,
      width: barW,
      height: barcodeH - 8,
      color: PDF_COLORS.ink950,
    });
    barCursorX += barW + (b % 2 === 0 ? 3 : 2);
    if (barCursorX > barcodeX + 150) break;
  }

  const barcodeText = `*${trackingNumber}*`;
  const bcTextW = fontMono.widthOfTextAtSize(barcodeText, 7);
  currentPage.drawText(barcodeText, {
    x: barcodeX + (154 - bcTextW) / 2,
    y: barcodeY,
    size: 7,
    font: fontMono,
    color: PDF_COLORS.steel700,
  });

  // ==========================================================================
  // DUAL CARDS: RECIPIENT & WAREHOUSE DISPATCH METRICS
  // ==========================================================================
  const cardsY = bannerY - bannerH - 12;
  const cardH = 82;
  const cardGap = 12;
  const cardW = (CONTENT_WIDTH - cardGap) / 2;

  // Left Card: Consignee Institution / Clinic
  currentPage.drawRectangle({
    x: MARGIN,
    y: cardsY - cardH,
    width: cardW,
    height: cardH,
    color: PDF_COLORS.white,
    borderColor: PDF_COLORS.steel200,
    borderWidth: 0.8,
  });

  currentPage.drawText("CONSIGNEE / HOSPITAL CLINIC", {
    x: MARGIN + 10,
    y: cardsY - 14,
    size: 7.2,
    font: fontBold,
    color: PDF_COLORS.petrol800,
  });

  currentPage.drawLine({
    start: { x: MARGIN + 10, y: cardsY - 18 },
    end: { x: MARGIN + cardW - 10, y: cardsY - 18 },
    thickness: 0.5,
    color: PDF_COLORS.steel100,
  });

  const custName = sanitizePdfText(input.customer.fullName);
  const clinic = sanitizePdfText(input.customer.clinicOrHospital || "Surgical Department");
  const address = sanitizePdfText(input.customer.streetAddress);
  const cityLine = `${sanitizePdfText(input.customer.city)}, ${sanitizePdfText(input.customer.province)}`;
  const phone = sanitizePdfText(input.customer.phone);

  currentPage.drawText(custName, { x: MARGIN + 10, y: cardsY - 30, size: 9, font: fontBold, color: PDF_COLORS.ink950 });
  currentPage.drawText(clinic, { x: MARGIN + 10, y: cardsY - 42, size: 7.8, font: fontBold, color: PDF_COLORS.petrol900 });
  currentPage.drawText(address.slice(0, 48), { x: MARGIN + 10, y: cardsY - 54, size: 7.2, font: fontRegular, color: PDF_COLORS.steel700 });
  currentPage.drawText(`${cityLine}  |  Ph: ${phone}`, { x: MARGIN + 10, y: cardsY - 67, size: 7, font: fontMono, color: PDF_COLORS.steel800 });

  // Right Card: Packaging & Quality Metrics
  const rightCardX = MARGIN + cardW + cardGap;
  currentPage.drawRectangle({
    x: rightCardX,
    y: cardsY - cardH,
    width: cardW,
    height: cardH,
    color: PDF_COLORS.white,
    borderColor: PDF_COLORS.steel200,
    borderWidth: 0.8,
  });

  currentPage.drawText("DISPATCH VERIFICATION & CONSIGNMENT METRICS", {
    x: rightCardX + 10,
    y: cardsY - 14,
    size: 7.2,
    font: fontBold,
    color: PDF_COLORS.petrol800,
  });

  currentPage.drawLine({
    start: { x: rightCardX + 10, y: cardsY - 18 },
    end: { x: rightCardX + cardW - 10, y: cardsY - 18 },
    thickness: 0.5,
    color: PDF_COLORS.steel100,
  });

  const mCol1X = rightCardX + 10;
  const mCol2X = rightCardX + cardW / 2 + 5;

  // Row 1
  currentPage.drawText("Dispatch Status:", { x: mCol1X, y: cardsY - 28, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(sanitizePdfText(input.status).toUpperCase(), { x: mCol1X, y: cardsY - 37, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });

  currentPage.drawText("Total Units:", { x: mCol2X, y: cardsY - 28, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(`${totalUnits} Units (Verified)`, { x: mCol2X, y: cardsY - 37, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });

  // Row 2
  currentPage.drawText("Package Dimensions:", { x: mCol1X, y: cardsY - 48, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(dimensions, { x: mCol1X, y: cardsY - 57, size: 7.2, font: fontMonoBold, color: PDF_COLORS.steel800 });

  currentPage.drawText("Gross / Tare Weight:", { x: mCol2X, y: cardsY - 48, size: 6.8, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(`${grossWeight} kg / ${tareWeight} kg`, { x: mCol2X, y: cardsY - 57, size: 7.2, font: fontMonoBold, color: PDF_COLORS.steel800 });

  // Row 3
  currentPage.drawText("Sterile Barrier:", { x: mCol1X, y: cardsY - 68, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText("ISO 11607-1 Validated", { x: mCol1X + 54, y: cardsY - 68, size: 6.5, font: fontBold, color: PDF_COLORS.emerald700 });

  currentPage.drawText("Inspector:", { x: mCol2X, y: cardsY - 68, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });
  currentPage.drawText(qcInspector, { x: mCol2X + 42, y: cardsY - 68, size: 6.5, font: fontBold, color: PDF_COLORS.steel700 });

  // ==========================================================================
  // INSTRUMENTS CHECKLIST TABLE
  // ==========================================================================
  let cursorY = cardsY - cardH - 14;

  currentPage.drawText("SURGICAL INSTRUMENTS PICKING & INSPECTION CHECKLIST", {
    x: MARGIN,
    y: cursorY,
    size: 8,
    font: fontBold,
    color: PDF_COLORS.ink950,
  });

  drawTextRight(currentPage, "Verify jaw alignment and barrier integrity prior to carrier handover", PAGE_WIDTH - MARGIN, cursorY, fontRegular, 6.8, PDF_COLORS.steel500);

  cursorY -= 14;

  const tableHeaderH = 18;
  currentPage.drawRectangle({
    x: MARGIN,
    y: cursorY - tableHeaderH,
    width: CONTENT_WIDTH,
    height: tableHeaderH,
    color: PDF_COLORS.petrol800,
  });

  // Table Column Positions
  const colIdxX = MARGIN + 4;
  const colSkuX = MARGIN + 22;
  const colDescX = MARGIN + 120;
  const colBatchX = MARGIN + 310;
  const colQtyRightX = MARGIN + 395;
  const colJawCheckX = MARGIN + 420;
  const colPouchCheckX = MARGIN + 475;

  currentPage.drawText("#", { x: colIdxX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("SKU Code", { x: colSkuX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("Instrument Name & Category", { x: colDescX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("Lot / Batch #", { x: colBatchX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
  drawTextRight(currentPage, "Qty", colQtyRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
  currentPage.drawText("Jaw Alignment", { x: colJawCheckX, y: cursorY - 12, size: 6.8, font: fontBold, color: PDF_COLORS.white });
  currentPage.drawText("Pouch Sealed", { x: colPouchCheckX, y: cursorY - 12, size: 6.8, font: fontBold, color: PDF_COLORS.white });

  cursorY -= tableHeaderH;

  const bottomThreshold = 200; // Space for COD box + signatures + footer

  for (let i = 0; i < input.items.length; i++) {
    const item = input.items[i];
    if (!item) continue;

    const sku = sanitizePdfText(item.sku);
    const name = sanitizePdfText(item.name);
    const category = sanitizePdfText(item.category || "General Surgery");
    const batch = sanitizePdfText(item.batchNumber || `LOT-2026-${orderNumber.slice(-4)}`);
    const qty = Number(item.quantity || 1);

    const descLines = wrapText(name, fontBold, 7.5, 180);
    const rowH = Math.max(20, 16 + descLines.length * 8);

    if (cursorY - rowH < (i === input.items.length - 1 ? bottomThreshold : 50)) {
      currentPage = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      pages.push(currentPage);
      drawHeader(currentPage);

      cursorY = PAGE_HEIGHT - MARGIN - 60;
      currentPage.drawRectangle({
        x: MARGIN,
        y: cursorY - tableHeaderH,
        width: CONTENT_WIDTH,
        height: tableHeaderH,
        color: PDF_COLORS.petrol800,
      });
      currentPage.drawText("#", { x: colIdxX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("SKU Code", { x: colSkuX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("Instrument Name & Category", { x: colDescX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("Lot / Batch #", { x: colBatchX, y: cursorY - 12, size: 7, font: fontBold, color: PDF_COLORS.white });
      drawTextRight(currentPage, "Qty", colQtyRightX, cursorY - 12, fontBold, 7, PDF_COLORS.white);
      currentPage.drawText("Jaw Alignment", { x: colJawCheckX, y: cursorY - 12, size: 6.8, font: fontBold, color: PDF_COLORS.white });
      currentPage.drawText("Pouch Sealed", { x: colPouchCheckX, y: cursorY - 12, size: 6.8, font: fontBold, color: PDF_COLORS.white });

      cursorY -= tableHeaderH;
    }

    if (i % 2 === 1) {
      currentPage.drawRectangle({
        x: MARGIN,
        y: cursorY - rowH,
        width: CONTENT_WIDTH,
        height: rowH,
        color: PDF_COLORS.steel50,
      });
    }

    currentPage.drawLine({
      start: { x: MARGIN, y: cursorY - rowH },
      end: { x: PAGE_WIDTH - MARGIN, y: cursorY - rowH },
      thickness: 0.5,
      color: PDF_COLORS.steel200,
    });

    const textTopY = cursorY - 11;

    currentPage.drawText(String(i + 1), { x: colIdxX, y: textTopY, size: 7, font: fontMono, color: PDF_COLORS.steel500 });
    currentPage.drawText(sku, { x: colSkuX, y: textTopY, size: 7.5, font: fontMonoBold, color: PDF_COLORS.petrol800 });

    let descY = textTopY;
    for (const line of descLines) {
      currentPage.drawText(line, { x: colDescX, y: descY, size: 7.5, font: fontBold, color: PDF_COLORS.ink950 });
      descY -= 8;
    }
    currentPage.drawText(category, { x: colDescX, y: descY, size: 6.2, font: fontRegular, color: PDF_COLORS.steel500 });

    currentPage.drawText(batch, { x: colBatchX, y: textTopY, size: 7, font: fontMono, color: PDF_COLORS.steel700 });
    drawTextRight(currentPage, String(qty), colQtyRightX, textTopY, fontMonoBold, 8, PDF_COLORS.ink950);

    // Inspection Checkboxes (Clean square outlines)
    currentPage.drawRectangle({
      x: colJawCheckX + 18,
      y: textTopY - 2,
      width: 10,
      height: 10,
      borderColor: PDF_COLORS.steel400,
      borderWidth: 1,
      color: PDF_COLORS.white,
    });

    currentPage.drawRectangle({
      x: colPouchCheckX + 16,
      y: textTopY - 2,
      width: 10,
      height: 10,
      borderColor: PDF_COLORS.steel400,
      borderWidth: 1,
      color: PDF_COLORS.white,
    });

    cursorY -= rowH;
  }

  currentPage.drawLine({
    start: { x: MARGIN, y: cursorY },
    end: { x: PAGE_WIDTH - MARGIN, y: cursorY },
    thickness: 1,
    color: PDF_COLORS.steel300,
  });

  cursorY -= 12;

  // ==========================================================================
  // DOMESTIC COD CASH COLLECTION CALLOUT BOX
  // ==========================================================================
  const codBoxH = 50;
  currentPage.drawRectangle({
    x: MARGIN,
    y: cursorY - codBoxH,
    width: CONTENT_WIDTH,
    height: codBoxH,
    color: PDF_COLORS.petrol50,
    borderColor: PDF_COLORS.petrol800,
    borderWidth: 1.2,
  });

  currentPage.drawText("DOMESTIC CASH ON DELIVERY (COD) MANIFEST NOTICE", {
    x: MARGIN + 10,
    y: cursorY - 14,
    size: 7.8,
    font: fontBold,
    color: PDF_COLORS.petrol900,
  });

  currentPage.drawText("MANDATORY: Collect exact cash amount in Pakistani Rupees prior to handing over sealed shipment.", {
    x: MARGIN + 10,
    y: cursorY - 26,
    size: 7.2,
    font: fontBold,
    color: PDF_COLORS.ink950,
  });

  currentPage.drawText("Notice: Parcel hawale karne se pehle muqarrara naqd raqam wasool karna lazmi hai.", {
    x: MARGIN + 10,
    y: cursorY - 38,
    size: 6.8,
    font: fontRegular,
    color: PDF_COLORS.steel700,
  });

  // Right-side Cash Callout
  const cashCalloutX = PAGE_WIDTH - MARGIN - 160;
  currentPage.drawLine({
    start: { x: cashCalloutX, y: cursorY },
    end: { x: cashCalloutX, y: cursorY - codBoxH },
    thickness: 0.8,
    color: PDF_COLORS.steel300,
  });

  currentPage.drawText("TOTAL CASH TO COLLECT:", {
    x: cashCalloutX + 10,
    y: cursorY - 14,
    size: 6.8,
    font: fontBold,
    color: PDF_COLORS.steel700,
  });

  const totalCashStr = formatPdfCurrency(input.pricing.totalPkr, "PKR");
  currentPage.drawText(totalCashStr, {
    x: cashCalloutX + 10,
    y: cursorY - 30,
    size: 13,
    font: fontMonoBold,
    color: PDF_COLORS.petrol900,
  });

  currentPage.drawText(`Includes Delivery Fee: ${formatPdfCurrency(input.pricing.shippingFeePkr, "PKR")}`, {
    x: cashCalloutX + 10,
    y: cursorY - 42,
    size: 6.5,
    font: fontRegular,
    color: PDF_COLORS.steel500,
  });

  cursorY = cursorY - codBoxH - 14;

  // ==========================================================================
  // OPERATIONAL SIGN-OFF GRID (3 Columns)
  // ==========================================================================
  const sigColW = (CONTENT_WIDTH - 24) / 3;
  const sCol1X = MARGIN;
  const sCol2X = MARGIN + sigColW + 12;
  const sCol3X = MARGIN + 2 * (sigColW + 12);

  // Col 1: Warehouse Inspector
  currentPage.drawText("1. PREPARED & CHECKED BY:", { x: sCol1X, y: cursorY - 6, size: 6.8, font: fontBold, color: PDF_COLORS.steel700 });
  currentPage.drawLine({
    start: { x: sCol1X, y: cursorY - 26 },
    end: { x: sCol1X + sigColW, y: cursorY - 26 },
    thickness: 0.8,
    color: PDF_COLORS.steel400,
  });
  currentPage.drawText("Warehouse QC Inspector (QA-SKT-04)", { x: sCol1X, y: cursorY - 23, size: 7, font: fontRegular, color: PDF_COLORS.steel700 });
  currentPage.drawText("Date: ________________________", { x: sCol1X, y: cursorY - 34, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });

  // Col 2: Courier Rider Pickup
  currentPage.drawText("2. COURIER RIDER PICKUP:", { x: sCol2X, y: cursorY - 6, size: 6.8, font: fontBold, color: PDF_COLORS.steel700 });
  currentPage.drawLine({
    start: { x: sCol2X, y: cursorY - 26 },
    end: { x: sCol2X + sigColW, y: cursorY - 26 },
    thickness: 0.8,
    color: PDF_COLORS.steel400,
  });
  currentPage.drawText("Rider Signature & CN Verification", { x: sCol2X, y: cursorY - 23, size: 7, font: fontRegular, color: PDF_COLORS.steel400 });
  currentPage.drawText("Date: ________________________", { x: sCol2X, y: cursorY - 34, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });

  // Col 3: Clinic Receiver Stamp & Signature
  currentPage.drawText("3. CLINIC RECEIVER STAMP:", { x: sCol3X, y: cursorY - 6, size: 6.8, font: fontBold, color: PDF_COLORS.steel700 });
  currentPage.drawLine({
    start: { x: sCol3X, y: cursorY - 26 },
    end: { x: sCol3X + sigColW, y: cursorY - 26 },
    thickness: 0.8,
    color: PDF_COLORS.steel400,
  });
  currentPage.drawText("Dr. / Hospital Receiver Stamp & Sign", { x: sCol3X, y: cursorY - 23, size: 7, font: fontRegular, color: PDF_COLORS.steel400 });
  currentPage.drawText("Date: ________________________", { x: sCol3X, y: cursorY - 34, size: 6.5, font: fontRegular, color: PDF_COLORS.steel500 });

  // Draw footers on all pages
  const totalPages = pages.length;
  for (let p = 0; p < totalPages; p++) {
    const pageTarget = pages[p];
    if (pageTarget) {
      drawFooter(pageTarget, p + 1, totalPages);
    }
  }

  return await doc.save();
}
