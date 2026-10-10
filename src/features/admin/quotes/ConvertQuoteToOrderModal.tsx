/**
 * Convert B2B Quote / Proforma to Official Order Modal
 * Wrangler Surgical Instruments · P6-17
 * Matches 01-PRD.md §11.3 & §12.2 and HIFI-ADMIN-SPEC.md §6 & §7
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import {
  X,
  Truck,
  Globe2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  AdminQuoteDossier,
  formatQuotePrice,
  useAdminQuotesStore,
} from "./admin-quotes-store";
import {
  useAdminOrdersStore,
  AdminOrder,
  CourierPartner,
  AdminOrderStatus,
} from "../orders/admin-orders-store";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";
import { useOptionalAdminAuth } from "../auth/admin-auth-store";

export interface ConvertQuoteToOrderModalProps {
  quote: AdminQuoteDossier | null;
  isOpen: boolean;
  onClose: () => void;
  onOrderCreated?: (order: AdminOrder) => void;
}

export function ConvertQuoteToOrderModal({
  quote,
  isOpen,
  onClose,
  onOrderCreated,
}: ConvertQuoteToOrderModalProps): React.JSX.Element | null {
  const toast = useOptionalAdminToast();
  const auth = useOptionalAdminAuth();
  const staffUser = auth?.staffUser;

  const { markQuoteConverted } = useAdminQuotesStore();
  const { convertQuoteToOrder } = useAdminOrdersStore();

  const [orderType, setOrderType] = useState<"domestic_cod" | "international_export">("domestic_cod");
  const [initialStatus, setInitialStatus] = useState<AdminOrderStatus>("confirmed");

  // Domestic COD details
  const [deliveryZoneCode, setDeliveryZoneCode] = useState<string>("ZONE-1");
  const [courierPartner, setCourierPartner] = useState<CourierPartner>("leopard");
  const [trackingNumber, setTrackingNumber] = useState<string>("");
  const [streetAddress, setStreetAddress] = useState<string>("");
  const [city, setCity] = useState<string>("Lahore");
  const [province, setProvince] = useState<string>("Punjab");
  const [clinicOrHospital, setClinicOrHospital] = useState<string>("");
  const [exchangeRate, setExchangeRate] = useState<number>(280);

  // International Export details
  const [internalNote, setInternalNote] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [createdOrder, setCreatedOrder] = useState<AdminOrder | null>(null);

  // Initialize defaults based on quote buyer profile
  useEffect(() => {
    if (quote) {
      const isPakistani =
        quote.buyer.countryCode === "PK" ||
        quote.buyer.country.toLowerCase().includes("pakistan") ||
        quote.commercialTerms.currency === "PKR";

      setOrderType(isPakistani ? "domestic_cod" : "international_export");
      setClinicOrHospital(quote.buyer.organizationName || "");
      setStreetAddress(quote.buyer.destinationPort || "Suite 4, Medical Complex");
      setCity(isPakistani ? "Lahore" : quote.buyer.country);
      setProvince(isPakistani ? "Punjab" : "Central");
      setExchangeRate(quote.commercialTerms.currency === "PKR" ? 1 : 280);
      setTrackingNumber(
        isPakistani
          ? `LEOP-${Math.floor(100000000 + Math.random() * 900000000)}PK`
          : "INTL-AIR-EXP"
      );
      setCreatedOrder(null);
    }
  }, [quote, isOpen]);

  // Keyboard shortcut (Escape to close)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, isSubmitting]);

  if (!isOpen || !quote) return null;

  const totalUnits = quote.items.reduce((acc, it) => acc + (it.quantity || 0), 0);

  const ZONE_CONFIG: Record<string, { label: string; fee: number }> = {
    "ZONE-1": { label: "Zone 1 (Lahore Express)", fee: 350 },
    "ZONE-2": { label: "Zone 2 (Punjab Major Hubs - Rawalpindi, Faisalabad, Multan)", fee: 450 },
    "ZONE-3": { label: "Zone 3 (Karachi & Islamabad Metropolis)", fee: 550 },
    "ZONE-4": { label: "Zone 4 (Regional KPK, Balochistan & Rural Suburbs)", fee: 750 },
  };

  const selectedZone = ZONE_CONFIG[deliveryZoneCode] || ZONE_CONFIG["ZONE-1"]!;
  const estimatedSubtotalPkr = Math.round(quote.totalQuotedValue * exchangeRate);
  const estimatedTotalPkr = estimatedSubtotalPkr + (orderType === "domestic_cod" ? selectedZone.fee : 0);

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const operator = staffUser?.fullName || "Hamza Farooq (Export Director)";

      const newOrder = convertQuoteToOrder({
        quote: {
          id: quote.id,
          quoteNumber: quote.quoteNumber,
          proformaInvoiceNumber: quote.proformaInvoiceNumber,
          buyer: quote.buyer,
          commercialTerms: quote.commercialTerms,
          items: quote.items,
          subtotalFob: quote.subtotalFob,
          freightAndInsurance: quote.freightAndInsurance,
          totalQuotedValue: quote.totalQuotedValue,
        },
        orderType,
        status: initialStatus,
        deliveryZone: orderType === "domestic_cod" ? selectedZone.label : "International Air Transit",
        deliveryZoneCode: orderType === "domestic_cod" ? deliveryZoneCode : "INTL-AIR",
        shippingFeePkr: orderType === "domestic_cod" ? selectedZone.fee : 0,
        courierPartner,
        trackingNumber: trackingNumber.trim(),
        exchangeRatePkrPerUnit: exchangeRate,
        shippingAddress: {
          streetAddress,
          city,
          province,
          clinicOrHospital,
        },
        operatorName: operator,
        internalNote: internalNote.trim()
          ? internalNote.trim()
          : `Converted from wholesale quote #${quote.quoteNumber}. Trade currency: ${quote.commercialTerms.currency}.`,
      });

      // Mark the quote as converted
      markQuoteConverted(quote.id, newOrder.id, newOrder.orderNumber, operator);

      setCreatedOrder(newOrder);
      toast?.showSuccessToast(
        `Quote ${quote.quoteNumber} successfully converted to Order #${newOrder.orderNumber}.`
      );

      if (onOrderCreated) {
        onOrderCreated(newOrder);
      }
    } catch (err) {
      console.error("Failed to convert quote to order:", err);
      toast?.showErrorToast("Failed to convert quote to order. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="convert-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-ink-950 text-white border-b border-steel-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-petrol-800 border border-gold-400/40 flex items-center justify-center text-gold-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 id="convert-modal-title" className="text-sm font-bold text-white uppercase tracking-wider">
                Convert Quote to Official Order
              </h2>
              <p className="text-[11px] text-steel-400 font-mono">
                Source RFQ: <span className="text-gold-300 font-bold">{quote.quoteNumber}</span>
                {quote.proformaInvoiceNumber && ` · Proforma: ${quote.proformaInvoiceNumber}`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-steel-400 hover:text-white rounded hover:bg-steel-800 transition-colors disabled:opacity-50"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Success State View */}
        {createdOrder ? (
          <div className="p-8 space-y-6 text-center">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-300">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-ink-950">
                Order Generated Successfully!
              </h3>
              <p className="text-xs text-steel-600">
                Official dispatch docket generated and quote stage transitioned to production.
              </p>
            </div>

            <div className="p-4 bg-steel-50 border border-steel-200 rounded-lg max-w-md mx-auto text-left space-y-2 text-xs">
              <div className="flex justify-between border-b border-steel-200 pb-2">
                <span className="text-steel-600">New Order Number:</span>
                <span className="font-mono font-bold text-petrol-900 text-sm">
                  {createdOrder.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-steel-600">Customer:</span>
                <span className="font-bold text-ink-950">
                  {createdOrder.customer.fullName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-steel-600">Total Value:</span>
                <span className="font-mono font-bold text-ink-950">
                  PKR {createdOrder.totalPkr.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-steel-600">Tracking Code:</span>
                <span className="font-mono text-petrol-800 font-bold">
                  {createdOrder.courier.trackingNumber}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-steel-200 hover:bg-steel-300 text-ink-950 font-semibold text-xs rounded transition-colors"
              >
                Close & Remain on Quote
              </button>
              <a
                href={`/admin/orders/${createdOrder.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-petrol-800 hover:bg-petrol-700 text-white font-semibold text-xs rounded transition-colors shadow-sm"
              >
                <span>Open Created Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        ) : (
          /* Conversion Form */
          <form onSubmit={handleConvert} className="p-6 space-y-5 text-xs text-ink-950">
            {/* Origin Quote Snapshot Box */}
            <div className="p-3.5 bg-steel-50 border border-steel-200 rounded-lg grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <span className="text-[10px] text-steel-500 uppercase font-semibold block">Buyer Institution</span>
                <strong className="text-xs text-ink-950 truncate block">
                  {quote.buyer.organizationName}
                </strong>
                <span className="text-[10px] text-steel-600">{quote.buyer.contactName}</span>
              </div>
              <div>
                <span className="text-[10px] text-steel-500 uppercase font-semibold block">Quoted Value</span>
                <strong className="font-mono text-sm text-petrol-900 block">
                  {formatQuotePrice(quote.totalQuotedValue, quote.commercialTerms.currency)}
                </strong>
                <span className="text-[10px] text-steel-600 font-mono">
                  {quote.commercialTerms.incoterm}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-steel-500 uppercase font-semibold block">Total Items</span>
                <strong className="font-mono text-xs text-ink-950 block">
                  {totalUnits.toLocaleString()} Units
                </strong>
                <span className="text-[10px] text-steel-600">{quote.items.length} Distinct SKUs</span>
              </div>
              <div>
                <span className="text-[10px] text-steel-500 uppercase font-semibold block">Lead Time</span>
                <strong className="text-xs text-ink-950 block">
                  {quote.commercialTerms.estimatedLeadTimeWeeks} Weeks
                </strong>
                <span className="text-[10px] text-emerald-700 font-bold">Price Locked</span>
              </div>
            </div>

            {/* Order Target Lane Selector (Domestic COD vs International Export) */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-steel-700 mb-2 block">
                Select Conversion Target Fulfillment Lane
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setOrderType("domestic_cod")}
                  className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                    orderType === "domestic_cod"
                      ? "border-petrol-800 bg-petrol-50/50 ring-1 ring-petrol-800"
                      : "border-steel-300 bg-white hover:bg-steel-50"
                  }`}
                >
                  <Truck
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      orderType === "domestic_cod" ? "text-petrol-800" : "text-steel-400"
                    }`}
                  />
                  <div>
                    <span className="font-bold text-ink-950 block">
                      Domestic Cash on Delivery (Pakistan)
                    </span>
                    <span className="text-[10px] text-steel-500">
                      Dispatched via Leopard/TCS courier with domestic cash collection manifest.
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setOrderType("international_export")}
                  className={`p-3 rounded-lg border text-left transition-all flex items-start gap-2.5 ${
                    orderType === "international_export"
                      ? "border-petrol-800 bg-petrol-50/50 ring-1 ring-petrol-800"
                      : "border-steel-300 bg-white hover:bg-steel-50"
                  }`}
                >
                  <Globe2
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      orderType === "international_export" ? "text-petrol-800" : "text-steel-400"
                    }`}
                  />
                  <div>
                    <span className="font-bold text-ink-950 block">
                      International Commercial Export
                    </span>
                    <span className="text-[10px] text-steel-500">
                      Retains Incoterms 2020 terms, foreign wire currency, and proforma credentials.
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Domestic COD Fields */}
            {orderType === "domestic_cod" ? (
              <div className="p-4 border border-steel-200 rounded-lg bg-steel-50/30 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                      Courier Logistics Partner
                    </label>
                    <select
                      value={courierPartner}
                      onChange={(e) => setCourierPartner(e.target.value as CourierPartner)}
                      className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 font-bold focus:ring-1 focus:ring-petrol-700"
                    >
                      <option value="leopard">Leopard Courier Express</option>
                      <option value="tcs">TCS Express</option>
                      <option value="trax">Trax Logistics</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                      Domestic Delivery Zone
                    </label>
                    <select
                      value={deliveryZoneCode}
                      onChange={(e) => setDeliveryZoneCode(e.target.value)}
                      className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 font-bold focus:ring-1 focus:ring-petrol-700"
                    >
                      {Object.entries(ZONE_CONFIG).map(([code, info]) => (
                        <option key={code} value={code}>
                          {info.label} (PKR {info.fee})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                      Tracking Consignment #
                    </label>
                    <input
                      type="text"
                      value={trackingNumber}
                      onChange={(e) => setTrackingNumber(e.target.value)}
                      placeholder="e.g. LEOP-849201948PK"
                      className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs font-mono text-ink-950 focus:ring-1 focus:ring-petrol-700"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                      Delivery City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Lahore, Karachi"
                      className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-1 focus:ring-petrol-700"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                      Province
                    </label>
                    <input
                      type="text"
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="e.g. Punjab, Sindh"
                      className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-1 focus:ring-petrol-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                    Street Address & Clinical Department
                  </label>
                  <input
                    type="text"
                    value={streetAddress}
                    onChange={(e) => setStreetAddress(e.target.value)}
                    placeholder="e.g. Suite 4, SurgiCenter Clinic, Jail Road"
                    className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-1 focus:ring-petrol-700"
                  />
                </div>

                {quote.commercialTerms.currency !== "PKR" && (
                  <div className="p-3 bg-petrol-50/50 border border-petrol-200 rounded flex items-center justify-between">
                    <div>
                      <span className="font-bold text-petrol-900 block text-[11px]">
                        Exchange Rate Conversion ({quote.commercialTerms.currency} → PKR)
                      </span>
                      <span className="text-[10px] text-steel-600">
                        Official State Bank of Pakistan wholesale spot rate calibration.
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-steel-600">Rate:</span>
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={exchangeRate}
                        onChange={(e) => setExchangeRate(Number(e.target.value) || 1)}
                        className="w-20 bg-white border border-steel-300 rounded px-2 py-1 text-xs font-mono font-bold text-right text-ink-950"
                      />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* International Export Fields */
              <div className="p-4 border border-steel-200 rounded-lg bg-steel-50/30 space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <span className="text-[10px] text-steel-500 uppercase font-semibold block">Incoterm</span>
                    <strong className="text-xs text-ink-950">{quote.commercialTerms.incoterm}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-steel-500 uppercase font-semibold block">Currency</span>
                    <strong className="text-xs font-mono text-ink-950">{quote.commercialTerms.currency}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-steel-500 uppercase font-semibold block">Destination Port</span>
                    <strong className="text-xs text-ink-950">{quote.buyer.destinationPort || "To Be Advised"}</strong>
                  </div>
                </div>
                <div className="text-[11px] text-steel-600">
                  Trade terms, line-item pricing in {quote.commercialTerms.currency}, and foreign wire instructions (Habib Metropolitan Bank) will be locked in the order ledger.
                </div>
              </div>
            )}

            {/* Financial Summary Preview */}
            <div className="p-3.5 bg-steel-100 rounded-lg flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] uppercase font-bold text-steel-600 block">
                  Total Order Value ({orderType === "domestic_cod" ? "PKR" : quote.commercialTerms.currency})
                </span>
                <span className="text-[11px] text-steel-500">
                  {orderType === "domestic_cod"
                    ? `Includes Zone Shipping Fee (PKR ${selectedZone.fee})`
                    : `Incoterms: ${quote.commercialTerms.incoterm}`}
                </span>
              </div>
              <div className="text-right">
                <span className="font-mono text-lg font-black text-petrol-900">
                  {orderType === "domestic_cod"
                    ? `PKR ${estimatedTotalPkr.toLocaleString()}`
                    : formatQuotePrice(quote.totalQuotedValue, quote.commercialTerms.currency)}
                </span>
              </div>
            </div>

            {/* Initial Status & Operational Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                  Initial Order Status
                </label>
                <select
                  value={initialStatus}
                  onChange={(e) => setInitialStatus(e.target.value as AdminOrderStatus)}
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 font-bold focus:ring-1 focus:ring-petrol-700"
                >
                  <option value="confirmed">Confirmed (PO Approved - Recommended)</option>
                  <option value="processing">Processing (In Production / Picking)</option>
                  <option value="pending_verification">Pending Verification</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-steel-600 block mb-1">
                  Conversion Audit Note
                </label>
                <input
                  type="text"
                  value={internalNote}
                  onChange={(e) => setInternalNote(e.target.value)}
                  placeholder="e.g. Buyer purchase order signed, scheduling forge run."
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-1 focus:ring-petrol-700"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-steel-200">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 border border-steel-300 hover:bg-steel-100 text-steel-700 font-semibold text-xs rounded transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-petrol-800 hover:bg-petrol-700 text-white font-semibold text-xs rounded shadow-sm transition-colors focus:ring-2 focus:ring-gold-400 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                )}
                <span>{isSubmitting ? "Converting..." : "Confirm & Create Official Order"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
