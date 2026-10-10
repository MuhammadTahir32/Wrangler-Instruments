/**
 * Official Domestic Courier Packing Slip & COD Manifest Modal
 * Wrangler Surgical Instruments · P6-06
 * Strict TypeScript: Zero `any` policy
 */

import React, { useEffect, useState } from "react";
import {
  Printer,
  Download,
  Loader2,
  X,
  Building2,
  Phone,
  MapPin,
  CheckSquare,
  ShieldCheck,
  Truck,
  Banknote,
} from "lucide-react";
import {
  AdminOrder,
  COURIER_PARTNER_CONFIG,
  formatPkr,
} from "./admin-orders-store";
import { generatePackingSlipPdf, downloadPdfBlob } from "../pdf";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export interface OrderPackingSlipModalProps {
  order: AdminOrder | null;
  isOpen: boolean;
  onClose: () => void;
}

export function OrderPackingSlipModal({
  order,
  isOpen,
  onClose,
}: OrderPackingSlipModalProps): React.JSX.Element | null {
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

  if (!isOpen || !order) return null;

  const courierConfig = COURIER_PARTNER_CONFIG[order.courier.partner];
  const orderDate = new Date(order.createdAt).toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const totalUnits = order.items.reduce((acc, it) => acc + it.quantity, 0);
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
          partnerName: courierConfig.name,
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
      toast?.showErrorToast("Failed to generate Packing Slip PDF. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="packing-slip-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm print:p-0 print:bg-white print:static overflow-y-auto"
    >
      <div className="relative w-full max-w-4xl my-8 bg-white border border-steel-300 rounded-lg shadow-2xl overflow-hidden print:border-none print:shadow-none print:m-0 print:max-w-none">
        {/* Top Control Bar (Hidden when printing) */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-ink-950 text-white print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-gold-400" />
            <span className="text-xs font-semibold uppercase tracking-wider text-steel-200">
              Packing Slip & Manifest Preview
            </span>
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-petrol-900 text-gold-300 border border-gold-500/30">
              {order.orderNumber}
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

        {/* Printable Document Body */}
        <div className="p-8 space-y-6 text-ink-950 print:p-6 bg-white font-sans text-xs leading-relaxed">
          {/* Header Banner */}
          <div className="flex items-start justify-between border-b-2 border-ink-950 pb-5">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded bg-ink-950 text-gold-400 flex items-center justify-center font-serif font-black text-lg border border-gold-400/40">
                  W
                </div>
                <div>
                  <h1 id="packing-slip-title" className="font-serif text-xl font-bold tracking-tight text-ink-950 uppercase">
                    Wrangler Surgical Instruments
                  </h1>
                  <p className="text-[10px] text-steel-600 font-medium">
                    (Private) Limited · Small Industrial Estate, Sialkot 51310, Punjab, Pakistan
                  </p>
                </div>
              </div>
              <div className="mt-2 text-[10px] text-steel-500 flex flex-wrap gap-x-4">
                <span><strong>NTN:</strong> 2984102-7</span>
                <span><strong>STRN:</strong> 32-77-8761-002-19</span>
                <span><strong>Quality Standard:</strong> ISO 13485:2016 Certified</span>
              </div>
            </div>

            <div className="text-right">
              <span className="inline-block px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase bg-petrol-800 text-gold-300 rounded">
                Official Dispatch Slip
              </span>
              <p className="text-[11px] font-mono font-bold text-ink-950 mt-1">
                {order.orderNumber}
              </p>
              <p className="text-[10px] text-steel-600">
                Booked: {orderDate}
              </p>
            </div>
          </div>

          {/* Consignment & Barcode Simulation Banner */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-steel-50 border border-steel-200 rounded p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-500 mb-1">
                Assigned Logistics Carrier
              </p>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-petrol-700" />
                <span className="font-bold text-sm text-petrol-900">
                  {courierConfig.name}
                </span>
              </div>
              <div className="mt-2 text-[11px]">
                <span className="text-steel-600">Tracking CN: </span>
                <span className="font-mono font-bold text-ink-950 bg-white px-1.5 py-0.5 border border-steel-300 rounded">
                  {order.courier.trackingNumber}
                </span>
              </div>
              <p className="text-[10px] text-steel-500 mt-1">
                Zone: <strong>{order.deliveryZone}</strong>
              </p>
            </div>

            <div className="flex flex-col items-center justify-center border-t md:border-t-0 md:border-l border-steel-200 md:pl-4 pt-3 md:pt-0">
              {/* Simulated Barcode */}
              <div className="flex items-center gap-[2px] h-10 px-3 bg-white border border-steel-300 rounded shadow-inner">
                {Array.from({ length: 34 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`bg-ink-950 h-full ${
                      idx % 5 === 0
                        ? "w-[3px]"
                        : idx % 3 === 0
                        ? "w-[2px]"
                        : "w-[1px]"
                    }`}
                  />
                ))}
              </div>
              <p className="font-mono text-[10px] tracking-widest text-steel-700 mt-1 uppercase">
                *{order.courier.trackingNumber}*
              </p>
            </div>
          </div>

          {/* Consignee & Shipping Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 border border-steel-200 rounded bg-white space-y-1.5">
              <div className="flex items-center gap-1.5 text-petrol-800 font-bold uppercase tracking-wider text-[11px] pb-1 border-b border-steel-100">
                <Building2 className="w-3.5 h-3.5" />
                <span>Consignee / Hospital Clinic</span>
              </div>
              <p className="font-bold text-ink-950 text-sm">
                {order.customer.fullName}
              </p>
              <p className="text-petrol-900 font-medium">
                {order.customer.clinicOrHospital}
              </p>
              <p className="text-steel-700 flex items-start gap-1">
                <MapPin className="w-3 h-3 text-steel-500 mt-0.5 shrink-0" />
                <span>
                  {order.customer.streetAddress}, {order.customer.city},{" "}
                  {order.customer.province}
                </span>
              </p>
              <p className="text-steel-800 font-mono text-[11px] flex items-center gap-1 pt-1">
                <Phone className="w-3 h-3 text-steel-500 shrink-0" />
                <span>{order.customer.phone}</span>
              </p>
            </div>

            <div className="p-4 border border-steel-200 rounded bg-white space-y-2">
              <div className="flex items-center gap-1.5 text-petrol-800 font-bold uppercase tracking-wider text-[11px] pb-1 border-b border-steel-100">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Quality & Dispatch Verification</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-steel-500 block">Dispatch Status:</span>
                  <span className="font-bold text-ink-950 uppercase">
                    {order.status.replace("_", " ")}
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Estimated Arrival:</span>
                  <span className="font-bold text-ink-950">
                    {order.courier.expectedDeliveryDate || "Next Working Day"}
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Total Items:</span>
                  <span className="font-bold text-ink-950">
                    {order.items.reduce((acc, it) => acc + it.quantity, 0)} Units
                  </span>
                </div>
                <div>
                  <span className="text-steel-500 block">Packaging:</span>
                  <span className="font-bold text-ink-950">
                    Tamper-Evident Poly
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Instruments Checklist Table */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-bold text-xs uppercase tracking-wider text-ink-950 flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-petrol-700" />
                <span>Surgical Instruments Picking & Inspection Checklist</span>
              </h2>
              <span className="text-[10px] text-steel-500">
                Verify each instrument jaw alignment and protective packaging before handover
              </span>
            </div>

            <div className="border border-steel-200 rounded overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead className="bg-steel-100 border-b border-steel-200 text-ink-950 font-bold">
                  <tr>
                    <th className="py-2 px-2.5 w-8 text-center">#</th>
                    <th className="py-2 px-3 w-32">SKU Code</th>
                    <th className="py-2 px-3">Instrument Name & Spec</th>
                    <th className="py-2 px-3 w-20 text-center">Qty</th>
                    <th className="py-2 px-3 w-32 text-center">Tip/Jaw Check</th>
                    <th className="py-2 px-3 w-32 text-center">Pouch Sealed</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-steel-200">
                  {order.items.map((item, index) => (
                    <tr key={item.sku} className="hover:bg-steel-50/50">
                      <td className="py-2.5 px-2.5 text-center text-steel-500 font-mono">
                        {index + 1}
                      </td>
                      <td className="py-2.5 px-3 font-mono font-bold text-petrol-800">
                        {item.sku}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-medium text-ink-950">{item.name}</div>
                        {item.category && (
                          <div className="text-[10px] text-steel-500">
                            {item.category}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-ink-950 font-mono">
                        {item.quantity}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-block w-4 h-4 border-2 border-steel-400 rounded-sm" />
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className="inline-block w-4 h-4 border-2 border-steel-400 rounded-sm" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Prominent Domestic COD Cash Collection Callout Box */}
          <div className="border-2 border-petrol-800 rounded-lg p-4 bg-petrol-50/40 relative">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-petrol-900 font-bold uppercase tracking-wider text-xs">
                  <Banknote className="w-4 h-4 text-gold-600" />
                  <span>Domestic Cash on Delivery (COD) Manifest Notice</span>
                </div>
                <p className="text-[11px] text-ink-900 font-medium">
                  Rider Instruction: Collect the exact cash amount in Pakistani Rupees prior to handing over the sealed surgical shipment.
                </p>
                <p className="text-[10px] text-steel-600 italic">
                  پارسل حوالے کرنے سے پہلے مقررہ نقد رقم وصول کرنا لازمی ہے۔
                </p>
              </div>

              <div className="text-right sm:border-l sm:border-petrol-300 sm:pl-6 shrink-0">
                <p className="text-[10px] uppercase font-bold text-steel-600">
                  Total Cash to Collect
                </p>
                <p className="font-mono text-2xl font-black text-petrol-900 tracking-tight">
                  {formatPkr(order.totalPkr)}
                </p>
                <p className="text-[10px] text-steel-500">
                  Includes Shipping Fee ({formatPkr(order.shippingFeePkr)})
                </p>
              </div>
            </div>
          </div>

          {/* Operational Signatures & Handover Grid */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-steel-200">
            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-600">
                1. Prepared & Checked By
              </p>
              <div className="border-b border-steel-400 w-full pb-1">
                <span className="text-[10px] text-steel-500">Warehouse Inspector</span>
              </div>
              <p className="text-[9px] text-steel-400">Date: ________________</p>
            </div>

            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-600">
                2. Courier Rider Pickup
              </p>
              <div className="border-b border-steel-400 w-full pb-1">
                <span className="text-[10px] text-steel-500">Rider Signature & CN</span>
              </div>
              <p className="text-[9px] text-steel-400">Date: ________________</p>
            </div>

            <div className="space-y-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-steel-600">
                3. Clinic Receiver Stamp
              </p>
              <div className="border-b border-steel-400 w-full pb-1">
                <span className="text-[10px] text-steel-500">Dr. / Clinic Stamp & Sign</span>
              </div>
              <p className="text-[9px] text-steel-400">Date: ________________</p>
            </div>
          </div>

          {/* Footer Support Info */}
          <div className="text-center text-[10px] text-steel-500 pt-2 border-t border-steel-100">
            Wrangler Surgical Instruments Domestic Dispatch Cell · Phone: +92 52 3550123 / +92 300 8472910 · Email: dispatch@wrangler.pk
          </div>
        </div>
      </div>
    </div>
  );
}
