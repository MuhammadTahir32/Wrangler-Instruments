/**
 * Official International Proforma Invoice PDF & Print Modal
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7.2
 * Strict TypeScript: Zero `any` policy
 */

import React, { useEffect, useState } from "react";
import {
  Printer,
  Download,
  Loader2,
  X,
  Building2,
  Globe2,
  CreditCard,
} from "lucide-react";
import {
  AdminQuoteDossier,
  formatQuotePrice,
  CURRENCY_SYMBOLS,
} from "./admin-quotes-store";
import { generateProformaPdf, downloadPdfBlob } from "../pdf";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface ProformaInvoiceModalProps {
  quote: AdminQuoteDossier | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ProformaInvoiceModal({
  quote,
  isOpen,
  onClose,
}: ProformaInvoiceModalProps): React.JSX.Element | null {
  const toast = useOptionalAdminToast();
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !quote) return null;

  const proformaNumber =
    quote.proformaInvoiceNumber ||
    `PI-${new Date().getFullYear()}-${quote.quoteNumber.replace(/[^0-9]/g, "")}`;

  const issueDate = new Date(
    quote.proformaIssuedAt || quote.updatedAt
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const currency = quote.commercialTerms.currency;
  const currencySymbol = CURRENCY_SYMBOLS[currency];

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const pdfBytes = await generateProformaPdf({
        proformaNumber,
        issueDate: quote.proformaIssuedAt || quote.updatedAt,
        quoteNumber: quote.quoteNumber,
        buyer: quote.buyer,
        commercialTerms: quote.commercialTerms,
        items: quote.items,
        subtotalFob: quote.subtotalFob,
        freightAndInsurance: quote.freightAndInsurance,
        totalQuotedValue: quote.totalQuotedValue,
      });
      downloadPdfBlob(pdfBytes, `${proformaNumber}.pdf`);
      toast?.showSuccessToast(`Downloaded Proforma Invoice ${proformaNumber}.pdf`);
    } catch (err) {
      console.error("Failed to generate proforma PDF:", err);
      toast?.showErrorToast("Failed to generate Proforma PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="proforma-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm print:p-0 print:bg-white print:static overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden print:border-none print:shadow-none print:m-0 print:max-w-none">
        {/* Top Control Bar (Hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-ink-950 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-gold-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-steel-200">
              Proforma Invoice & Export Dossier Preview
            </span>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-petrol-900 text-gold-300 border border-gold-500/30">
              {proformaNumber}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-petrol-700 hover:bg-petrol-600 disabled:opacity-50 text-white transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
            >
              {isDownloading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5 text-gold-400" />
              )}
              <span>{isDownloading ? "Generating..." : "Download PDF"}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-steel-800 hover:bg-steel-700 text-steel-200 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-gold-400"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-steel-400 hover:text-white rounded hover:bg-steel-800 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Proforma Document */}
        <div className="p-8 space-y-6 text-ink-950 print:p-6 bg-white font-sans text-xs leading-relaxed">
          {/* Header & Corporate Credentials */}
          <div className="flex items-start justify-between border-b-2 border-ink-950 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded bg-ink-950 text-gold-400 flex items-center justify-center font-serif font-black text-xl border border-gold-400/40">
                  W
                </div>
                <div>
                  <h1
                    id="proforma-title"
                    className="font-serif text-xl font-bold tracking-tight text-ink-950 uppercase"
                  >
                    Wrangler Surgical Instruments (Pvt) Ltd
                  </h1>
                  <p className="text-[10px] text-steel-600 font-medium">
                    Manufacturer & Exporter of Precision Drop-Forged Surgical Instrumentation
                  </p>
                </div>
              </div>
              <p className="mt-1 text-[10px] text-steel-500">
                Small Industrial Estate, Sialkot 51310, Punjab, Pakistan · Web: wrangler.pk · Tel: +92 52 3550123
              </p>
              <div className="mt-2 text-[10px] text-steel-500 flex flex-wrap gap-x-4">
                <span><strong>SCCI Reg:</strong> SCCI-M-110294</span>
                <span><strong>NTN:</strong> 2984102-7</span>
                <span><strong>STRN:</strong> 32-77-8761-002-19</span>
                <span><strong>ISO:</strong> 13485:2016 Certified</span>
                <span><strong>CE MDR:</strong> 2017/745 Class Ir</span>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 text-[11px] font-bold tracking-wider uppercase bg-petrol-800 text-gold-300 rounded">
                Official Proforma Invoice
              </span>
              <p className="text-sm font-mono font-black text-ink-950 mt-1.5">
                {proformaNumber}
              </p>
              <p className="text-[10px] text-steel-600">
                Date: <strong>{issueDate}</strong>
              </p>
              <p className="text-[10px] text-steel-600 font-mono">
                Ref: {quote.quoteNumber}
              </p>
            </div>
          </div>

          {/* Consignee & International Shipping Terms Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Buyer Consignee */}
            <div className="p-4 border border-steel-200 rounded bg-steel-50/40 space-y-1">
              <div className="flex items-center gap-1.5 text-petrol-800 font-bold uppercase tracking-wider text-[11px] pb-1 border-b border-steel-200">
                <Building2 className="w-3.5 h-3.5" />
                <span>Buyer / Consignee Institution</span>
              </div>
              <p className="font-bold text-sm text-ink-950">
                {quote.buyer.organizationName}
              </p>
              <p className="font-medium text-steel-800">
                Attn: {quote.buyer.contactName}
              </p>
              <p className="text-steel-600 flex items-center gap-1">
                <Globe2 className="w-3 h-3 text-steel-400" />
                <span>
                  {quote.buyer.country} ({quote.buyer.countryCode})
                </span>
              </p>
              <p className="text-steel-600 font-mono text-[11px]">
                Email: {quote.buyer.email} · Tel: {quote.buyer.phone}
              </p>
            </div>

            {/* Commercial Export Terms */}
            <div className="p-4 border border-steel-200 rounded bg-steel-50/40 space-y-1">
              <div className="flex items-center gap-1.5 text-petrol-800 font-bold uppercase tracking-wider text-[11px] pb-1 border-b border-steel-200">
                <Globe2 className="w-3.5 h-3.5" />
                <span>Commercial Terms & Incoterms 2020</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                <div>
                  <span className="text-steel-500 block">Trade Terms:</span>
                  <span className="font-bold text-ink-950">
                    {quote.commercialTerms.incoterm}
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Currency:</span>
                  <span className="font-bold text-ink-950 font-mono">
                    {currency} ({currencySymbol})
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Destination Port:</span>
                  <span className="font-bold text-ink-950">
                    {quote.buyer.destinationPort || "To Be Advised"}
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Price Validity:</span>
                  <span className="font-bold text-ink-950">
                    {quote.commercialTerms.priceValidityDays} Days (Firm Lock)
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Estimated Lead Time:</span>
                  <span className="font-bold text-ink-950">
                    {quote.commercialTerms.estimatedLeadTimeWeeks} Weeks Ex-Factory
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Payment Terms:</span>
                  <span className="font-bold text-ink-950 truncate block">
                    {quote.commercialTerms.paymentTerms}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Line-Item Pricing Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-xs uppercase tracking-wider text-ink-950">
                Itemized Wholesale Pricing Matrix
              </h2>
              <span className="text-[10px] text-steel-500">
                Harmonized System Code (HS Code): 9018.9000 (Surgical Instruments)
              </span>
            </div>

            <div className="border border-steel-200 rounded overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-steel-100 border-b border-steel-200 text-ink-950 font-bold">
                  <tr>
                    <th className="py-2.5 px-2.5 w-8 text-center">#</th>
                    <th className="py-2.5 px-3 w-28">SKU Code</th>
                    <th className="py-2.5 px-3">Description & Custom Marking</th>
                    <th className="py-2.5 px-2 text-center w-24">Finish</th>
                    <th className="py-2.5 px-2 text-center w-20">Qty</th>
                    <th className="py-2.5 px-3 text-right w-28">
                      Unit Price ({currency})
                    </th>
                    <th className="py-2.5 px-3 text-right w-32">
                      Total ({currency})
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-200">
                  {quote.items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-steel-50/50">
                      <td className="py-2.5 px-2.5 text-center text-steel-500 font-mono">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-petrol-800">
                        {item.sku}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-ink-950">
                          {item.name}
                        </div>
                        {item.laserEtching && (
                          <div className="text-[10px] text-petrol-900 font-mono mt-0.5">
                            Laser: "{item.laserEtching}"
                          </div>
                        )}
                        {item.specNotes && (
                          <div className="text-[9px] text-steel-500 italic mt-0.5">
                            Spec: {item.specNotes}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-center text-[10px] text-steel-700 capitalize">
                        {item.finish.replace(/_/g, " ")}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold font-mono text-ink-950">
                        {item.quantity.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-ink-950">
                        {formatQuotePrice(item.quotedUnitPrice, currency)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-ink-950">
                        {formatQuotePrice(item.lineTotal, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pricing Calculation Summary Callout */}
          <div className="flex justify-end">
            <div className="w-full sm:w-80 border border-steel-300 rounded-lg p-3.5 bg-steel-50/80 space-y-1.5 text-xs">
              <div className="flex justify-between text-steel-600">
                <span>Subtotal (FOB Sialkot):</span>
                <span className="font-mono">
                  {formatQuotePrice(quote.subtotalFob, currency)}
                </span>
              </div>
              <div className="flex justify-between text-steel-600">
                <span>Freight & Transit Insurance:</span>
                <span className="font-mono">
                  {formatQuotePrice(quote.freightAndInsurance, currency)}
                </span>
              </div>
              <div className="pt-2 border-t border-steel-300 flex justify-between items-center text-ink-950 font-bold">
                <span className="uppercase text-[11px] tracking-wider">
                  Total Quoted ({currency}):
                </span>
                <span className="font-mono text-lg font-black text-petrol-900 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                  {formatQuotePrice(quote.totalQuotedValue, currency)}
                </span>
              </div>
            </div>
          </div>

          {/* International Bank Remittance Wire Details */}
          <div className="border border-steel-300 rounded-lg p-4 bg-petrol-50/30">
            <div className="flex items-center gap-1.5 text-petrol-900 font-bold uppercase tracking-wider text-[11px] mb-2">
              <CreditCard className="w-3.5 h-3.5 text-petrol-700" />
              <span>International Bank Wire Transfer Instructions</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
              <div>
                <span className="text-steel-500 block">Beneficiary:</span>
                <strong className="text-ink-950">Wrangler Surgical (Pvt) Ltd</strong>
              </div>
              <div>
                <span className="text-steel-500 block">Bank Name:</span>
                <strong className="text-ink-950">Habib Metropolitan Bank Ltd</strong>
              </div>
              <div>
                <span className="text-steel-500 block">SWIFT / BIC Code:</span>
                <strong className="font-mono text-petrol-800">HMBKPKKA</strong>
              </div>
              <div>
                <span className="text-steel-500 block">IBAN ({currency} Account):</span>
                <strong className="font-mono text-petrol-900">
                  PK36HMBK0001249009180101
                </strong>
              </div>
            </div>
            <p className="text-[10px] text-steel-500 mt-2">
              * Please cite Proforma Invoice <strong>{proformaNumber}</strong> in the bank wire reference.
            </p>
          </div>

          {/* Signatures & Seal */}
          <div className="grid grid-cols-2 gap-8 pt-4 border-t border-steel-200">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-600 mb-6">
                Issued for Wrangler Surgical Instruments:
              </p>
              <div className="border-b border-steel-400 w-48 pb-1">
                <span className="text-[11px] font-serif italic text-ink-950">
                  Hamza Farooq
                </span>
              </div>
              <p className="text-[10px] text-steel-500 mt-1">
                Export Director · Factory Directorate Sialkot
              </p>
            </div>

            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-600 mb-6">
                Accepted by Authorized Buyer:
              </p>
              <div className="border-b border-steel-400 w-48 ml-auto pb-1">
                <span className="text-[10px] text-steel-400">Signature & Official Stamp</span>
              </div>
              <p className="text-[10px] text-steel-500 mt-1">
                Date: ________________________
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
