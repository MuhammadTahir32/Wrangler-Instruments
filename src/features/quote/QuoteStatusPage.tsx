import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileCheck,
  FileSpreadsheet,
  MessageSquare,
  Package,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { QuoteDetailRecord, QuoteStatus } from "./types";
import { addQuoteMessage, fetchQuoteStatus } from "./quote-client";

interface QuoteStatusPageProps {
  quoteId: string;
  token?: string;
}

export function QuoteStatusPage({
  quoteId,
  token,
}: QuoteStatusPageProps): React.JSX.Element {
  const [quote, setQuote] = useState<QuoteDetailRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    fetchQuoteStatus(quoteId, token)
      .then((data) => {
        if (!isMounted) return;
        if (data) {
          setQuote(data);
        } else {
          setError("Quote dossier not found. Please verify your reference number or access link.");
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.error("Failed to load quote dossier:", err);
        setError("Unable to load quote dossier. Please try again later.");
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [quoteId, token]);

  const handleSendMessage = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!replyText.trim() || !quote) return;

    setIsSendingReply(true);
    try {
      const updated = await addQuoteMessage(quote.id, replyText.trim(), "customer", token);
      if (updated) {
        setQuote(updated);
        setReplyText("");
      }
    } catch (err) {
      console.error("Failed to append message:", err);
      alert("Failed to submit inquiry to the export desk.");
    } finally {
      setIsSendingReply(false);
    }
  };

  const copyRefToClipboard = (): void => {
    if (!quote) return;
    navigator.clipboard.writeText(quote.quote_number);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  // Determine active step index (0 to 3)
  const getStepIndex = (status: QuoteStatus): number => {
    switch (status) {
      case "submitted":
        return 0;
      case "under_review":
        return 1;
      case "quoted":
        return 2;
      case "accepted":
        return 3;
      case "rejected":
      case "expired":
        return 1;
      default:
        return 0;
    }
  };

  if (isLoading) {
    return (
      <div className="py-12 sm:py-16">
        <div className="container-page max-w-5xl space-y-6 animate-pulse">
          <div className="h-4 w-48 bg-[var(--color-steel-200)] rounded" />
          <div className="h-10 w-96 bg-[var(--color-steel-200)] rounded" />
          <div className="h-40 bg-[var(--color-steel-100)] rounded-sm" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-96 bg-[var(--color-steel-100)] rounded-sm" />
            <div className="h-96 bg-[var(--color-steel-100)] rounded-sm" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !quote) {
    return (
      <div className="py-16 sm:py-24">
        <div className="container-page max-w-2xl text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-[var(--color-steel-100)] flex items-center justify-center text-[var(--color-steel-600)]">
            <AlertCircle className="w-8 h-8 text-[var(--color-petrol-600)]" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold font-heading text-[var(--color-ink-950)]">
              RFQ Dossier Not Found
            </h1>
            <p className="text-sm text-[var(--color-steel-600)] max-w-md mx-auto leading-relaxed">
              We could not find an active Request for Quotation matching identifier{" "}
              <code className="font-mono text-xs font-semibold px-2 py-0.5 bg-[var(--color-steel-100)] rounded">
                {quoteId}
              </code>
              . If you just submitted this quote, please check your confirmation email or start a new inquiry.
            </p>
          </div>
          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/quote"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Quote Builder</span>
            </a>
            <a
              href="/products"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-[var(--color-ink-900)] text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Explore Master Catalog</span>
            </a>
          </div>
        </div>
      </div>
    );
  }

  const currentStep = getStepIndex(quote.status);
  const steps = [
    {
      title: "Dossier Submitted",
      desc: "Received by Sialkot Commercial Desk",
      icon: Clock,
    },
    {
      title: "Metallurgical Review",
      desc: "Master smith & tooling assessment",
      icon: Sparkles,
    },
    {
      title: "Proforma Dispatched",
      desc: "Formal unit pricing & cargo schedule",
      icon: FileSpreadsheet,
    },
    {
      title: "Order Authorized",
      desc: "Released for forged production batch",
      icon: CheckCircle2,
    },
  ];

  const directorWhatsapp = `https://wa.me/923001234567?text=${encodeURIComponent(
    `Hello Wrangler Surgical Export Directorate, I am reviewing Quote Dossier ${quote.quote_number} for ${quote.total_units} units (${quote.organization_name || quote.contact_name}). Can you provide a live timeline update?`
  )}`;

  return (
    <div className="py-8 sm:py-12 bg-[var(--canvas)]">
      <div className="container-page max-w-5xl space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between gap-4">
          <a
            href="/quote"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-steel-600)] hover:text-[var(--color-petrol-700)] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to RFQ Builder</span>
          </a>

          <div className="flex items-center gap-2 text-xs font-mono text-[var(--color-steel-500)]">
            <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
            <span>Cryptographic Magic Link Portal</span>
          </div>
        </div>

        {/* Top Header Card */}
        <div className="bg-white p-6 sm:p-8 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[var(--color-steel-200)]">
            <div className="space-y-1">
              <div className="text-[11px] font-mono text-[var(--color-petrol-600)] uppercase font-semibold tracking-wider">
                OFFICIAL B2B EXPORT DOSSIER
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--color-ink-950)]">
                  {quote.quote_number}
                </h1>
                <button
                  type="button"
                  onClick={copyRefToClipboard}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-[11px] font-mono text-[var(--color-steel-700)] transition-colors"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedRef ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="text-xs text-[var(--color-steel-500)]">
                Submitted on {new Date(quote.submitted_at).toLocaleDateString()} at{" "}
                {new Date(quote.submitted_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </p>
            </div>

            {/* Status Pill Badge */}
            <div className="flex flex-col sm:items-end gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[var(--color-petrol-50)] border border-[var(--color-petrol-200)] text-[var(--color-petrol-800)] text-xs font-mono font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-[var(--color-petrol-600)] animate-pulse" />
                <span>Status: {quote.status.replace("_", " ")}</span>
              </div>
              <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                Turnaround SLA: ≤ 24 Hours
              </span>
            </div>
          </div>

          {/* 4-Step Interactive Progress Stepper */}
          <div className="pt-2">
            <div className="text-[11px] font-mono uppercase text-[var(--color-steel-500)] mb-4">
              LIFECYCLE PROGRESS PIPELINE
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {steps.map((st, idx) => {
                const Icon = st.icon;
                const isComplete = idx < currentStep;
                const isCurrent = idx === currentStep;
                return (
                  <div
                    key={st.title}
                    className={`p-4 rounded-sm border transition-colors ${
                      isCurrent
                        ? "bg-[var(--color-petrol-50)] border-[var(--color-petrol-500)] text-[var(--color-ink-950)]"
                        : isComplete
                        ? "bg-white border-[var(--color-steel-300)] text-[var(--color-ink-900)]"
                        : "bg-[var(--color-steel-50)]/50 border-[var(--color-steel-200)] text-[var(--color-steel-400)]"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono font-semibold uppercase">
                        Gate 0{idx + 1}
                      </span>
                      <Icon
                        className={`w-4 h-4 ${
                          isCurrent
                            ? "text-[var(--color-petrol-600)]"
                            : isComplete
                            ? "text-[var(--color-tungsten-500)]"
                            : "text-[var(--color-steel-400)]"
                        }`}
                      />
                    </div>
                    <div className="text-xs font-bold font-heading leading-tight mb-1">
                      {st.title}
                    </div>
                    <div className="text-[11px] text-[var(--color-steel-500)] leading-snug">
                      {st.desc}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 2-Column High-Density Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Specifications & Message Thread (2 Cols) */}
          <div className="lg:col-span-2 space-y-8">
            {/* Instruments Specification Table */}
            <div className="bg-white p-6 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-3">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <h2 className="text-sm font-bold font-heading text-[var(--color-ink-950)]">
                    Requested Instruments Schedule ({quote.items.length} SKUs · {quote.total_units} Total Units)
                  </h2>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[var(--color-steel-50)] text-[var(--color-steel-600)] font-mono text-[11px] uppercase border-y border-[var(--color-steel-200)]">
                    <tr>
                      <th className="py-2.5 px-3">Item Specimen</th>
                      <th className="py-2.5 px-3">Finish</th>
                      <th className="py-2.5 px-3">Packaging</th>
                      <th className="py-2.5 px-3 text-right">Qty (Units)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-steel-200)] font-sans">
                    {quote.items.map((item) => (
                      <tr key={item.id} className="hover:bg-[var(--color-steel-50)]/50">
                        <td className="py-3 px-3">
                          <div className="font-mono font-bold text-[var(--color-ink-950)] text-xs">
                            {item.sku}
                          </div>
                          <div className="text-[var(--color-steel-700)] text-xs mt-0.5">
                            {item.name}
                          </div>
                          {item.laserEtching && (
                            <div className="text-[11px] font-mono text-[var(--color-petrol-700)] mt-1">
                              Laser Etch: &quot;{item.laserEtching}&quot;
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-[var(--color-steel-600)] capitalize">
                          {item.finish.replace("_", " ")}
                        </td>
                        <td className="py-3 px-3 text-[var(--color-steel-600)] capitalize">
                          {item.packaging.replace("_", " ")}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-bold text-[var(--color-ink-950)]">
                          {item.quantity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {quote.special_instructions && (
                <div className="p-3.5 bg-[var(--color-steel-50)] rounded-sm border border-[var(--color-steel-200)] text-xs space-y-1">
                  <span className="font-mono text-[10px] uppercase text-[var(--color-steel-500)] block font-semibold">
                    METALLURGICAL DIRECTIVES / TENDER NOTES
                  </span>
                  <p className="text-[var(--color-steel-700)] leading-relaxed">
                    {quote.special_instructions}
                  </p>
                </div>
              )}
            </div>

            {/* Direct Factory Conversation Thread */}
            <div className="bg-white p-6 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-[var(--color-steel-200)] pb-3">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-[var(--color-petrol-600)]" />
                  <h2 className="text-sm font-bold font-heading text-[var(--color-ink-950)]">
                    Audit Log & Factory Clarification Thread
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[var(--color-steel-500)]">
                  Live Sialkot Commercial Desk
                </span>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {quote.status_history.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-sm border text-xs space-y-1 ${
                      entry.actor === "customer"
                        ? "bg-[var(--color-steel-50)] border-[var(--color-steel-200)] text-[var(--color-ink-900)]"
                        : "bg-[var(--color-petrol-50)] border-[var(--color-petrol-200)] text-[var(--color-petrol-900)]"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono uppercase">
                      <span className="font-semibold">
                        {entry.actor === "customer" ? quote.contact_name || "Buyer" : "Sialkot Export Lead"}
                      </span>
                      <span className="text-[var(--color-steel-500)]">
                        {new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                    <p className="leading-relaxed">{entry.comment}</p>
                  </div>
                ))}
              </div>

              {/* Message Reply Input */}
              <form onSubmit={handleSendMessage} className="space-y-3 pt-2">
                <label className="block text-xs font-semibold text-[var(--color-ink-900)]">
                  Send Technical Note or Specification Amendment
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="e.g. Please revise requested quantity to 200 units or quote CIF Karachi..."
                    className="flex-1 p-2.5 rounded-sm border border-[var(--color-steel-300)] text-xs text-[var(--color-ink-900)]"
                  />
                  <button
                    type="submit"
                    disabled={isSendingReply || !replyText.trim()}
                    className="px-4 py-2.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
                  >
                    <span>{isSendingReply ? "Sending..." : "Send"}</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Commercial & Freight Summary (1 Col) */}
          <div className="space-y-6">
            {/* Commercial Parameters Box */}
            <div className="bg-white p-6 rounded-sm border border-[var(--color-steel-200)] shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-[var(--color-steel-200)] pb-3">
                <FileCheck className="w-4 h-4 text-[var(--color-petrol-600)]" />
                <h2 className="text-sm font-bold font-heading text-[var(--color-ink-950)]">
                  Commercial & Freight Parameters
                </h2>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-[var(--color-steel-500)] uppercase block">
                    DESTINATION CORRIDOR
                  </span>
                  <span className="font-semibold text-[var(--color-ink-950)]">
                    {quote.destination_country}
                    {quote.destination_port_city && ` · ${quote.destination_port_city}`}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-500)] uppercase block">
                    REQUESTED INCOTERM
                  </span>
                  <span className="font-semibold text-[var(--color-ink-950)]">
                    {quote.incoterm}
                  </span>
                </div>

                <div>
                  <span className="text-[10px] text-[var(--color-steel-500)] uppercase block">
                    PRICING CURRENCY
                  </span>
                  <span className="font-semibold text-[var(--color-ink-950)]">
                    {quote.target_currency}
                  </span>
                </div>

                <div className="pt-2 border-t border-[var(--color-steel-200)]">
                  <span className="text-[10px] text-[var(--color-steel-500)] uppercase block">
                    ORGANIZATION
                  </span>
                  <span className="font-semibold text-[var(--color-ink-950)] block">
                    {quote.organization_name || "Direct Healthcare Procurement"}
                  </span>
                  <span className="text-[11px] text-[var(--color-steel-600)] block">
                    {quote.contact_name}
                  </span>
                  <span className="text-[11px] text-[var(--color-steel-600)] block">
                    {quote.email}
                  </span>
                  {quote.phone && (
                    <span className="text-[11px] text-[var(--color-steel-600)] block">
                      {quote.phone}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Actions & Escalation */}
            <div className="bg-[var(--color-ink-950)] text-white p-6 rounded-sm border border-[var(--color-ink-800)] shadow-lg space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-[var(--color-tungsten-400)] uppercase tracking-wider font-semibold">
                  DIRECT FACTORY DESK
                </span>
                <h3 className="text-sm font-bold font-heading">
                  Need Urgent Specification Changes?
                </h3>
                <p className="text-xs text-[var(--color-steel-400)] leading-relaxed">
                  Our technical estimators and metallurgists in Sialkot are available via direct WhatsApp or priority line.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={directorWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider transition-colors shadow-sm"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[var(--color-ink-900)] hover:bg-[var(--color-ink-800)] border border-[var(--color-ink-800)] text-[var(--color-steel-200)] text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <Download className="w-4 h-4 text-[var(--color-steel-400)]" />
                  <span>Print Dossier Summary</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
