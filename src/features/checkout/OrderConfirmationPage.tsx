import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  MapPin,
  MessageSquare,
  Package,
  PhoneCall,
  RotateCcw,
  ShieldCheck,
  Truck,
} from "lucide-react";
import type { CodOrderResult, OrderDetailRecord } from "./types";
import { fetchOrderDetails } from "./checkout-client";

interface OrderConfirmationPageProps {
  orderResult?: CodOrderResult;
  orderNumber?: string;
}

export function OrderConfirmationPage({
  orderResult,
  orderNumber,
}: OrderConfirmationPageProps): React.JSX.Element {
  const [order, setOrder] = useState<OrderDetailRecord | null>(null);
  const [loading, setLoading] = useState(!orderResult);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (orderResult) {
      // Fetch fresh full record from local storage
      fetchOrderDetails(orderResult.orderNumber).then((data) => {
        if (data) setOrder(data);
        setLoading(false);
      });
    } else if (orderNumber) {
      setLoading(true);
      fetchOrderDetails(orderNumber)
        .then((data) => setOrder(data))
        .finally(() => setLoading(false));
    }
  }, [orderResult, orderNumber]);

  const activeOrderNumber = orderResult?.orderNumber || order?.order_number || orderNumber || "";
  const totalAmountPkr = orderResult?.totalAmount || order?.total_amount || 0;
  const subtotalPkr = orderResult?.subtotalAmount || order?.subtotal_amount || 0;
  const shippingFeePkr = orderResult?.shippingFeeAmount ?? (order?.shipping_fee_amount || 0);

  const copyOrderNumber = (): void => {
    if (!activeOrderNumber) return;
    navigator.clipboard.writeText(activeOrderNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lahoreDispatchWhatsapp = `https://wa.me/923001234567?text=${encodeURIComponent(
    `Hello Wrangler Surgical Lahore Dispatch Hub, I have placed Domestic COD Order ${activeOrderNumber} for PKR ${totalAmountPkr.toLocaleString()} (${order?.shipping_address.full_name || "Domestic Clinic"}). Please confirm verification and dispatch.`
  )}`;

  if (loading) {
    return (
      <div className="py-16 bg-[var(--canvas)]">
        <div className="container-page max-w-4xl space-y-6 animate-pulse">
          <div className="h-8 w-64 bg-[var(--color-steel-200)] rounded" />
          <div className="h-48 bg-[var(--color-steel-100)] rounded-sm" />
          <div className="h-64 bg-[var(--color-steel-100)] rounded-sm" />
        </div>
      </div>
    );
  }

  if (!order && !orderResult) {
    return (
      <div className="py-16 sm:py-24 bg-[var(--canvas)]">
        <div className="container-page max-w-xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-50 flex items-center justify-center text-rose-600">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-heading text-[var(--color-ink-950)]">
              Order Record Not Found
            </h1>
            <p className="text-sm text-[var(--color-steel-600)] leading-relaxed">
              We could not find an active domestic order matching identifier{" "}
              <code className="font-mono text-xs font-semibold px-2 py-0.5 bg-[var(--color-steel-100)] rounded">
                {orderNumber}
              </code>
              . If you just placed this order, please check your mobile SMS or contact our Lahore logistics center.
            </p>
          </div>
          <div className="pt-2 flex justify-center gap-4">
            <a
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
            >
              <span>Explore Master Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    );
  }

  const fulfillmentSteps = [
    {
      gate: "01",
      title: "Order Lodged",
      desc: "Stock allocated at Lahore Hub",
      done: true,
      icon: CheckCircle2,
    },
    {
      gate: "02",
      title: "Phone Verification",
      desc: "Call/WhatsApp from Lahore Desk",
      done: order?.status !== "pending_verification",
      active: order?.status === "pending_verification",
      icon: PhoneCall,
    },
    {
      gate: "03",
      title: "Courier Handover",
      desc: "TCS / Leopards Security Tape",
      done: order?.status === "dispatched" || order?.status === "delivered",
      active: order?.status === "processing",
      icon: Truck,
    },
    {
      gate: "04",
      title: "Inspection & Payment",
      desc: "PKR Cash settled at clinic door",
      done: order?.status === "delivered",
      active: order?.status === "out_for_delivery",
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="py-12 sm:py-16 bg-[var(--canvas)]">
      <div className="container-page max-w-4xl space-y-8">
        {/* Confirmation Header Hero Card */}
        <div className="bg-[var(--color-ink-950)] text-white p-8 sm:p-10 rounded-sm border border-[var(--color-ink-800)] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-[var(--color-petrol-600)]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-start gap-4">
            <div className="p-3 rounded-sm bg-[var(--color-petrol-900)] text-[var(--color-petrol-300)] border border-[var(--color-petrol-700)] shrink-0">
              <CheckCircle2 className="w-8 h-8 text-[var(--color-tungsten-400)]" />
            </div>
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-widest text-[var(--color-tungsten-400)]">
                DOMESTIC COD SHIPMENT REGISTERED
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-heading">
                Cash on Delivery Order Placed Successfully
              </h1>
              <p className="text-sm text-[var(--color-steel-300)] max-w-2xl leading-relaxed">
                Your surgical instrument order has been queued at our Lahore distribution center. Our domestic logistics desk will contact your mobile number via call or WhatsApp within 2–4 hours to verify dispatch details.
              </p>
            </div>
          </div>

          {/* Reference & Doorstep Amount Strip */}
          <div className="mt-8 pt-6 border-t border-[var(--color-ink-800)] grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[var(--color-ink-900)] p-5 rounded-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--color-steel-400)]">
                  OFFICIAL ORDER NUMBER
                </div>
                <div className="text-xl sm:text-2xl font-mono font-bold text-white tracking-wider">
                  {activeOrderNumber}
                </div>
              </div>
              <button
                type="button"
                onClick={copyOrderNumber}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[var(--color-ink-800)] hover:bg-[var(--color-ink-700)] text-xs font-mono text-[var(--color-steel-200)] transition-colors focus-visible"
              >
                <Copy className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>

            <div className="bg-[var(--color-petrol-950)] border border-[var(--color-petrol-800)] p-5 rounded-sm flex items-center justify-between">
              <div>
                <div className="text-[11px] font-mono uppercase text-[var(--color-petrol-300)]">
                  TOTAL PAYABLE ON DELIVERY
                </div>
                <div className="text-xl sm:text-2xl font-mono font-bold text-white">
                  PKR {totalAmountPkr.toLocaleString()}
                </div>
              </div>
              <span className="text-[10px] font-mono uppercase px-2 py-1 rounded bg-[var(--color-petrol-800)] text-[var(--color-petrol-200)]">
                Zero Upfront Paid
              </span>
            </div>
          </div>

          {/* Direct Actions Strip */}
          <div className="mt-6 flex flex-wrap gap-4">
            <a
              href={lahoreDispatchWhatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Connect with Lahore Dispatch on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] border border-[var(--color-ink-800)] text-white text-xs font-semibold uppercase tracking-wider transition-colors focus-visible"
            >
              <Download className="w-4 h-4 text-[var(--color-steel-400)]" />
              <span>Print Order Receipt</span>
            </button>

            <a
              href="/products"
              className="inline-flex items-center gap-2 px-4 py-3 rounded-sm text-xs font-mono uppercase text-[var(--color-steel-400)] hover:text-white transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </a>
          </div>
        </div>

        {/* 4-Step Fulfillment Lifecycle Tracker */}
        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-4">
          <div className="text-[11px] font-mono uppercase text-[var(--color-steel-500)]">
            DOMESTIC COURIER FULFILLMENT TIMELINE
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {fulfillmentSteps.map((st) => {
              const Icon = st.icon;
              return (
                <div
                  key={st.title}
                  className={`p-4 rounded-sm border transition-colors ${
                    st.active
                      ? "bg-[var(--color-petrol-50)] border-[var(--color-petrol-500)] text-[var(--color-ink-950)]"
                      : st.done
                      ? "bg-white border-[var(--color-steel-300)] text-[var(--color-ink-900)]"
                      : "bg-[var(--color-steel-50)]/50 border-[var(--color-steel-200)] text-[var(--color-steel-400)]"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono font-semibold uppercase">
                      Gate {st.gate}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${
                        st.active
                          ? "text-[var(--color-petrol-600)]"
                          : st.done
                          ? "text-[var(--color-tungsten-500)]"
                          : "text-[var(--color-steel-400)]"
                      }`}
                    />
                  </div>
                  <div className="text-xs font-bold font-heading mb-1">{st.title}</div>
                  <div className="text-[11px] text-[var(--color-steel-500)] leading-snug">
                    {st.desc}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Receipt Breakdown Card */}
        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--color-steel-200)] pb-4">
            <h2 className="text-base font-bold font-heading text-[var(--color-ink-950)] flex items-center gap-2">
              <Package className="w-4 h-4 text-[var(--color-petrol-600)]" />
              <span>Consignment Schedule</span>
            </h2>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              Courier Transit: {order?.estimated_delivery || "2–3 Business Days"}
            </span>
          </div>

          {/* Instruments list */}
          {order?.items && order.items.length > 0 && (
            <div className="divide-y divide-[var(--color-steel-200)] text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-bold text-[var(--color-ink-950)]">
                      {item.sku} — {item.name}
                    </div>
                    <div className="text-[11px] text-[var(--color-steel-500)]">
                      Grade: {item.clinical_grade.replace("_", " ")} · Length: {item.length_mm} mm
                    </div>
                  </div>
                  <div className="font-mono font-semibold text-[var(--color-petrol-800)] bg-[var(--color-steel-100)] px-3 py-1 rounded-xs w-fit">
                    {item.quantity} units @ PKR {(item.price_pkr || 0).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Address & Financials Summary Grid */}
          <div className="pt-4 border-t border-[var(--color-steel-200)] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
            <div className="space-y-2">
              <span className="text-[10px] text-[var(--color-steel-500)] uppercase block font-semibold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                <span>DELIVERY DESTINATION</span>
              </span>
              <div className="text-[var(--color-ink-900)] leading-relaxed">
                <div className="font-bold">{order?.shipping_address.full_name}</div>
                {order?.guest_info?.company_name && (
                  <div className="text-[var(--color-steel-600)]">{order.guest_info.company_name}</div>
                )}
                <div>{order?.shipping_address.street_address}</div>
                <div>
                  {order?.shipping_address.city}, {order?.shipping_address.province}
                </div>
                <div className="text-[var(--color-petrol-700)] font-semibold mt-1">
                  Mobile: {order?.shipping_address.phone}
                </div>
              </div>
            </div>

            <div className="space-y-2 bg-[var(--color-steel-50)] p-4 rounded-sm border border-[var(--color-steel-200)]">
              <div className="flex justify-between text-[var(--color-steel-600)]">
                <span>SUBTOTAL:</span>
                <span>PKR {subtotalPkr.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[var(--color-steel-600)]">
                <span>COURIER SHIPPING:</span>
                <span>{shippingFeePkr === 0 ? "FREE" : `PKR ${shippingFeePkr}`}</span>
              </div>
              <div className="pt-2 border-t border-[var(--color-steel-300)] flex justify-between font-bold text-sm text-[var(--color-ink-950)]">
                <span>TOTAL PAYABLE ON DELIVERY:</span>
                <span className="text-[var(--color-petrol-800)]">
                  PKR {totalAmountPkr.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
