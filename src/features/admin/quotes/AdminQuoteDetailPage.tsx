/**
 * Operational International Quote & RFQ Dossier Console (/admin/quotes/[id])
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Printer,
  Globe2,
  Building2,
  Phone,
  Mail,
  DollarSign,
  Send,
  MessageSquare,
  ShieldCheck,
  AlertCircle,
  FileSpreadsheet,
  UserCheck,
  Download,
  Loader2,
  ShoppingCart,
  CheckCircle2,
} from "lucide-react";
import {
  QuotePipelineStage,
  QuoteCurrency,
  AdminIncoterm,
  STAGE_CONFIG,
  formatQuotePrice,
  computeSlaRemaining,
  useAdminQuotesStore,
  AdminQuoteLineItem,
} from "./admin-quotes-store";
import { ProformaInvoiceModal } from "./ProformaInvoiceModal";
import { ConvertQuoteToOrderModal } from "./ConvertQuoteToOrderModal";
import { generateProformaPdf, downloadPdfBlob } from "../pdf";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";
import { useOptionalAdminAuth } from "../auth/admin-auth-store";

export interface AdminQuoteDetailPageProps {
  quoteId: string;
  onBack?: () => void;
}

export function AdminQuoteDetailPage({
  quoteId,
  onBack,
}: AdminQuoteDetailPageProps): React.JSX.Element {
  const {
    getQuoteById,
    transitionQuoteStage,
    updateQuotePricing,
    assignStaff,
    sendQuoteMessage,
    addInternalNote,
    generateProformaInvoice,
  } = useAdminQuotesStore();

  const toast = useOptionalAdminToast();
  const auth = useOptionalAdminAuth();
  const staffUser = auth?.staffUser;

  const quote = useMemo(() => getQuoteById(quoteId), [getQuoteById, quoteId]);

  // Modal state
  const [isProformaModalOpen, setIsProformaModalOpen] = useState(false);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [isDirectDownloading, setIsDirectDownloading] = useState(false);

  // Line item pricing local state
  const [itemsPricing, setItemsPricing] = useState<AdminQuoteLineItem[]>(
    quote?.items ?? []
  );
  const [freightAndInsurance, setFreightAndInsurance] = useState<number>(
    quote?.freightAndInsurance ?? 0
  );

  // Commercial terms local state
  const [currency, setCurrency] = useState<QuoteCurrency>(
    quote?.commercialTerms.currency ?? "USD"
  );
  const [incoterm, setIncoterm] = useState<AdminIncoterm>(
    quote?.commercialTerms.incoterm ?? "FOB Sialkot / Karachi Airport"
  );
  const [priceValidityDays, setPriceValidityDays] = useState<number>(
    quote?.commercialTerms.priceValidityDays ?? 30
  );
  const [estimatedLeadTimeWeeks, setEstimatedLeadTimeWeeks] = useState<number>(
    quote?.commercialTerms.estimatedLeadTimeWeeks ?? 4
  );
  const [paymentTerms, setPaymentTerms] = useState<string>(
    quote?.commercialTerms.paymentTerms ?? ""
  );

  // Message & note inputs
  const [replyMessage, setReplyMessage] = useState("");
  const [internalNoteText, setInternalNoteText] = useState("");

  // Sync state if quote changes
  React.useEffect(() => {
    if (quote) {
      setItemsPricing(quote.items);
      setFreightAndInsurance(quote.freightAndInsurance);
      setCurrency(quote.commercialTerms.currency);
      setIncoterm(quote.commercialTerms.incoterm);
      setPriceValidityDays(quote.commercialTerms.priceValidityDays);
      setEstimatedLeadTimeWeeks(quote.commercialTerms.estimatedLeadTimeWeeks);
      setPaymentTerms(quote.commercialTerms.paymentTerms);
    }
  }, [quote]);

  if (!quote) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <Link
            to="/admin/quotes"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-petrol-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Quotes Pipeline</span>
          </Link>
        </div>
        <div className="p-8 bg-white border border-steel-200 rounded-lg text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-ink-950">Quote Not Found</h2>
          <p className="text-xs text-steel-600">
            No international quotation dossier matching{" "}
            <span className="font-mono font-bold text-ink-950">{quoteId}</span>{" "}
            was located in active pipeline records.
          </p>
          <Link
            to="/admin/quotes"
            className="inline-block px-4 py-2 bg-petrol-700 hover:bg-petrol-600 text-white text-xs font-semibold rounded transition-colors"
          >
            Return to Quotes Pipeline
          </Link>
        </div>
      </div>
    );
  }

  const stageConfig = STAGE_CONFIG[quote.stage];
  const slaInfo = computeSlaRemaining(quote.submittedAt, quote.slaTargetHours);

  // Pricing calculations
  const calculatedSubtotalFob = itemsPricing.reduce(
    (acc, it) => acc + it.lineTotal,
    0
  );
  const calculatedTotalQuoted = calculatedSubtotalFob + freightAndInsurance;

  // Handlers
  const handleStageChange = (newStage: QuotePipelineStage) => {
    transitionQuoteStage(
      quote.id,
      newStage,
      `Stage transitioned by ${staffUser?.fullName || "Export Staff"}`,
      staffUser?.fullName || "Export Operations"
    );
    toast?.showSuccessToast(
      `RFQ stage updated to "${STAGE_CONFIG[newStage].label}"`
    );
  };

  const handleItemCostChange = (
    itemId: string,
    field: "baseProductionCost" | "laserEtchSurcharge" | "quotedUnitPrice" | "quantity",
    val: number
  ) => {
    setItemsPricing((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const updated = { ...it, [field]: val };
        // Recalculate line total based on quantity and quoted unit price
        updated.lineTotal = updated.quantity * updated.quotedUnitPrice;
        return updated;
      })
    );
  };

  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    updateQuotePricing(quote.id, {
      items: itemsPricing,
      freightAndInsurance,
      currency,
      incoterm,
      paymentTerms,
      priceValidityDays,
      estimatedLeadTimeWeeks,
    });
    toast?.showSuccessToast("Line-item pricing and commercial terms saved.");
  };

  const handleGenerateProforma = () => {
    const pNumber = generateProformaInvoice(quote.id);
    setIsProformaModalOpen(true);
    toast?.showSuccessToast(`Proforma Invoice ${pNumber} generated successfully.`);
  };

  const handleDirectDownloadPdf = async () => {
    if (!quote) return;
    try {
      setIsDirectDownloading(true);
      const pNumber = generateProformaInvoice(quote.id);
      const pdfBytes = await generateProformaPdf({
        proformaNumber: pNumber,
        issueDate: quote.proformaIssuedAt || new Date().toISOString(),
        quoteNumber: quote.quoteNumber,
        buyer: quote.buyer,
        commercialTerms: quote.commercialTerms,
        items: quote.items,
        subtotalFob: quote.subtotalFob,
        freightAndInsurance: quote.freightAndInsurance,
        totalQuotedValue: quote.totalQuotedValue,
      });
      downloadPdfBlob(pdfBytes, `${pNumber}.pdf`);
      toast?.showSuccessToast(`Downloaded Proforma Invoice ${pNumber}.pdf`);
    } catch (err) {
      console.error("Failed to generate proforma PDF:", err);
      toast?.showErrorToast("Failed to generate Proforma PDF.");
    } finally {
      setIsDirectDownloading(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim()) return;
    sendQuoteMessage(
      quote.id,
      replyMessage,
      staffUser?.fullName || "Hamza Farooq (Export Director)",
      "export_director"
    );
    setReplyMessage("");
    toast?.showSuccessToast("Message logged to buyer communications thread.");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!internalNoteText.trim()) return;
    addInternalNote(
      quote.id,
      internalNoteText,
      staffUser?.fullName || "Export Staff"
    );
    setInternalNoteText("");
    toast?.showSuccessToast("Internal engineering note posted.");
  };

  const cleanBuyerPhone = quote.buyer.phone.replace(/[^0-9]/g, "");
  const waUrl = `https://wa.me/${cleanBuyerPhone}?text=${encodeURIComponent(
    `Dear ${quote.buyer.contactName}, this is Wrangler Surgical Instruments (Export Directorate Sialkot) regarding your RFQ ${quote.quoteNumber}.`
  )}`;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Quick Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-700 hover:text-petrol-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quotes</span>
              </button>
            ) : (
              <Link
                to="/admin/quotes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-700 hover:text-petrol-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quotes</span>
              </Link>
            )}
            <span className="text-steel-400">/</span>
            <span className="font-mono text-xs font-bold text-ink-950">
              {quote.quoteNumber}
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${stageConfig.badgeClass}`}
            >
              {stageConfig.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl md:text-2xl font-black text-ink-950">
              {quote.quoteNumber}
            </h1>
            <span className="text-xs px-2.5 py-0.5 bg-steel-100 text-steel-700 rounded font-medium border border-steel-200 flex items-center gap-1">
              <Globe2 className="w-3 h-3 text-steel-500" />
              <span>
                {quote.buyer.country} ({quote.buyer.countryCode})
              </span>
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded font-mono font-bold border ${slaInfo.badgeClass}`}
            >
              {slaInfo.statusText}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Stage Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-steel-500 hidden sm:inline">
              Stage:
            </span>
            <select
              aria-label="Quote Stage"
              value={quote.stage}
              onChange={(e) =>
                handleStageChange(e.target.value as QuotePipelineStage)
              }
              className="text-xs font-bold bg-white border border-steel-300 rounded px-2.5 py-2 text-ink-950 focus:outline-none focus:ring-2 focus:ring-petrol-700 shadow-sm"
            >
              <option value="new_submission">1. New Submission</option>
              <option value="metallurgy_review">2. Metallurgy Review</option>
              <option value="proforma_issued">3. Proforma Issued</option>
              <option value="in_production">4. In Production</option>
              <option value="completed_exported">5. Completed & Exported</option>
              <option value="declined">Declined / Lapsed</option>
            </select>
          </div>

          {/* Download Proforma PDF */}
          <button
            type="button"
            onClick={handleDirectDownloadPdf}
            disabled={isDirectDownloading}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-petrol-800 hover:bg-petrol-700 disabled:opacity-50 text-white font-semibold text-xs rounded shadow-sm transition-colors border border-petrol-600"
          >
            {isDirectDownloading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-gold-400" />
            )}
            <span>{isDirectDownloading ? "Generating PDF..." : "Download Proforma PDF"}</span>
          </button>

          {/* Generate / View Proforma Modal */}
          <button
            type="button"
            onClick={handleGenerateProforma}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-ink-950 hover:bg-ink-900 text-gold-300 font-semibold text-xs rounded shadow-sm transition-colors border border-gold-400/30"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>
              {quote.proformaInvoiceNumber
                ? "View Proforma Invoice"
                : "Generate Proforma PDF"}
            </span>
          </button>

          {/* Convert to Order Action */}
          {quote.convertedToOrderId ? (
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded">
              <span className="inline-flex items-center gap-1.5 text-emerald-800 text-xs font-bold font-mono">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Order #{quote.convertedToOrderNumber || "CONVERTED"}</span>
              </span>
              <a
                href={`/admin/orders/${quote.convertedToOrderId}`}
                className="text-xs font-semibold text-petrol-800 hover:text-petrol-950 underline"
              >
                View Order ↗
              </a>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsConvertModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-semibold text-xs rounded shadow-sm transition-colors border border-emerald-600"
            >
              <ShoppingCart className="w-3.5 h-3.5 text-gold-300" />
              <span>Convert to Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 2-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Line-Item Pricing & Commercial Terms (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Interactive Line-Item Pricing Tool */}
          <form
            onSubmit={handleSavePricing}
            className="bg-white border border-steel-200 rounded-lg shadow-sm overflow-hidden"
          >
            <div className="p-4 border-b border-steel-200 flex items-center justify-between bg-steel-50/50">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Wholesale Line-Item Pricing Dossier
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-petrol-800 bg-petrol-50 px-2 py-0.5 rounded border border-petrol-200">
                {itemsPricing.reduce((sum, it) => sum + it.quantity, 0)} Units Total
              </span>
            </div>

            <div className="p-4 space-y-4">
              <div className="space-y-4">
                {itemsPricing.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 border border-steel-200 rounded-lg bg-steel-50/30 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-petrol-800">
                            {item.sku}
                          </span>
                          <span className="text-[10px] text-steel-500 uppercase px-1.5 py-0.2 rounded bg-steel-100">
                            {item.category}
                          </span>
                        </div>
                        <p className="font-semibold text-xs text-ink-950 mt-0.5">
                          {item.name}
                        </p>
                        {item.laserEtching && (
                          <p className="text-[10px] text-petrol-900 font-mono mt-0.5">
                            Laser: "{item.laserEtching}"
                          </p>
                        )}
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-steel-500 block">
                          Line Total ({currency})
                        </span>
                        <span className="font-mono text-sm font-bold text-ink-950">
                          {formatQuotePrice(item.lineTotal, currency)}
                        </span>
                      </div>
                    </div>

                    {/* Numeric Inputs Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-steel-200 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold uppercase text-steel-500 mb-1">
                          Quantity
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemCostChange(
                              item.id,
                              "quantity",
                              Math.max(1, parseInt(e.target.value) || 1)
                            )
                          }
                          className="w-full font-mono text-xs p-1.5 bg-white border border-steel-300 rounded focus:ring-1 focus:ring-petrol-700"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-steel-500 mb-1">
                          Base Cost ({currency})
                        </label>
                        <input
                          type="number"
                          step="0.05"
                          min={0}
                          value={item.baseProductionCost}
                          onChange={(e) =>
                            handleItemCostChange(
                              item.id,
                              "baseProductionCost",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full font-mono text-xs p-1.5 bg-white border border-steel-300 rounded focus:ring-1 focus:ring-petrol-700"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-steel-500 mb-1">
                          Etch Surch. ({currency})
                        </label>
                        <input
                          type="number"
                          step="0.05"
                          min={0}
                          value={item.laserEtchSurcharge}
                          onChange={(e) =>
                            handleItemCostChange(
                              item.id,
                              "laserEtchSurcharge",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full font-mono text-xs p-1.5 bg-white border border-steel-300 rounded focus:ring-1 focus:ring-petrol-700"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold uppercase text-petrol-800 mb-1">
                          Quoted Price ({currency})
                        </label>
                        <input
                          type="number"
                          step="0.05"
                          min={0}
                          value={item.quotedUnitPrice}
                          onChange={(e) =>
                            handleItemCostChange(
                              item.id,
                              "quotedUnitPrice",
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full font-mono font-bold text-xs p-1.5 bg-white border border-petrol-400 rounded focus:ring-1 focus:ring-petrol-700"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Freight & Pricing Summary */}
              <div className="pt-3 border-t border-steel-200 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-xs font-semibold text-steel-700">
                    Air Freight & Marine Cargo Insurance ({currency}):
                  </label>
                  <input
                    type="number"
                    step="10"
                    min={0}
                    value={freightAndInsurance}
                    onChange={(e) =>
                      setFreightAndInsurance(parseFloat(e.target.value) || 0)
                    }
                    className="w-32 font-mono text-right text-xs p-1.5 bg-white border border-steel-300 rounded focus:ring-1 focus:ring-petrol-700"
                  />
                </div>

                <div className="p-3 bg-steel-50 rounded border border-steel-200 space-y-1">
                  <div className="flex justify-between text-steel-600">
                    <span>Subtotal FOB Sialkot:</span>
                    <span className="font-mono">
                      {formatQuotePrice(calculatedSubtotalFob, currency)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-ink-950 font-bold pt-1 border-t border-steel-200">
                    <span className="uppercase text-xs tracking-wider">
                      Grand Total Quoted ({currency}):
                    </span>
                    <span className="font-mono text-base font-black text-petrol-900 bg-gold-100 px-2 py-0.5 rounded border border-gold-300">
                      {formatQuotePrice(calculatedTotalQuoted, currency)}
                    </span>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-petrol-700 hover:bg-petrol-600 text-white font-semibold rounded text-xs transition-colors shadow-sm"
                  >
                    Save Line-Item Pricing
                  </button>
                </div>
              </div>
            </div>
          </form>

          {/* Commercial Terms Configuration */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-steel-200 pb-3">
              <DollarSign className="w-4 h-4 text-petrol-700" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                Commercial Export Terms (Incoterms 2020)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Quoted Currency
                </label>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as QuoteCurrency)}
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
                >
                  <option value="USD">USD ($) — United States Dollar</option>
                  <option value="EUR">EUR (€) — Eurozone</option>
                  <option value="GBP">GBP (£) — British Pound Sterling</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Incoterm (Shipping Terms)
                </label>
                <select
                  value={incoterm}
                  onChange={(e) => setIncoterm(e.target.value as AdminIncoterm)}
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
                >
                  <option value="FOB Sialkot / Karachi Airport">
                    FOB Sialkot / Karachi Airport
                  </option>
                  <option value="CIF (Cost, Insurance & Freight)">
                    CIF (Cost, Insurance & Freight)
                  </option>
                  <option value="CFR (Cost and Freight)">
                    CFR (Cost and Freight)
                  </option>
                  <option value="EXW (Ex Works Sialkot Factory)">
                    EXW (Ex Works Sialkot Factory)
                  </option>
                  <option value="DDP (Delivered Duty Paid)">
                    DDP (Delivered Duty Paid)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Price Validity (Days)
                </label>
                <input
                  type="number"
                  min={7}
                  value={priceValidityDays}
                  onChange={(e) =>
                    setPriceValidityDays(parseInt(e.target.value) || 30)
                  }
                  className="w-full font-mono bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Estimated Lead Time (Weeks)
                </label>
                <input
                  type="number"
                  min={1}
                  value={estimatedLeadTimeWeeks}
                  onChange={(e) =>
                    setEstimatedLeadTimeWeeks(parseInt(e.target.value) || 4)
                  }
                  className="w-full font-mono bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Commercial Payment Terms
                </label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="e.g. 30% Advance Deposit, 70% against Airway Bill"
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
                />
              </div>
            </div>
          </div>

          {/* Buyer Institution Profile Card */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Buyer Institution & Procurement Profile
                </h2>
              </div>
              <span className="text-[11px] font-bold text-petrol-800 bg-petrol-50 px-2 py-0.5 rounded capitalize">
                {quote.buyer.procurementType.replace(/_/g, " ")}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase text-steel-500">
                  Institution Name
                </p>
                <p className="font-bold text-sm text-ink-950 mt-0.5">
                  {quote.buyer.organizationName}
                </p>
                <p className="text-steel-600 mt-0.5">
                  Contact: {quote.buyer.contactName}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase text-steel-500">
                  Destination Country & Port
                </p>
                <p className="text-ink-950 font-medium mt-0.5">
                  {quote.buyer.country} ({quote.buyer.countryCode})
                </p>
                <p className="text-steel-600 mt-0.5">
                  Port: {quote.buyer.destinationPort || "Not specified"}
                </p>
              </div>
            </div>

            {/* Direct Communication Channels */}
            <div className="pt-3 border-t border-steel-100 flex flex-wrap items-center gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Forward to WhatsApp</span>
              </a>

              <a
                href={`tel:${quote.buyer.phone}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-steel-100 hover:bg-steel-200 text-ink-950 transition-colors border border-steel-300"
              >
                <Phone className="w-3.5 h-3.5 text-steel-600" />
                <span className="font-mono">{quote.buyer.phone}</span>
              </a>

              <a
                href={`mailto:${quote.buyer.email}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded text-steel-700 hover:text-ink-950 hover:underline"
              >
                <Mail className="w-3.5 h-3.5 text-steel-500" />
                <span>{quote.buyer.email}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Communications Thread & Staff Notes (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Staff Assignment Card */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-steel-200 pb-2.5">
              <div className="flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Staff Assignment
                </h2>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                Assigned Export Specialist
              </label>
              <select
                value={quote.assignedStaffId || "unassigned"}
                onChange={(e) => {
                  const staffMap: Record<string, string> = {
                    "staff-1": "Hamza Farooq (Export Director)",
                    "staff-2": "Tariq Bashir (Metallurgical Lead)",
                    "staff-3": "Zubair Siddiqui (Production Manager)",
                  };
                  const sId = e.target.value;
                  assignStaff(quote.id, sId, staffMap[sId] || "Unassigned");
                  toast?.showSuccessToast("Assigned staff updated.");
                }}
                className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700"
              >
                <option value="staff-1">Hamza Farooq (Export Director)</option>
                <option value="staff-2">Tariq Bashir (Metallurgical Lead)</option>
                <option value="staff-3">Zubair Siddiqui (Production Manager)</option>
              </select>
            </div>
          </div>

          {/* Export Communications Bridge */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Buyer Communications Thread
                </h2>
              </div>
              <span className="text-[11px] text-steel-500 font-mono">
                {quote.messages.length} Messages
              </span>
            </div>

            {/* Messages List */}
            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {quote.messages.length === 0 ? (
                <p className="text-xs text-steel-400 italic">
                  No direct buyer messages recorded.
                </p>
              ) : (
                quote.messages.map((msg) => {
                  const isBuyer = msg.sender === "buyer";
                  return (
                    <div
                      key={msg.id}
                      className={`p-3 rounded border text-xs space-y-1 ${
                        isBuyer
                          ? "bg-steel-50 border-steel-200 text-ink-950"
                          : "bg-petrol-50/60 border-petrol-200 text-petrol-950"
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="font-bold">
                          {msg.senderName}{" "}
                          {isBuyer ? "(Buyer)" : "(Wrangler Factory)"}
                        </span>
                        <span className="text-steel-400 font-mono">
                          {new Date(msg.createdAt).toLocaleTimeString("en-GB", {
                            hour: "2-digit",
                            minute: "2-digit",
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <p className="leading-relaxed">{msg.content}</p>

                      {/* Instant WhatsApp Action for Buyer Messages */}
                      {isBuyer && (
                        <div className="pt-1 flex justify-end">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>Reply via WhatsApp</span>
                          </a>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Post Reply Message Form */}
            <form onSubmit={handleSendMessage} className="space-y-2 pt-2 border-t border-steel-200">
              <textarea
                rows={2}
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                placeholder="Compose reply to buyer..."
                className="w-full bg-white border border-steel-300 rounded p-2 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!replyMessage.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink-950 hover:bg-ink-900 disabled:opacity-50 text-white font-semibold text-xs rounded transition-colors"
                >
                  <Send className="w-3 h-3 text-gold-400" />
                  <span>Send to Thread</span>
                </button>
              </div>
            </form>
          </div>

          {/* Internal Engineering & Audit Notes */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Internal Factory Audit Notes
                </h2>
              </div>
              <span className="text-[11px] text-steel-500 font-mono">
                {quote.internalNotes.length} Notes
              </span>
            </div>

            {/* Notes List */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {quote.internalNotes.length === 0 ? (
                <p className="text-xs text-steel-400 italic">
                  No internal engineering notes yet.
                </p>
              ) : (
                quote.internalNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-steel-50 rounded border border-steel-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-petrol-800">
                        {note.author}
                      </span>
                      <span className="text-steel-400 font-mono">
                        {new Date(note.createdAt).toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                    </div>
                    <p className="text-ink-900">{note.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Post Note Form */}
            <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-steel-200">
              <textarea
                rows={2}
                value={internalNoteText}
                onChange={(e) => setInternalNoteText(e.target.value)}
                placeholder="Add confidential factory tooling or metallurgy note..."
                className="w-full bg-white border border-steel-300 rounded p-2 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!internalNoteText.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink-950 hover:bg-ink-900 disabled:opacity-50 text-white font-semibold text-xs rounded transition-colors"
                >
                  <Send className="w-3 h-3 text-gold-400" />
                  <span>Post Factory Note</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Official Proforma Invoice Modal */}
      <ProformaInvoiceModal
        quote={quote}
        isOpen={isProformaModalOpen}
        onClose={() => setIsProformaModalOpen(false)}
      />

      {/* Quote to Order Conversion Modal */}
      <ConvertQuoteToOrderModal
        quote={quote}
        isOpen={isConvertModalOpen}
        onClose={() => setIsConvertModalOpen(false)}
      />
    </div>
  );
}
