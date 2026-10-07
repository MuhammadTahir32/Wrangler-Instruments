import React, { useState } from "react";
import { HeartHandshake, ShieldAlert, Heart, Layers } from "lucide-react";
import { EthicalManufacturingSection } from "./EthicalManufacturingSection";
import { ChildLabourPolicySection } from "./ChildLabourPolicySection";
import { HealthAwarenessSection } from "./HealthAwarenessSection";

type CsrTab = "all" | "ethical_manufacturing" | "child_labour" | "health_outreach";

interface CsrNavigationTabsProps {
  initialTab?: CsrTab;
}

export function CsrNavigationTabs({
  initialTab = "all",
}: CsrNavigationTabsProps): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<CsrTab>(initialTab);

  return (
    <div className="space-y-10" id="csr-initiatives">
      {/* Switcher Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-[var(--surface)] border border-[var(--border-default)]">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] font-semibold">
          <Layers className="w-4 h-4 text-[var(--color-petrol-600)]" />
          <span>CSR Action Pillars:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="CSR Pillars">
          <button
            role="tab"
            aria-selected={activeTab === "all"}
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors ${
              activeTab === "all"
                ? "bg-[var(--color-petrol-600)] text-white font-semibold"
                : "bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            All Initiatives
          </button>

          <button
            role="tab"
            aria-selected={activeTab === "ethical_manufacturing"}
            onClick={() => setActiveTab("ethical_manufacturing")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === "ethical_manufacturing"
                ? "bg-[var(--color-petrol-600)] text-white font-semibold"
                : "bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <HeartHandshake className="w-3.5 h-3.5" />
            <span>Ethical Manufacturing</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === "child_labour"}
            onClick={() => setActiveTab("child_labour")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === "child_labour"
                ? "bg-[var(--color-petrol-600)] text-white font-semibold"
                : "bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Child Labour Policy</span>
          </button>

          <button
            role="tab"
            aria-selected={activeTab === "health_outreach"}
            onClick={() => setActiveTab("health_outreach")}
            className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
              activeTab === "health_outreach"
                ? "bg-[var(--color-petrol-600)] text-white font-semibold"
                : "bg-[var(--surface-sunken)] hover:bg-[var(--border-subtle)] text-[var(--text-secondary)]"
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Cancer Awareness</span>
          </button>
        </div>
      </div>

      {/* Content Rendering based on Tab */}
      <div className="space-y-16">
        {(activeTab === "all" || activeTab === "ethical_manufacturing") && (
          <section id="ethical-manufacturing">
            <EthicalManufacturingSection />
          </section>
        )}

        {(activeTab === "all" || activeTab === "child_labour") && (
          <section id="child-labour-policy">
            <ChildLabourPolicySection />
          </section>
        )}

        {(activeTab === "all" || activeTab === "health_outreach") && (
          <section id="cancer-awareness">
            <HealthAwarenessSection />
          </section>
        )}
      </div>
    </div>
  );
}
