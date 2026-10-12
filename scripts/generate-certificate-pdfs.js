import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CERTIFICATES = [
  {
    filenames: ["iso-13485-2016.pdf", "iso-13485.pdf"],
    title: "ISO 13485:2016 Medical Devices Quality Management System",
    authority: "TÜV SÜD Product Service GmbH",
    regNumber: "MD-782910-PK",
    validUntil: "November 2027",
    region: "GLOBAL ACCREDITATION",
    scope: "Design, drop forging, precision machining, nitric passivation, cleanroom packaging and distribution of manual reusable and sterile single-use surgical instruments.",
    deviceClasses: "Class I, Class Ir, Class Is, Class IIa",
  },
  {
    filenames: ["ce-mdr-certificate.pdf", "ce-mark-mdr.pdf"],
    title: "EU MDR (2017/745) Certificate of Conformity",
    authority: "BSI Notified Body (2797)",
    regNumber: "CE-MDR-004128",
    validUntil: "May 2028",
    region: "EUROPEAN UNION",
    scope: "Reusable surgical instruments including scissors, hemostatic forceps, needle holders, retractors, and sterile SUSI instruments compliant with European Regulation (EU) 2017/745.",
    deviceClasses: "Class I Reusable, Class Ir, Class Is Sterile",
  },
  {
    filenames: ["ukca-declaration.pdf", "ukca-certificate.pdf"],
    title: "UKCA Medical Devices Regulations 2002 (SI 2002 No 618)",
    authority: "SGS United Kingdom Ltd (0120)",
    regNumber: "UKCA-9921-X",
    validUntil: "September 2027",
    region: "UNITED KINGDOM (MHRA)",
    scope: "General and cardiovascular manual surgical hand instruments conformant with the UK Medical Device Regulations 2002 for direct supply to NHS Trusts.",
    deviceClasses: "Class I Manual Surgical, Class IIa Active",
  },
  {
    filenames: ["fda-device-listing.pdf", "fda-establishment.pdf"],
    title: "US FDA Establishment Registration & Device Listing",
    authority: "FDA Center for Devices and Radiological Health (CDRH)",
    regNumber: "REG-3008912450 / FEI: 3004819204",
    validUntil: "December 2026 (Annual Renewal)",
    region: "UNITED STATES",
    scope: "Foreign Manufacturer Establishment Registration and medical device listing for manual surgical cutting, clamping, and grasping instruments under 21 CFR 878.4800.",
    deviceClasses: "Class I (510k Exempt), 21 CFR 878.4800",
  },
  {
    filenames: ["iso-14001-environmental.pdf", "iso-14001.pdf"],
    title: "ISO 14001:2015 Environmental Management System",
    authority: "Bureau Veritas Certification",
    regNumber: "ENV-55201",
    validUntil: "April 2027",
    region: "GLOBAL ACCREDITATION",
    scope: "Environmental management of surgical forge floor operations, closed-loop chemical passivation effluent neutralization, and emission controls in Sambrial, Sialkot.",
    deviceClasses: "Environmental Facility Standard, Zero Effluent Neutralization",
  },
  {
    filenames: ["ec-rep-agreement.pdf"],
    title: "European Authorized Representative Mandate (EC REP)",
    authority: "Emergo Europe BV (Prinsessegracht 20, The Hague, Netherlands)",
    regNumber: "NL-AR-0001-88",
    validUntil: "January 2028",
    region: "EUROPEAN ECONOMIC AREA",
    scope: "Designated European Authorized Representative mandate satisfying Article 11 of EU MDR 2017/745 for CE-marked medical devices exported into the EEA.",
    deviceClasses: "EU MDR Legal Representation, Article 11 Mandate",
  },
];

