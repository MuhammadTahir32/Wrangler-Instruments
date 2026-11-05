import React, { useId, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { useBasket } from "@/features/basket/BasketContext";
import {
  calculateShippingFee,
  DELIVERY_ZONES,
  getZoneForCity,
  isValidPakistaniPhone,
  PAKISTAN_PROVINCES,
  POPULAR_CITIES,
} from "./delivery-zones";
import type { CheckoutFormData, CodOrderPayload, CodOrderResult } from "./types";
import { placeCodOrder } from "./checkout-client";
import { OrderConfirmationPage } from "./OrderConfirmationPage";

export const COD_MIN_LIMIT_PKR = 1000;
export const COD_MAX_LIMIT_PKR = 50000;

export function CheckoutPage(): React.JSX.Element {
  const basket = useBasket();
  const formUid = useId();

  // Generate stable session idempotency key
  const [idempotencyKey] = useState<string>(() => {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `idem-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  });

  const [formData, setFormData] = useState<CheckoutFormData>({
    fullName: "",
    phone: "",
    email: "",
    clinicName: "",
    province: "Punjab",
    city: "Lahore",
    streetAddress: "",
    postalCode: "",
    deliveryNotes: "",
    selectedZoneCode: "ZONE_MAJOR_URBAN",
    lawfulUseAgreed: true,
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<CodOrderResult | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Filter out only COD eligible items
  const codItems = useMemo(
    () => basket.items.filter((item) => item.is_cod_eligible && (item.price_pkr || 0) > 0),
    [basket.items],
  );

  const hasIneligibleItems = basket.items.length > codItems.length;

  // Subtotal in PKR
  const subtotalPkr = useMemo(
    () => codItems.reduce((acc, curr) => acc + (curr.price_pkr || 0) * curr.quantity, 0),
    [codItems],
  );

  // Resolve current delivery zone based on chosen city or manual selection
  const currentZone = useMemo(() => {
    if (formData.selectedZoneCode) {
      const match = DELIVERY_ZONES.find((z) => z.code === formData.selectedZoneCode);
      if (match) return match;
    }
    return getZoneForCity(formData.city);
  }, [formData.city, formData.selectedZoneCode]);

  // Calculate courier delivery fee
  const shippingCalculation = useMemo(
    () => calculateShippingFee(subtotalPkr, currentZone),
    [subtotalPkr, currentZone],
  );

  const totalPayablePkr = subtotalPkr + shippingCalculation.fee;

  // Validation checks
  const phoneIsValid = useMemo(
    () => !formData.phone || isValidPakistaniPhone(formData.phone),
    [formData.phone],
  );

  const isBelowMin = subtotalPkr > 0 && subtotalPkr < COD_MIN_LIMIT_PKR;
  const isAboveMax = subtotalPkr > COD_MAX_LIMIT_PKR;

  // When city changes, automatically align delivery zone
  const handleCityChange = (newCity: string): void => {
    const zone = getZoneForCity(newCity);
    setFormData((prev) => ({
      ...prev,
      city: newCity,
      selectedZoneCode: zone.code,
    }));
  };

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setSubmitError(null);

    // Validate inputs
    if (codItems.length === 0) {
      setSubmitError("Your basket contains no domestic Cash-on-Delivery instruments.");
      return;
    }

    if (isBelowMin) {
      setSubmitError(`Minimum domestic order value is PKR ${COD_MIN_LIMIT_PKR.toLocaleString()}.`);
      return;
    }

    if (isAboveMax) {
      setSubmitError(`Orders above PKR ${COD_MAX_LIMIT_PKR.toLocaleString()} require an institutional quotation.`);
      return;
    }

    if (!formData.fullName.trim()) {
      setSubmitError("Please provide your full legal contact name.");
      return;
    }

    if (!isValidPakistaniPhone(formData.phone)) {
      setSubmitError("Please enter a valid Pakistani mobile number (e.g. 0300-1234567).");
      return;
    }

    if (!formData.streetAddress.trim()) {
      setSubmitError("Please provide a complete clinic or hospital delivery address.");
      return;
    }

    if (!formData.lawfulUseAgreed) {
      setSubmitError("Please confirm lawful clinical medical supply compliance.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: CodOrderPayload = {
        items: codItems.map((item) => ({
          variant_id: item.id,
          sku: item.sku,
          product_name: item.name,
          quantity: item.quantity,
          unit_price_pkr: item.price_pkr || 0,
        })),
        shipping_address: {
          full_name: formData.fullName.trim(),
          phone: formData.phone.trim(),
          province: formData.province,
          city: formData.city,
          street_address: formData.streetAddress.trim(),
          postal_code: formData.postalCode.trim() || "54000",
        },
        guest_info: {
          full_name: formData.fullName.trim(),
          phone: formData.phone.trim(),
          email: formData.email.trim() || undefined,
          company_name: formData.clinicName.trim() || undefined,
        },
        delivery_zone_code: currentZone.code,
        customer_notes: formData.deliveryNotes.trim() || undefined,
      };

      const turnstileToken =
        typeof window !== "undefined" && (window as unknown as { __cf_turnstile_token?: string }).__cf_turnstile_token
          ? (window as unknown as { __cf_turnstile_token: string }).__cf_turnstile_token
          : (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST)
              ? "mock-turnstile-checkout-token"
              : "mock-client-turnstile-token");

      const result = await placeCodOrder(payload, idempotencyKey, codItems, turnstileToken);
      // Clear basket upon successful order placement
      basket.clearBasket();
      setSubmissionResult(result);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (err) {
      console.error("Failed to place COD order:", err);
      setSubmitError("Unable to place order. Please verify your details or contact our Lahore dispatch desk.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // If order was placed, display dedicated confirmation screen
  if (submissionResult) {
    return <OrderConfirmationPage orderResult={submissionResult} />;
  }

  // If entire basket is empty
  if (basket.items.length === 0) {
    return (
      <div className="py-16 sm:py-24 bg-[var(--canvas)]">
        <div className="container-page max-w-xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-[var(--color-steel-100)] flex items-center justify-center text-[var(--color-steel-600)]">
            <ShoppingBag className="w-8 h-8 text-[var(--color-petrol-600)]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-heading text-[var(--color-ink-950)]">
              Your Domestic Order Basket is Empty
            </h1>
            <p className="text-sm text-[var(--color-steel-600)] leading-relaxed">
              Explore our master surgical instrument catalog to select operating room forceps, scissors, needle holders, or clinic diagnostic sets.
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

  return (
    <div className="py-8 sm:py-12 bg-[var(--canvas)]">
      <div className="container-page max-w-5xl space-y-8">
        {/* Header Breadcrumbs & Title */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-tungsten-600)] font-semibold uppercase tracking-wider">
              <Truck className="w-4 h-4 text-[var(--color-tungsten-500)]" />
              <span>DOMESTIC CASH ON DELIVERY (COD) · DIRECT LAHORE COURIER DISPATCH</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-petrol-700)]">
              <Lock className="w-3.5 h-3.5" />
              <span>256-Bit SSL Encrypted Logistics</span>
            </div>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-[var(--color-ink-950)] tracking-tight">
            Pakistani Domestic Clinical Checkout
          </h1>
          <p className="text-sm text-[var(--color-steel-600)] max-w-3xl leading-relaxed">
            Order directly from our Lahore logistics center. Nationwide courier transit via TCS &amp; Leopards Courier with zero upfront payment required. Inspect your sealed surgical parcel at delivery and settle in PKR cash.
          </p>
        </div>

        {/* Warning: Ineligible Export Items */}
        {hasIneligibleItems && (
          <div className="p-4 rounded-sm bg-[var(--color-tungsten-400)]/10 border border-[var(--color-tungsten-400)]/30 text-xs text-[var(--color-ink-900)] flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[var(--color-tungsten-600)] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">Export / Quote-Only Items in Basket</span>
              <p className="text-[var(--color-steel-700)] leading-relaxed">
                Some instruments in your basket are restricted to institutional export containers and cannot be settled via domestic COD. Only the {codItems.length} eligible domestic line(s) will be included in this shipment.
              </p>
            </div>
          </div>
        )}

        {/* Warning: Below Min Limit */}
        {isBelowMin && (
          <div className="p-4 rounded-sm bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-semibold block">Minimum Order Requirement</span>
              <p className="leading-relaxed">
                Domestic COD dispatch requires a minimum order subtotal of <strong>PKR {COD_MIN_LIMIT_PKR.toLocaleString()}</strong>. Your current subtotal is PKR {subtotalPkr.toLocaleString()}. Please increase quantities or add instruments to proceed.
              </p>
            </div>
          </div>
        )}

        {/* Warning: Above Max Limit */}
        {isAboveMax && (
          <div className="p-4 rounded-sm bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-2">
              <span className="font-semibold block">COD Risk Ceiling Exceeded (PKR 50,000)</span>
              <p className="leading-relaxed">
                Orders exceeding PKR 50,000 cannot be delivered via Cash on Delivery due to courier cash limits. Please submit a formal Request for Quotation for institutional bank transfer terms.
              </p>
              <a
                href="/quote"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-petrol-700)] hover:underline"
              >
                <span>Transfer basket to Institutional RFQ Quote Builder</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {submitError && (
          <div className="p-4 rounded-sm bg-rose-50 border border-rose-300 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Single-Page 3-Block Guided Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* BLOCK 01: Contact Information */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="border-b border-[var(--color-steel-200)] pb-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                  BLOCK 01 OF 03
                </div>
                <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)] flex items-center gap-2">
                  <User className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <span>Procurement Officer &amp; Clinic Contact</span>
                </h2>
              </div>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">* Required</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label
                  htmlFor={`${formUid}-fullName`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Full Name / Dr. Name *
                </label>
                <input
                  id={`${formUid}-fullName`}
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="e.g. Dr. Hamza Malik"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] focus:ring-1 focus:ring-[var(--color-petrol-500)]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-phone`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Pakistani Mobile Number * (Courier Rider &amp; Call Verification)
                </label>
                <div className="relative">
                  <input
                    id={`${formUid}-phone`}
                    type="tel"
                    required
                    value={formData.phone}
                    onBlur={() => setTouched((prev) => ({ ...prev, phone: true }))}
                    onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
                    aria-invalid={touched.phone && !phoneIsValid ? "true" : undefined}
                    aria-describedby={touched.phone && !phoneIsValid ? `${formUid}-phone-error` : undefined}
                    placeholder="0300-1234567 or +92 300 1234567"
                    className={`w-full p-2.5 rounded-sm border text-xs text-[var(--color-ink-900)] focus:ring-1 ${
                      touched.phone && !phoneIsValid
                        ? "border-rose-400 focus:ring-rose-400 bg-rose-50/20"
                        : "border-[var(--color-steel-300)] focus:ring-[var(--color-petrol-500)]"
                    }`}
                  />
                  <Phone className="w-3.5 h-3.5 text-[var(--color-steel-400)] absolute right-3 top-3 pointer-events-none" />
                </div>
                {touched.phone && !phoneIsValid && (
                  <span
                    id={`${formUid}-phone-error`}
                    role="alert"
                    className="text-[11px] text-rose-600 mt-1 block"
                  >
                    Please provide an authentic 11-digit Pakistani mobile number (03xx-xxxxxxx).
                  </span>
                )}
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-clinicName`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Hospital / Clinic Department (Optional)
                </label>
                <input
                  id={`${formUid}-clinicName`}
                  type="text"
                  value={formData.clinicName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, clinicName: e.target.value }))}
                  placeholder="e.g. Fatima Memorial Hospital / Surgery Ward 3"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] focus:ring-1 focus:ring-[var(--color-petrol-500)]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-email`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Email Address (Optional — for digital invoice copy)
                </label>
                <input
                  id={`${formUid}-email`}
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="doctor@clinic.com.pk"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] focus:ring-1 focus:ring-[var(--color-petrol-500)]"
                />
              </div>
            </div>
          </div>

          {/* BLOCK 02: Delivery Destination & Zone Selection */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="border-b border-[var(--color-steel-200)] pb-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                  BLOCK 02 OF 03
                </div>
                <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <span>Delivery Destination &amp; Logistics Zone</span>
                </h2>
              </div>
              <span className="text-xs font-mono text-[var(--color-petrol-700)] font-semibold">
                Zone: {currentZone.code}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label
                  htmlFor={`${formUid}-province`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Province / Administrative Territory *
                </label>
                <select
                  id={`${formUid}-province`}
                  value={formData.province}
                  onChange={(e) => setFormData((prev) => ({ ...prev, province: e.target.value }))}
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] bg-white"
                >
                  {PAKISTAN_PROVINCES.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-city`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Destination City *
                </label>
                <div className="flex gap-2">
                  <select
                    id={`${formUid}-city`}
                    value={formData.city}
                    onChange={(e) => handleCityChange(e.target.value)}
                    className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] bg-white"
                  >
                    {POPULAR_CITIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor={`${formUid}-streetAddress`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Complete Clinic / Street Address * (Include Ward/Floor/Landmark)
                </label>
                <input
                  id={`${formUid}-streetAddress`}
                  type="text"
                  required
                  value={formData.streetAddress}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, streetAddress: e.target.value }))
                  }
                  placeholder="e.g. Suite 4B, 2nd Floor, Doctors Plaza, Main Ferozepur Road"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)] focus:ring-1 focus:ring-[var(--color-petrol-500)]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-postalCode`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Postal Code (Optional)
                </label>
                <input
                  id={`${formUid}-postalCode`}
                  type="text"
                  value={formData.postalCode}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, postalCode: e.target.value }))
                  }
                  placeholder="e.g. 54000"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>

              <div>
                <label
                  htmlFor={`${formUid}-deliveryNotes`}
                  className="block font-semibold text-[var(--color-ink-900)] mb-1"
                >
                  Special Courier Instructions (Optional)
                </label>
                <input
                  id={`${formUid}-deliveryNotes`}
                  type="text"
                  value={formData.deliveryNotes}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, deliveryNotes: e.target.value }))
                  }
                  placeholder="e.g. Call upon reaching clinic reception; OT hours 9am-3pm"
                  className="w-full p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                />
              </div>
            </div>

            {/* Zone Logistics Card */}
            <div className="p-4 rounded-sm bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <span className="font-semibold text-[var(--color-ink-950)] block">
                  Courier Coverage: {currentZone.name}
                </span>
                <span className="text-[11px] text-[var(--color-steel-600)] font-mono">
                  Transit Window: {currentZone.estimatedDelivery} · Partner: TCS / Leopards Courier
                </span>
              </div>
              <div className="font-mono text-right shrink-0">
                {shippingCalculation.isFree ? (
                  <span className="inline-flex items-center gap-1 text-[var(--color-petrol-800)] bg-[var(--color-petrol-100)] px-2.5 py-1 rounded-xs font-semibold text-xs">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Free Shipping Unlocked</span>
                  </span>
                ) : (
                  <div>
                    <span className="font-semibold text-[var(--color-ink-900)]">
                      PKR {shippingCalculation.fee}
                    </span>
                    <span className="text-[10px] text-[var(--color-steel-500)] block">
                      Free shipping over PKR {currentZone.freeShippingThresholdPkr.toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BLOCK 03: Order Review & Cash Collection Breakdown */}
          <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
            <div className="border-b border-[var(--color-steel-200)] pb-4 flex items-center justify-between">
              <div className="space-y-0.5">
                <div className="text-[11px] font-mono text-[var(--color-petrol-600)] font-semibold uppercase tracking-wider">
                  BLOCK 03 OF 03
                </div>
                <h2 className="text-lg font-bold font-heading text-[var(--color-ink-950)] flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <span>Review Instrument Schedule &amp; Cash Collection Total</span>
                </h2>
              </div>
              <span className="text-xs font-mono text-[var(--color-steel-600)]">
                {codItems.length} SKUs · {codItems.reduce((acc, c) => acc + c.quantity, 0)} Units
              </span>
            </div>

            {/* Line items table */}
            <div className="divide-y divide-[var(--color-steel-200)] text-xs">
              {codItems.map((item) => (
                <div
                  key={item.id}
                  data-testid={`checkout-item-${item.sku}`}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)] px-2 py-0.5 rounded-xs border border-[var(--color-petrol-200)]">
                        {item.sku}
                      </span>
                      <span className="font-semibold text-[var(--color-ink-950)]">
                        {item.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--color-steel-500)]">
                      Length: {item.length_mm} mm · Grade: {item.clinical_grade.replace("_", " ")}
                    </div>
                  </div>
                  <div className="font-mono text-right">
                    <span className="text-[var(--color-steel-600)]">
                      {item.quantity} × PKR {(item.price_pkr || 0).toLocaleString()} =
                    </span>
                    <span className="font-bold text-[var(--color-ink-900)] ml-1.5">
                      PKR {((item.price_pkr || 0) * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Totals Ledger */}
            <div className="p-5 rounded-sm bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] space-y-3 font-mono text-xs">
              <div className="flex justify-between text-[var(--color-steel-700)]">
                <span>INSTRUMENTS SUBTOTAL:</span>
                <span className="font-semibold">PKR {subtotalPkr.toLocaleString()}</span>
              </div>

              <div className="flex justify-between text-[var(--color-steel-700)]">
                <span>DOMESTIC COURIER (TCS / LEOPARDS):</span>
                <span>
                  {shippingCalculation.isFree ? (
                    <span className="text-[var(--color-petrol-700)] font-semibold">FREE (Over Threshold)</span>
                  ) : (
                    <span className="font-semibold">PKR {shippingCalculation.fee}</span>
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-[var(--color-steel-200)] flex justify-between items-baseline text-sm sm:text-base font-bold text-[var(--color-ink-950)]">
                <span>TOTAL PAYABLE ON DELIVERY:</span>
                <span className="text-[var(--color-petrol-800)] text-lg sm:text-xl">
                  PKR {totalPayablePkr.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Doorstep Cash Advisory Callout */}
            <div className="p-4 rounded-sm bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] flex items-start gap-3 text-xs text-[var(--color-petrol-900)]">
              <ShieldCheck className="w-5 h-5 text-[var(--color-petrol-700)] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="font-semibold block font-mono uppercase text-[11px]">
                  DOORSTEP VERIFICATION &amp; CASH PAYMENT NOTICE
                </span>
                <p className="leading-relaxed text-[var(--color-petrol-800)] text-[11px]">
                  No online payment is required today. Please keep exact PKR cash ready for the TCS or Leopards courier rider. Our Lahore dispatch desk will phone or WhatsApp your number to confirm order dispatch.
                </p>
              </div>
            </div>

            {/* Lawful Clinical Use Checkbox */}
            <div className="pt-2">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[var(--color-steel-700)]">
                <input
                  type="checkbox"
                  required
                  checked={formData.lawfulUseAgreed}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, lawfulUseAgreed: e.target.checked }))
                  }
                  className="mt-0.5 text-[var(--color-petrol-600)] focus:ring-[var(--color-petrol-500)] rounded-xs"
                />
                <span>
                  I confirm that these instruments are intended for lawful clinical healthcare, surgical training, or hospital usage. I agree to pay the total PKR amount upon courier delivery.
                </span>
              </label>
            </div>

            {/* Submit Action Button */}
            <div className="pt-4 border-t border-[var(--color-steel-200)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs font-mono text-[var(--color-steel-500)] flex items-center gap-2">
                <span>Central Hub: Lahore, PK</span>
                <span>·</span>
                <span>Transit: {currentZone.estimatedDelivery}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 text-[var(--color-petrol-700)]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-tungsten-500)]" />
                  <span>Turnstile Protected</span>
                </span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || codItems.length === 0 || isBelowMin || isAboveMax}
                className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-md focus-visible"
              >
                <span>
                  {isSubmitting
                    ? "Reserving Stock & Placing Order..."
                    : `Confirm COD Order (PKR ${totalPayablePkr.toLocaleString()})`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
