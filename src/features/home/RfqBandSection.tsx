import React, { useState } from "react";
import { ArrowRight, CheckCircle2, FileSpreadsheet, Send } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

/**
 * Section 08: Rapid RFQ Conversion Strip
 * High-conversion intake banner before the global footer.
 */
export function RfqBandSection(): React.JSX.Element {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <SectionFrame
      id="rfq-intake"
      surface="petrol"
      indexNumber="09 / 09"
      className="min-h-0 lg:h-[96svh] lg:min-h-[96svh]"
      topClassName="pt-14 sm:pt-18 lg:pt-24"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="09" variant="tungsten">
            DIRECT FACTORY QUOTATION & RFQ INTAKE
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-white/80 w-full py-1">
          <div>Sambrial Road, Sialkot Works · M.M. Alam Road, Lahore Logistics</div>
          <div>Response SLA: 24 Hours for Complete Tender Dossiers</div>
        </div>
      }
    >
      <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-5">
        <Reveal variant="up" delay={0.1}>
          <div className="space-y-2.5 sm:space-y-3 mt-2 sm:mt-3">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-heading text-white tracking-tight">
              Equip Your Theatres Directly from the Sialkot Forge.
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-[var(--color-petrol-100)] max-w-2xl mx-auto font-light leading-relaxed">
              Upload your instrument Bill of Quantities (BOQ), tender schedule, or custom OEM drawing. Receive factory-direct pricing with validated CE MDR conformity.
            </p>
          </div>
        </Reveal>

        {/* Rapid Conversion Input Bar */}
        <div className="pt-2 max-w-xl mx-auto">
          {submitted ? (
            <div className="p-4 rounded-sm bg-white/10 border border-white/20 text-white flex items-center justify-center gap-2 font-mono text-xs animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-[var(--color-tungsten-400)]" />
              <span>RFQ Intake Initiated. Directing to Dossier Builder...</span>
              <a
                href={`/quote?email=${encodeURIComponent(email)}`}
                className="underline ml-2 text-[var(--color-tungsten-300)]"
              >
                Proceed Now →
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter hospital or procurement email..."
                className="flex-1 px-4 py-3.5 rounded-sm bg-white text-[var(--color-ink-950)] placeholder:text-[var(--color-steel-500)] text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--color-tungsten-400)]"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[var(--color-ink-950)] hover:bg-[var(--color-ink-900)] text-white text-xs sm:text-sm font-semibold uppercase tracking-wider transition-colors shadow-lg focus-visible"
              >
                <span>Start RFQ</span>
                <Send className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
              </button>
            </form>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-[11px] font-mono text-white/70">
            <span className="flex items-center gap-1.5">
              <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--color-tungsten-400)]" />
              <span>Supports Excel BOQ & CAD Blueprints</span>
            </span>
            <span>·</span>
            <span>Zero Broker Markup</span>
            <span>·</span>
            <span>Direct Consular Export Docs</span>
          </div>
        </div>

        {/* Alternate Direct Action */}
        <div className="pt-4">
          <a
            href="/quote"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white hover:text-[var(--color-tungsten-300)] underline underline-offset-4"
          >
            <span>Or build your custom RFQ basket online directly</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </SectionFrame>
  );
}