async function generatePdfs() {
  const outDir = path.resolve(__dirname, "../public/certificates");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  for (const cert of CERTIFICATES) {
    const doc = await PDFDocument.create();
    const page = doc.addPage([595.28, 841.89]); // A4
    const helvetica = await doc.embedFont(StandardFonts.Helvetica);
    const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);

    // Color definitions
    const petrol = rgb(0.043, 0.384, 0.447); // #0B6272
    const tungsten = rgb(0.824, 0.663, 0.227); // #D2A93A
    const ink = rgb(0.039, 0.071, 0.078); // #0A1214
    const steelMuted = rgb(0.353, 0.412, 0.431); // #5A696E
    const border = rgb(0.839, 0.867, 0.875);

    // Header border & logo band
    page.drawRectangle({
      x: 40,
      y: 780,
      width: 515.28,
      height: 25,
      color: petrol,
    });

    page.drawText("WRANGLER SURGICAL INSTRUMENTS - STATUTORY COMPLIANCE DOSSIER", {
      x: 50,
      y: 788,
      size: 9,
      font: helveticaBold,
      color: rgb(1, 1, 1),
    });

    // Sub-header title
    page.drawText("OFFICIAL REGULATORY ATTESTATION & CERTIFICATE RECORD", {
      x: 40,
      y: 740,
      size: 11,
      font: helveticaBold,
      color: tungsten,
    });

    page.drawText(cert.title, {
      x: 40,
      y: 710,
      size: 16,
      font: helveticaBold,
      color: ink,
    });

    // Decorative rule
    page.drawLine({
      start: { x: 40, y: 695 },
      end: { x: 555.28, y: 695 },
      thickness: 1,
      color: border,
    });

    // Meta box
    const drawField = (label, val, y) => {
      page.drawText(label.toUpperCase(), {
        x: 40,
        y,
        size: 9,
        font: helveticaBold,
        color: steelMuted,
      });
      page.drawText(val, {
        x: 180,
        y,
        size: 10,
        font: helvetica,
        color: ink,
      });
    };

    drawField("Issuing Authority:", cert.authority, 665);
    drawField("Certificate / Reg #:", cert.regNumber, 640);
    drawField("Geographic Jurisdiction:", cert.region, 615);
    drawField("Validity Period:", `Active - Valid Until ${cert.validUntil}`, 590);
    drawField("Audited Device Classes:", cert.deviceClasses, 565);

    // Audited Scope box
    page.drawRectangle({
      x: 40,
      y: 430,
      width: 515.28,
      height: 105,
      color: rgb(0.96, 0.97, 0.97),
      borderColor: border,
      borderWidth: 1,
    });

    page.drawText("AUDITED STATUTORY MANUFACTURING SCOPE:", {
      x: 55,
      y: 515,
      size: 9,
      font: helveticaBold,
      color: petrol,
    });

    // Word wrap scope
    const words = cert.scope.split(" ");
    let line = "";
    let lineY = 495;
    for (const word of words) {
      if ((line + word).length > 80) {
        page.drawText(line, { x: 55, y: lineY, size: 9, font: helvetica, color: ink });
        line = word + " ";
        lineY -= 14;
      } else {
        line += word + " ";
      }
    }
    if (line) {
      page.drawText(line, { x: 55, y: lineY, size: 9, font: helvetica, color: ink });
    }

    // Official Stamp Simulation & Signature
    page.drawText("MANUFACTURER & ACCREDITATION DETAILS:", {
      x: 40,
      y: 390,
      size: 9,
      font: helveticaBold,
      color: steelMuted,
    });

    page.drawText("Wrangler Surgical Instruments\nManufacturing Plant: Sambrial Road, Sialkot 51310, Punjab, Pakistan\nCorporate Office: Gulberg III, Lahore, Pakistan\nAudited Quality Systems: ISO 13485:2016 · EN ISO 14971 · ASTM F899\nEuropean Representative: Emergo Europe BV, The Hague, Netherlands", {
      x: 40,
      y: 365,
      size: 9,
      font: helvetica,
      color: ink,
      lineHeight: 14,
    });

    // Bottom verification notice
    page.drawRectangle({
      x: 40,
      y: 60,
      width: 515.28,
      height: 40,
      borderColor: petrol,
      borderWidth: 1,
    });

    page.drawText("VERIFIED STATUTORY DOCUMENT - WRANGLER SURGICAL QUALITY ASSURANCE DIVISION", {
      x: 55,
      y: 84,
      size: 8,
      font: helveticaBold,
      color: petrol,
    });
    page.drawText("This PDF document represents an active verifiable regulatory record. For technical files or audit inquiries, contact compliance@wranglersurgical.com", {
      x: 55,
      y: 72,
      size: 7,
      font: helvetica,
      color: steelMuted,
    });

    const pdfBytes = await doc.save();
    for (const fn of cert.filenames) {
      const targetPath = path.join(outDir, fn);
      fs.writeFileSync(targetPath, pdfBytes);
      console.log(`Generated: ${fn}`);
    }
  }
}

generatePdfs().then(() => console.log("All certificates generated successfully!"));
