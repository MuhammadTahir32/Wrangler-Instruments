/**
 * Operational Domestic COD Order Command Console (/admin/orders/[id])
 * Wrangler Surgical Instruments · P6-06
 * Matches HIFI-ADMIN-SPEC.md §6
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Printer,
  CheckCircle2,
  Truck,
  Building2,
  MapPin,
  Phone,
  Mail,
  ExternalLink,
  MessageSquare,
  DollarSign,
  Send,
  AlertCircle,
  ShieldCheck,
  History,
  FileCheck,
  Download,
  Loader2,
} from "lucide-react";
import {
  AdminOrderStatus,
  CourierPartner,
  CodPaymentStatus,
  ORDER_STATUS_CONFIG,
  COURIER_PARTNER_CONFIG,
  COD_STATUS_CONFIG,
  formatPkr,
  useAdminOrdersStore,
} from "./admin-orders-store";
import { OrderPackingSlipModal } from "./OrderPackingSlipModal";
import { generatePackingSlipPdf, downloadPdfBlob } from "../pdf";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";
import { useOptionalAdminAuth } from "../auth/admin-auth-store";

export interface AdminOrderDetailPageProps {
  orderId: string;
  onBack?: () => void;
}

export function AdminOrderDetailPage({
  orderId,
  onBack,
}: AdminOrderDetailPageProps): React.JSX.Element {
  const {
    getOrderById,
    transitionOrderStatus,
    updateCourierDetails,
    reconcileCashPayment,
    addStaffNote,
  } = useAdminOrdersStore();

  const toast = useOptionalAdminToast();
  const auth = useOptionalAdminAuth();
  const staffUser = auth?.staffUser;

  const order = useMemo(() => getOrderById(orderId), [getOrderById, orderId]);

  // Modals & form state
  const [isSlipModalOpen, setIsSlipModalOpen] = useState(false);
  const [isDirectDownloadingSlip, setIsDirectDownloadingSlip] = useState(false);
  const [noteContent, setNoteContent] = useState("");

  // Courier edit state
  const [courierPartner, setCourierPartner] = useState<CourierPartner>(
    order?.courier.partner ?? "leopard"
  );
  const [trackingNumber, setTrackingNumber] = useState(
    order?.courier.trackingNumber ?? ""
  );
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    order?.courier.expectedDeliveryDate ?? ""
  );

  // Cash reconciliation edit state
  const [codStatus, setCodStatus] = useState<CodPaymentStatus>(
    order?.codReconciliation.status ?? "pending"
  );
  const [bankRemittanceRef, setBankRemittanceRef] = useState(
    order?.codReconciliation.bankRemittanceRef ?? ""
  );

  // Sync state if order changes
  React.useEffect(() => {
    if (order) {
      setCourierPartner(order.courier.partner);
      setTrackingNumber(order.courier.trackingNumber);
      setExpectedDeliveryDate(order.courier.expectedDeliveryDate ?? "");
      setCodStatus(order.codReconciliation.status);
      setBankRemittanceRef(order.codReconciliation.bankRemittanceRef ?? "");
    }
  }, [order]);

  if (!order) {
    return (
      <div className="p-8 max-w-4xl mx-auto space-y-4">
        <div className="flex items-center gap-3 text-steel-500 hover:text-steel-800">
          <Link
            to="/admin/orders"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-petrol-700 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Orders List</span>
          </Link>
        </div>
        <div className="p-8 bg-white border border-steel-200 rounded-lg text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <h2 className="text-lg font-bold text-ink-950">Order Not Found</h2>
          <p className="text-sm text-steel-600">
            No domestic surgical order matching{" "}
            <span className="font-mono font-bold text-ink-950">{orderId}</span>{" "}
            was located in active records.
          </p>
          <Link
            to="/admin/orders"
            className="inline-block px-4 py-2 bg-petrol-700 hover:bg-petrol-600 text-white text-xs font-semibold rounded transition-colors"
          >
            Return to Orders Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const statusConfig = ORDER_STATUS_CONFIG[order.status];
  const courierConfig = COURIER_PARTNER_CONFIG[order.courier.partner];
  const codConfig = COD_STATUS_CONFIG[order.codReconciliation.status];

  // Milestone Stepper status
  const milestoneSteps = [
    {
      key: "placed",
      label: "Order Placed",
      isComplete: true,
      time: new Date(order.createdAt).toLocaleTimeString("en-PK", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      date: new Date(order.createdAt).toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
      }),
    },
    {
      key: "confirmed",
      label: "Confirmed",
      isComplete: [
        "confirmed",
        "processing",
        "dispatched",
        "out_for_delivery",
        "delivered",
      ].includes(order.status),
      time: order.statusHistory.find((h) => h.status === "confirmed")
        ? new Date(
            order.statusHistory.find((h) => h.status === "confirmed")!.timestamp
          ).toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" })
        : undefined,
    },
    {
      key: "dispatched",
      label: "Dispatched",
      isComplete: [
        "dispatched",
        "out_for_delivery",
        "delivered",
      ].includes(order.status),
      time: order.courier.dispatchedAt
        ? new Date(order.courier.dispatchedAt).toLocaleTimeString("en-PK", {
            hour: "2-digit",
            minute: "2-digit",
          })
        : undefined,
    },
    {
      key: "delivered",
      label: "Delivered & COD Collected",
      isComplete:
        order.status === "delivered" ||
        order.codReconciliation.status === "collected" ||
        order.codReconciliation.status === "remitted",
      time: order.codReconciliation.collectedAt
        ? new Date(order.codReconciliation.collectedAt).toLocaleTimeString(
            "en-PK",
            { hour: "2-digit", minute: "2-digit" }
          )
        : undefined,
    },
    {
      key: "remitted",
      label: "Remitted to Habib Metro",
      isComplete: order.codReconciliation.status === "remitted",
      time: order.codReconciliation.remittedAt
        ? new Date(order.codReconciliation.remittedAt).toLocaleTimeString(
            "en-PK",
            { hour: "2-digit", minute: "2-digit" }
          )
        : undefined,
    },
  ];

  const handleStatusChange = (newStatus: AdminOrderStatus) => {
    transitionOrderStatus(
      order.id,
      newStatus,
      `Status changed by ${staffUser?.fullName || "Staff Member"}`,
      staffUser?.fullName || "Operations Staff"
    );
    toast?.showSuccessToast(
      `Order status updated to "${ORDER_STATUS_CONFIG[newStatus].label}"`
    );
  };

  const handleSaveCourier = (e: React.FormEvent) => {
    e.preventDefault();
    updateCourierDetails(order.id, {
      partner: courierPartner,
      trackingNumber,
      expectedDeliveryDate: expectedDeliveryDate || undefined,
    });
    toast?.showSuccessToast("Logistics courier details updated successfully.");
  };

  const handleSaveCashReconciliation = (e: React.FormEvent) => {
    e.preventDefault();
    reconcileCashPayment(order.id, {
      status: codStatus,
      bankRemittanceRef: bankRemittanceRef || undefined,
      settledBankName: "Habib Metropolitan Bank",
    });
    toast?.showSuccessToast("Cash reconciliation record saved.");
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    addStaffNote(
      order.id,
      noteContent,
      staffUser?.fullName || "Operations Staff"
    );
    setNoteContent("");
    toast?.showSuccessToast("Internal audit note added.");
  };

  const handleDirectDownloadSlip = async () => {
    if (!order) return;
    try {
      setIsDirectDownloadingSlip(true);
      const totalUnits = order.items.reduce((acc, it) => acc + it.quantity, 0);
      const courierPartner = COURIER_PARTNER_CONFIG[order.courier.partner];
      const pdfBytes = await generatePackingSlipPdf({
        orderNumber: order.orderNumber,
        orderDate: order.createdAt,
        deliveryZone: order.deliveryZone,
        status: order.status,
        customer: {
          fullName: order.customer.fullName,
          clinicOrHospital: order.customer.clinicOrHospital,
          streetAddress: order.customer.streetAddress,
          city: order.customer.city,
          province: order.customer.province,
          phone: order.customer.phone,
        },
        courier: {
          partner: order.courier.partner,
          partnerName: courierPartner?.name,
          trackingNumber: order.courier.trackingNumber,
          expectedDeliveryDate: order.courier.expectedDeliveryDate,
        },
        manifest: {
          dimensionsCm: "28 x 20 x 10 cm",
          tareWeightKg: 0.35,
          grossWeightKg: Number((0.35 + totalUnits * 0.12).toFixed(2)),
          totalUnits,
          packageType: "Tamper-Evident Medical Pouch / Rigid Shipper",
          qcInspector: "QA-SKT-04 (Passed)",
          sterileBarrier: true,
        },
        items: order.items.map((item) => ({
          sku: item.sku,
          name: item.name,
          quantity: item.quantity,
          category: item.category,
          batchNumber: `LOT-2026-${order.orderNumber.replace(/[^0-9]/g, "").slice(-4)}`,
          sterileBarrier: true,
        })),
        pricing: {
          subtotalPkr: order.subtotalPkr,
          shippingFeePkr: order.shippingFeePkr,
          totalPkr: order.totalPkr,
          isCod: true,
        },
      });
      downloadPdfBlob(pdfBytes, `Packing-Slip-${order.orderNumber}.pdf`);
      toast?.showSuccessToast(`Downloaded Packing Slip for ${order.orderNumber}`);
    } catch (err) {
      console.error("Failed to generate packing slip PDF:", err);
      toast?.showErrorToast("Failed to generate Packing Slip PDF.");
    } finally {
      setIsDirectDownloadingSlip(false);
    }
  };

  // WhatsApp link preparation
  const cleanPhone = order.customer.phone.replace(/[^0-9]/g, "");
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Assalam-o-Alaikum Dr. ${order.customer.fullName}, this is Wrangler Surgical Instruments regarding your domestic order #${order.orderNumber}.`
  )}`;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Breadcrumb & Action Bar */}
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
                <span>Orders</span>
              </button>
            ) : (
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-xs font-semibold text-petrol-700 hover:text-petrol-900"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Orders</span>
              </Link>
            )}
            <span className="text-steel-400">/</span>
            <span className="font-mono text-xs font-bold text-ink-950">
              {order.orderNumber}
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${statusConfig.badgeClass}`}
            >
              {statusConfig.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl md:text-2xl font-black text-ink-950">
              {order.orderNumber}
            </h1>
            <span className="text-xs px-2.5 py-0.5 bg-steel-100 text-steel-700 rounded font-medium border border-steel-200">
              {order.deliveryZone}
            </span>
            {order.sourceQuoteNumber && (
              <span className="text-xs px-2.5 py-0.5 bg-petrol-100 text-petrol-900 rounded font-mono font-bold border border-petrol-300 flex items-center gap-1">
                <FileCheck className="w-3 h-3 text-petrol-700" />
                <span>Origin Quote: {order.sourceQuoteNumber}</span>
              </span>
            )}
            <span className="text-xs text-steel-500">
              Booked on{" "}
              {new Date(order.createdAt).toLocaleDateString("en-PK", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          {/* Status Quick Changer Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-steel-500 hidden sm:inline">
              Status:
            </span>
            <select
              aria-label="Order Status"
              value={order.status}
              onChange={(e) =>
                handleStatusChange(e.target.value as AdminOrderStatus)
              }
              className="text-xs font-bold bg-white border border-steel-300 rounded px-2.5 py-2 text-ink-950 focus:outline-none focus:ring-2 focus:ring-petrol-700 shadow-sm"
            >
              <option value="pending_verification">Pending Verification</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="dispatched">Dispatched</option>
              <option value="out_for_delivery">Out for Delivery</option>
              <option value="delivered">Delivered</option>
              <option value="returned_rto">Returned / RTO</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {/* Download Packing Slip PDF */}
          <button
            type="button"
            onClick={handleDirectDownloadSlip}
            disabled={isDirectDownloadingSlip}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-petrol-800 hover:bg-petrol-700 disabled:opacity-50 text-white font-semibold text-xs rounded shadow-sm transition-colors border border-petrol-600"
          >
            {isDirectDownloadingSlip ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 text-gold-400" />
            )}
            <span>{isDirectDownloadingSlip ? "Generating..." : "Download Slip PDF"}</span>
          </button>

          {/* Print Packing Slip */}
          <button
            type="button"
            onClick={() => setIsSlipModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-ink-950 hover:bg-ink-900 text-gold-300 font-semibold text-xs rounded shadow-sm transition-colors border border-gold-400/30"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Packing Slip</span>
          </button>
        </div>
      </div>

      {/* Milestone Stepper (HIFI-ADMIN-SPEC.md §6 Timeline) */}
      <div className="p-4 bg-white border border-steel-200 rounded-lg shadow-sm">
        <p className="text-[11px] font-bold uppercase tracking-wider text-steel-500 mb-3">
          Order Logistics Milestone Pipeline
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 relative">
          {milestoneSteps.map((step, idx) => (
            <div key={step.key} className="flex flex-col relative">
              <div className="flex items-center gap-2 mb-1">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                    step.isComplete
                      ? "bg-petrol-700 text-white"
                      : "bg-steel-200 text-steel-600"
                  }`}
                >
                  {step.isComplete ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-gold-300" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={`text-xs font-bold ${
                    step.isComplete ? "text-ink-950" : "text-steel-500"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              <div className="pl-8 text-[11px] text-steel-500 font-mono">
                {step.time ? (
                  <span>
                    {step.time} {step.date ? `· ${step.date}` : ""}
                  </span>
                ) : (
                  <span className="text-steel-400 italic">Pending</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main 2-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Instruments & Recipient (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Ordered Instruments Table */}
          <div className="bg-white border border-steel-200 rounded-lg overflow-hidden shadow-sm">
            <div className="p-4 border-b border-steel-200 flex items-center justify-between bg-steel-50/50">
              <div className="flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Ordered Instruments ({order.items.length} Line Items)
                </h2>
              </div>
              <span className="text-xs font-mono font-bold text-petrol-800 bg-petrol-50 px-2 py-0.5 rounded border border-petrol-200">
                {order.items.reduce((acc, it) => acc + it.quantity, 0)} Units Total
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-steel-50 border-b border-steel-200 text-steel-700 font-bold uppercase text-[10px] tracking-wider">
                  <tr>
                    <th className="py-2.5 px-3">Item / SKU</th>
                    <th className="py-2.5 px-2 text-right">Unit Price</th>
                    <th className="py-2.5 px-2 text-center">Qty</th>
                    <th className="py-2.5 px-3 text-right">Line Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-100">
                  {order.items.map((item) => (
                    <tr key={item.sku} className="hover:bg-steel-50/40">
                      <td className="py-3 px-3">
                        <div className="font-mono text-xs font-bold text-petrol-800">
                          {item.sku}
                        </div>
                        <div className="font-semibold text-ink-950 text-xs">
                          {item.name}
                        </div>
                        {item.category && (
                          <div className="text-[10px] text-steel-500">
                            {item.category}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-2 text-right font-mono text-steel-700">
                        {formatPkr(item.unitPricePkr)}
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-bold text-ink-950">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-ink-950">
                        {formatPkr(item.lineTotalPkr)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Summary */}
            <div className="p-4 bg-steel-50/60 border-t border-steel-200 space-y-1.5 text-xs">
              <div className="flex justify-between text-steel-600">
                <span>Subtotal Instruments:</span>
                <span className="font-mono">{formatPkr(order.subtotalPkr)}</span>
              </div>
              <div className="flex justify-between text-steel-600">
                <span>{order.deliveryZone} Courier Delivery:</span>
                <span className="font-mono">{formatPkr(order.shippingFeePkr)}</span>
              </div>
              <div className="pt-2 border-t border-steel-200 flex justify-between items-center text-ink-950 font-bold">
                <span className="uppercase text-xs tracking-wider">
                  Total Cash To Collect (COD):
                </span>
                <span className="font-mono text-base font-black text-petrol-900 bg-gold-100/60 px-2 py-0.5 rounded border border-gold-300">
                  {formatPkr(order.totalPkr)}
                </span>
              </div>
            </div>

            {order.exportTerms && (
              <div className="p-4 bg-petrol-50/50 border-t border-petrol-200 text-xs space-y-1.5">
                <div className="font-bold text-petrol-900 uppercase tracking-wider text-[11px] flex items-center justify-between">
                  <span>International Commercial Export Terms</span>
                  <span className="font-mono text-petrol-800 font-black">
                    {order.exportTerms.currency} {order.exportTerms.totalForeignAmount?.toLocaleString()}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-steel-700 text-[11px] pt-1">
                  <div>Trade Terms: <strong className="text-ink-950 block">{order.exportTerms.incoterm}</strong></div>
                  <div>Trade Currency: <strong className="font-mono text-ink-950 block">{order.exportTerms.currency}</strong></div>
                  {order.exportTerms.proformaNumber && (
                    <div>Proforma Ref: <strong className="font-mono text-ink-950 block">{order.exportTerms.proformaNumber}</strong></div>
                  )}
                  {order.exportTerms.destinationPort && (
                    <div>Destination Port: <strong className="text-ink-950 block">{order.exportTerms.destinationPort}</strong></div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Recipient Clinic Information */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Recipient Clinic Information
                </h2>
              </div>
              <span className="text-[11px] font-bold text-petrol-800 bg-petrol-50 px-2 py-0.5 rounded">
                {order.customer.city}, {order.customer.province}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-[10px] font-bold uppercase text-steel-500">
                  Doctor / Lead Clinician
                </p>
                <p className="font-bold text-sm text-ink-950 mt-0.5">
                  {order.customer.fullName}
                </p>
                <p className="font-medium text-petrol-800 mt-0.5">
                  {order.customer.clinicOrHospital}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-bold uppercase text-steel-500">
                  Delivery Address
                </p>
                <p className="text-steel-800 mt-0.5 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-steel-500 mt-0.5 shrink-0" />
                  <span>
                    {order.customer.streetAddress}, {order.customer.city}
                  </span>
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
                <span>Contact via WhatsApp</span>
              </a>

              <a
                href={`tel:${order.customer.phone}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded bg-steel-100 hover:bg-steel-200 text-ink-950 transition-colors border border-steel-300"
              >
                <Phone className="w-3.5 h-3.5 text-steel-600" />
                <span className="font-mono">{order.customer.phone}</span>
              </a>

              {order.customer.email && (
                <a
                  href={`mailto:${order.customer.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded text-steel-700 hover:text-ink-950 hover:underline"
                >
                  <Mail className="w-3.5 h-3.5 text-steel-500" />
                  <span>{order.customer.email}</span>
                </a>
              )}
            </div>
          </div>

          {/* Status History Audit Trail */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-steel-200 pb-3">
              <History className="w-4 h-4 text-petrol-700" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                Status History Audit Trail
              </h2>
            </div>

            <div className="space-y-3">
              {order.statusHistory.map((item, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 text-xs border-l-2 border-petrol-700 pl-3 py-0.5"
                >
                  <div className="space-y-0.5 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-ink-950 uppercase text-[11px]">
                        {ORDER_STATUS_CONFIG[item.status]?.label || item.status}
                      </span>
                      <span className="text-[10px] text-steel-500 font-mono">
                        {new Date(item.timestamp).toLocaleString("en-PK", {
                          dateStyle: "short",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>
                    <p className="text-steel-600">{item.comment}</p>
                    <p className="text-[10px] text-steel-500">
                      Actor: <strong>{item.actor}</strong>
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Courier, COD Reconciliation & Notes (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Courier Dispatch Card */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Domestic Courier Dispatch
                </h2>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded border ${courierConfig.badgeClass}`}
              >
                {courierConfig.shortName}
              </span>
            </div>

            <form onSubmit={handleSaveCourier} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Courier Partner
                </label>
                <select
                  value={courierPartner}
                  onChange={(e) =>
                    setCourierPartner(e.target.value as CourierPartner)
                  }
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                >
                  <option value="leopard">Leopard Courier Express</option>
                  <option value="tcs">TCS Express</option>
                  <option value="trax">Trax Logistics</option>
                  <option value="mnp">M&P Logistics</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Consignment Tracking CN
                </label>
                <input
                  type="text"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. LEOP-849201948PK"
                  className="w-full font-mono font-bold bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Expected Delivery Date
                </label>
                <input
                  type="date"
                  value={expectedDeliveryDate}
                  onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                  className="w-full bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                />
              </div>

              {order.courier.trackingUrl && (
                <div className="pt-1">
                  <a
                    href={order.courier.trackingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-petrol-700 hover:text-petrol-900 hover:underline"
                  >
                    <span>
                      Track on {COURIER_PARTNER_CONFIG[courierPartner].shortName}{" "}
                      Online Portal
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2 bg-petrol-700 hover:bg-petrol-600 text-white font-semibold rounded text-xs transition-colors shadow-sm"
                >
                  Update Courier Consignment
                </button>
              </div>
            </form>
          </div>

          {/* Cash Reconciliation & Settlement Card */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Cash Reconciliation & Settlement
                </h2>
              </div>
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded border ${codConfig.badgeClass}`}
              >
                {codConfig.label}
              </span>
            </div>

            <form
              onSubmit={handleSaveCashReconciliation}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1.5">
                  COD Settlement Status
                </label>
                <div className="space-y-2">
                  <label className="flex items-start gap-2 p-2 rounded border border-steel-200 bg-steel-50/50 cursor-pointer hover:bg-steel-100/50">
                    <input
                      type="radio"
                      name="cod_status"
                      value="pending"
                      checked={codStatus === "pending"}
                      onChange={() => setCodStatus("pending")}
                      className="mt-0.5 text-petrol-700 focus:ring-petrol-700"
                    />
                    <div>
                      <div className="font-bold text-ink-950">
                        Pending Cash Collection
                      </div>
                      <div className="text-[10px] text-steel-500">
                        Rider must collect cash before handing over surgical parcel.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2 p-2 rounded border border-steel-200 bg-steel-50/50 cursor-pointer hover:bg-steel-100/50">
                    <input
                      type="radio"
                      name="cod_status"
                      value="collected"
                      checked={codStatus === "collected"}
                      onChange={() => setCodStatus("collected")}
                      className="mt-0.5 text-petrol-700 focus:ring-petrol-700"
                    />
                    <div>
                      <div className="font-bold text-ink-950">
                        Collected by Rider ({courierConfig.shortName})
                      </div>
                      <div className="text-[10px] text-steel-500">
                        Cash received by courier rider in field. Pending account remittance.
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-2 p-2 rounded border border-steel-200 bg-steel-50/50 cursor-pointer hover:bg-steel-100/50">
                    <input
                      type="radio"
                      name="cod_status"
                      value="remitted"
                      checked={codStatus === "remitted"}
                      onChange={() => setCodStatus("remitted")}
                      className="mt-0.5 text-petrol-700 focus:ring-petrol-700"
                    />
                    <div>
                      <div className="font-bold text-ink-950">
                        Remitted to Habib Metro Bank
                      </div>
                      <div className="text-[10px] text-steel-500">
                        Settled in Habib Metropolitan Bank commercial account.
                      </div>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-steel-600 mb-1">
                  Bank Remittance Reference #
                </label>
                <input
                  type="text"
                  value={bankRemittanceRef}
                  onChange={(e) => setBankRemittanceRef(e.target.value)}
                  placeholder="e.g. HMB-BATCH-772-PK"
                  className="w-full font-mono font-bold bg-white border border-steel-300 rounded px-2.5 py-1.5 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
                />
              </div>

              <div className="p-2.5 bg-steel-50 rounded border border-steel-200 text-[11px] text-steel-600 space-y-1">
                <div className="flex justify-between">
                  <span>Settlement Bank:</span>
                  <span className="font-semibold text-ink-950">
                    {order.codReconciliation.settledBankName ||
                      "Habib Metropolitan Bank"}
                  </span>
                </div>
                {order.codReconciliation.collectedAt && (
                  <div className="flex justify-between">
                    <span>Collected At:</span>
                    <span className="font-mono text-ink-950">
                      {new Date(
                        order.codReconciliation.collectedAt
                      ).toLocaleDateString("en-PK")}
                    </span>
                  </div>
                )}
                {order.codReconciliation.remittedAt && (
                  <div className="flex justify-between">
                    <span>Remitted At:</span>
                    <span className="font-mono text-ink-950">
                      {new Date(
                        order.codReconciliation.remittedAt
                      ).toLocaleDateString("en-PK")}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-2 bg-petrol-700 hover:bg-petrol-600 text-white font-semibold rounded text-xs transition-colors shadow-sm"
                >
                  Save Cash Reconciliation
                </button>
              </div>
            </form>
          </div>

          {/* Internal Staff Audit Notes Card */}
          <div className="bg-white border border-steel-200 rounded-lg p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-steel-200 pb-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-petrol-700" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-ink-950">
                  Internal Staff Audit Notes
                </h2>
              </div>
              <span className="text-[11px] text-steel-500 font-mono">
                {order.staffNotes.length} Notes
              </span>
            </div>

            {/* Existing Notes */}
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {order.staffNotes.length === 0 ? (
                <p className="text-xs text-steel-400 italic">
                  No internal notes recorded yet.
                </p>
              ) : (
                order.staffNotes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 bg-steel-50 rounded border border-steel-200 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold text-petrol-800">
                        {note.author}
                      </span>
                      <span className="text-steel-400 font-mono">
                        {new Date(note.createdAt).toLocaleTimeString("en-PK", {
                          hour: "2-digit",
                          minute: "2-digit",
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="text-ink-900">{note.comment}</p>
                  </div>
                ))
              )}
            </div>

            {/* Add New Note */}
            <form onSubmit={handleAddNote} className="space-y-2 pt-2 border-t border-steel-200">
              <textarea
                rows={2}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Add confidential operational or verification note..."
                className="w-full bg-white border border-steel-300 rounded p-2 text-xs text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={!noteContent.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-ink-950 hover:bg-ink-900 disabled:opacity-50 text-white font-semibold text-xs rounded transition-colors"
                >
                  <Send className="w-3 h-3 text-gold-400" />
                  <span>Post Staff Note</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Official Packing Slip Modal */}
      <OrderPackingSlipModal
        order={order}
        isOpen={isSlipModalOpen}
        onClose={() => setIsSlipModalOpen(false)}
      />
    </div>
  );
}
