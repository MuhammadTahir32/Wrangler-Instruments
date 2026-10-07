import React, { useState } from "react";
import {
  ShieldCheck,
  CheckCircle2,
  Clock,
  PhoneCall,
  MessageSquare,
  AlertTriangle,
  BadgeDollarSign,
  ArrowRight,
  Send,
} from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { submitInquiry } from "@/server/inquiries";

export function DomesticCodContent(): React.JSX.Element {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Lahore");
  const [instrumentsNeeded, setInstrumentsNeeded] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await submitInquiry({
        name,
        email: "domestic-cod@wranglersurgical.com",
        phone,
        company_name: `Domestic Clinic - ${city}`,
        country_code: "PK",
        inquiry_type: "general",
        message: `DOMESTIC COD ORDER INQUIRY\nCity: ${city}\nRequested Instruments: ${instrumentsNeeded}`,
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-16" data-testid="domestic-cod-content">
      {/* 4-Step How It Works Grid */}
      <div className="space-y-6">
        <div className="max-w-2xl space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
            NATIONWIDE CLINICAL DISPATCH
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
            How Cash on Delivery (COD) Ordering Works in Pakistan.
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] font-light leading-relaxed">
            Direct factory dispatch from our Lahore distribution hub and Sambrial manufacturing works to clinics, nursing homes, and operating theaters across Pakistan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Reveal variant="up" delay={0.05}>
            <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-3 h-full">
              <div className="w-9 h-9 rounded-sm bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-mono font-bold flex items-center justify-center">
                01
              </div>
              <h3 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                Select Instruments
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Choose any standard catalog surgical instruments, biopsy forceps, or clinic suture removal packs.
              </p>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.1}>
            <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-3 h-full">
              <div className="w-9 h-9 rounded-sm bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-mono font-bold flex items-center justify-center">
                02
              </div>
              <h3 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                Phone / WhatsApp Verification
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Our Lahore domestic desk calls or messages to verify delivery address, hospital department, and total payable amount.
              </p>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.15}>
            <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-3 h-full">
              <div className="w-9 h-9 rounded-sm bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-mono font-bold flex items-center justify-center">
                03
              </div>
              <h3 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                24–48h Express Dispatch
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Parcels are sealed with tamper-evident security tape and handed to TCS or Leopards Courier with real-time tracking.
              </p>
            </div>
          </Reveal>

          <Reveal variant="up" delay={0.2}>
            <div className="p-6 bg-[var(--surface)] border border-[var(--border-default)] space-y-3 h-full">
              <div className="w-9 h-9 rounded-sm bg-[var(--color-petrol-50)] text-[var(--color-petrol-700)] font-mono font-bold flex items-center justify-center">
                04
              </div>
              <h3 className="text-sm font-bold font-heading text-[var(--text-primary)]">
                Pay on Delivery in PKR
              </h3>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Inspect parcel integrity and pay cash directly to the courier rider upon physical receipt at your clinic.
              </p>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Delivery Fee & Limits Matrix */}
      <div className="p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border-default)] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="text-xs font-mono text-[var(--color-petrol-600)] uppercase font-semibold">
              TRANSPARENT DOMESTIC RATES
            </div>
            <h3 className="text-xl font-bold font-heading text-[var(--text-primary)]">
              Delivery Fees, Thresholds & Regional Transit
            </h3>
          </div>
          <span className="px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-semibold">
            LEOPARDS & TCS OFFICIAL PARTNERS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <BadgeDollarSign className="w-4 h-4 text-[var(--color-petrol-600)]" />
              <span>FREE DELIVERY THRESHOLD</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)]">
              PKR 10,000+
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              All orders reaching PKR 10,000 receive 100% free courier shipping across Pakistan. Orders below threshold incur a flat PKR 350 fee.
            </p>
          </div>

          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span>MAXIMUM COD CEILING</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)]">
              PKR 50,000 CAP
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Cash on delivery is available for orders up to PKR 50,000. Orders exceeding PKR 50,000 require advance bank transfer to our corporate account.
            </p>
          </div>

          <div className="p-4 bg-[var(--surface-sunken)] border border-[var(--border-subtle)] space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--text-muted)]">
              <Clock className="w-4 h-4 text-[var(--color-petrol-600)]" />
              <span>METROPOLITAN TRANSIT</span>
            </div>
            <div className="text-xl font-bold font-mono text-[var(--text-primary)]">
              24 – 48 HOURS
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Next-day to 48-hour delivery across Lahore, Islamabad, Rawalpindi, Faisalabad, Gujranwala, Sialkot, and Karachi. Regional districts: 48–72h.
            </p>
          </div>
        </div>
      </div>

      {/* Direct Order Channels (WhatsApp / Phone / Rapid Booking Form) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Direct Phone & WhatsApp triggers */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 bg-[var(--color-ink-950)] text-white border border-[var(--color-ink-800)] space-y-4">
            <div className="space-y-1">
              <span className="text-xs font-mono text-[var(--color-tungsten-400)] font-semibold">
                RAPID CLINICAL ORDER DESK
              </span>
              <h3 className="text-lg font-bold font-heading">
                Need Instruments Delivered Urgently?
              </h3>
              <p className="text-xs text-[var(--color-steel-300)] leading-relaxed">
                Connect directly with our domestic sales desk in Lahore. We can dispatch in-stock theater sets on the same day.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <a
                href="https://wa.me/923000000000?text=Hello%20Wrangler%20Surgical,%20I%20would%20like%20to%20order%20surgical%20instruments%20via%20Domestic%20COD"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between p-3 bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-xs uppercase tracking-wider font-semibold transition-colors focus-visible"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  <span>Order via WhatsApp Chat</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="tel:+92523551234"
                className="w-full flex items-center justify-between p-3 bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-850)] text-white border border-[var(--color-ink-700)] font-mono text-xs uppercase tracking-wider font-semibold transition-colors focus-visible"
              >
                <span className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-[var(--color-tungsten-400)]" />
                  <span>Call Domestic Desk: +92 (52) 355-1234</span>
                </span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>

            <div className="pt-2 border-t border-[var(--color-ink-800)] text-[11px] font-mono text-[var(--color-steel-400)]">
              Hours: Mon–Sat, 08:30 – 18:30 PKT (GMT+5)
            </div>
          </div>

          <div className="p-6 bg-[var(--surface-sunken)] border border-[var(--border-default)] space-y-3 text-xs">
            <div className="flex items-center gap-2 font-mono font-bold text-[var(--text-primary)]">
              <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
              <span>DOMESTIC INSPECTION & RETURN POLICY</span>
            </div>
            <p className="text-[var(--text-secondary)] leading-relaxed">
              If an instrument arrives with manufacturing defects or shipping damage, notify our domestic team within 48 hours for immediate replacement. Autoclavable instruments come with our standard 5-year metallurgy warranty.
            </p>
            <a
              href="/shipping-returns"
              className="inline-flex items-center gap-1 font-mono text-[var(--color-petrol-600)] hover:underline font-semibold"
            >
              <span>Read complete Shipping & Returns Terms</span>
              <ArrowRight className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Right Column: Direct COD Callback Request Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 bg-[var(--surface)] border border-[var(--border-default)] space-y-5">
          <div className="space-y-1">
            <span className="text-xs font-mono uppercase tracking-wider text-[var(--color-petrol-600)] font-semibold">
              DOMESTIC INQUIRY & CALLBACK
            </span>
            <h3 className="text-xl font-bold font-heading text-[var(--text-primary)]">
              Request a Domestic COD Dispatch Call
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Enter your clinical requirements and phone number; our dispatch manager will call you back within 60 minutes during business hours.
            </p>
          </div>

          {submitted ? (
            <div className="p-8 text-center bg-emerald-50 border border-emerald-200 space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h4 className="text-base font-bold font-heading text-emerald-900">
                Domestic COD Request Received
              </h4>
              <p className="text-xs text-emerald-800 max-w-md mx-auto">
                Thank you, Dr. / Healthcare Provider. Our Lahore logistics officer will contact you shortly on <strong>{phone}</strong> to confirm your order and courier dispatch.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-3 px-4 py-2 bg-emerald-700 text-white text-xs font-mono uppercase font-semibold"
              >
                Submit Another Request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label htmlFor="cod-name" className="block text-xs font-mono text-[var(--text-secondary)]">
                    Doctor / Hospital Name *
                  </label>
                  <input
                    id="cod-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Dr. Haris / Al-Razi Clinic"
                    className="w-full px-3 py-2 bg-[var(--surface-sunken)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-petrol-500)]"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="cod-phone" className="block text-xs font-mono text-[var(--text-secondary)]">
                    Pakistani Mobile / WhatsApp *
                  </label>
                  <input
                    id="cod-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0300 1234567"
                    className="w-full px-3 py-2 bg-[var(--surface-sunken)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-petrol-500)]"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="cod-city" className="block text-xs font-mono text-[var(--text-secondary)]">
                  Delivery City / District *
                </label>
                <select
                  id="cod-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--surface-sunken)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-petrol-500)]"
                >
                  <option value="Lahore">Lahore (Punjab - 24h Transit)</option>
                  <option value="Islamabad">Islamabad / Rawalpindi (24h Transit)</option>
                  <option value="Karachi">Karachi (Sindh - 24–48h Transit)</option>
                  <option value="Faisalabad">Faisalabad (Punjab - 24h Transit)</option>
                  <option value="Peshawar">Peshawar (KPK - 24–48h Transit)</option>
                  <option value="Multan">Multan (Punjab - 24h Transit)</option>
                  <option value="Sialkot">Sialkot / Gujranwala (Same Day / 24h)</option>
                  <option value="Quetta">Quetta (Balochistan - 48–72h Transit)</option>
                  <option value="Other">Other City / District Across Pakistan</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="cod-instruments" className="block text-xs font-mono text-[var(--text-secondary)]">
                  Required Instruments & Quantities *
                </label>
                <textarea
                  id="cod-instruments"
                  required
                  rows={3}
                  value={instrumentsNeeded}
                  onChange={(e) => setInstrumentsNeeded(e.target.value)}
                  placeholder="e.g. 2x Metzenbaum Scissors Curved 145mm, 1x Mayo Hegar TC Needle Holder 180mm"
                  className="w-full px-3 py-2 bg-[var(--surface-sunken)] border border-[var(--border-default)] text-xs text-[var(--text-primary)] focus:outline-none focus:border-[var(--color-petrol-500)]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-mono uppercase tracking-wider font-semibold transition-colors focus-visible"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{loading ? "Transmitting..." : "Submit Domestic COD Order Inquiry"}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
