import React from "react";
import { ArrowRight, BookOpen, Clock } from "lucide-react";
import { Eyebrow, SectionFrame } from "@/components/patterns";
import { Reveal } from "@/components/motion/Reveal";

const ARTICLES = [
  {
    slug: "care-and-sterilization-guide",
    title: "Care & Sterilization Guide (ASTM A967 Standard)",
    excerpt:
      "A complete protocol on chemical passivation, ultrasonic debridement, and autoclave loading to prevent pitting and joint seizure.",
    readTime: "6 MIN READ",
    tag: "CLINICAL PROTOCOL",
    code: "REF-GUIDE-01",
  },
  {
    slug: "how-electrosurgery-works",
    title: "How Electrosurgery Works: Monopolar vs Bipolar",
    excerpt:
      "A clinical comparison of high-frequency coagulation waveforms, thermal spread mitigation, and Cantabra non-stick alloy mechanics.",
    readTime: "8 MIN READ",
    tag: "BIOMEDICAL ENGINEERING",
    code: "REF-GUIDE-02",
  },
  {
    slug: "types-of-surgical-instruments",
    title: "Martensitic Steel Selection & Rockwell Hardness",
    excerpt:
      "Analyzing the metallurgical differences between AISI 410, 420, and 440 alloys for cutting edge retention and fracture toughness.",
    readTime: "5 MIN READ",
    tag: "METALLURGY DOSSIER",
    code: "REF-GUIDE-03",
  },
];

/**
 * Section 07: Resources & Clinical Guides
 * Technical editorial dossiers for surgeons, CSSD staff, and procurement officers.
 */
export function ResourcesSection(): React.JSX.Element {
  return (
    <SectionFrame
      id="resources"
      surface="light"
      indexNumber="08 / 09"
      className="min-h-0 lg:h-[96svh] lg:min-h-[96svh]"
      topClassName="pt-14 sm:pt-18 lg:pt-24"
      eyebrow={
        <Reveal variant="fade" delay={0.05}>
          <Eyebrow index="08" variant="petrol">
            TECHNICAL DOSSIERS & CLINICAL GUIDES
          </Eyebrow>
        </Reveal>
      }
      peek={
        <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] w-full py-1">
          <div>Peer-Reviewed Technical Whitepapers & Instructions for Use (IFU)</div>
          <a
            href="/resources"
            className="text-[var(--color-petrol-600)] hover:underline flex items-center gap-1 font-medium"
          >
            <span>Browse Full Technical Library</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      }
    >
      <div className="space-y-4 lg:space-y-5">
        <Reveal variant="up" delay={0.1}>
          <div className="max-w-2xl space-y-1.5 sm:space-y-2 mt-2 sm:mt-3">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-heading text-[var(--text-primary)] tracking-tight">
              Sterilization & Metallurgy Knowledge Base.
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-muted)] font-light leading-relaxed">
              Written by surgical metallurgists and CSSD compliance specialists to help clinical facilities extend instrument lifecycle longevity.
            </p>
          </div>
        </Reveal>

        {/* 3-Card Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {ARTICLES.map((article, idx) => (
            <Reveal key={article.slug} variant="up" delay={0.15 + idx * 0.1}>
              <a
                href={`/resources/${article.slug}`}
                className="group p-5 bg-[var(--surface)] border border-[var(--border-default)] hover:border-[var(--color-petrol-500)] rounded-none shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-3.5 focus-visible h-full"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-[var(--color-tungsten-700)] font-semibold">
                      {article.tag}
                    </span>
                    <span className="text-[var(--text-muted)] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{article.readTime}</span>
                    </span>
                  </div>

                  <div className="font-mono text-[11px] text-[var(--color-steel-500)]">
                    {article.code}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold font-heading text-[var(--text-primary)] group-hover:text-[var(--color-petrol-700)] transition-colors leading-snug">
                    {article.title}
                  </h3>

                  <p className="text-xs text-[var(--text-muted)] leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-3.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono text-[var(--color-petrol-600)] group-hover:text-[var(--color-petrol-700)]">
                  <span className="font-semibold flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Read Technical Dossier</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionFrame>
  );
}
