/**
 * Master Admin Settings & Global System Configuration Console
 * Wrangler Surgical Instruments · P6-09
 * Matches HIFI-ADMIN-SPEC.md §2 & §5, PRD §8 & §11.1
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Settings,
  Building2,
  Banknote,
  Truck,
  Clock,
  Mail,
  Globe,
  RotateCcw,
  Save,
  AlertTriangle,
} from "lucide-react";
import {
  useAdminSettingsStore,
  AdminStoreSettings,
} from "./admin-settings-store";
import { CompanySettingsPanel } from "./panels/CompanySettingsPanel";
import { CodRulesSettingsPanel } from "./panels/CodRulesSettingsPanel";
import { DeliveryZonesSettingsPanel } from "./panels/DeliveryZonesSettingsPanel";
import { QuoteSlaSettingsPanel } from "./panels/QuoteSlaSettingsPanel";
import { EmailSettingsPanel } from "./panels/EmailSettingsPanel";
import { SeoSettingsPanel } from "./panels/SeoSettingsPanel";
import { useOptionalAdminToast } from "../feedback/AdminToastContext";

export type SettingsTabId =
  | "company"
  | "codRules"
  | "deliveryZones"
  | "quoteSla"
  | "emailConfig"
  | "seoDefaults";

interface SettingsTabConfig {
  id: SettingsTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
}

const SETTINGS_TABS: SettingsTabConfig[] = [
  {
    id: "company",
    label: "Company & Plant",
    icon: Building2,
    description: "Legal entity, manufacturing works, and tax registrations",
  },
  {
    id: "codRules",
    label: "COD & Domestic",
    icon: Banknote,
    description: "Domestic payment safety bounds and tax calculations",
  },
  {
    id: "deliveryZones",
    label: "Delivery Zones",
    icon: Truck,
    description: "Pakistani courier corridors, fees, and free thresholds",
  },
  {
    id: "quoteSla",
    label: "Quotes & SLA",
    icon: Clock,
    description: "24-hour SLA timers, Incoterms, and bank wire data",
  },
  {
    id: "emailConfig",
    label: "Email Subsystem",
    icon: Mail,
    description: "Dispatch provider mode and 10 transactional triggers",
  },
  {
    id: "seoDefaults",
    label: "SEO & Domains",
    icon: Globe,
    description: "Title suffix, canonical hostname, and SERP simulation",
  },
];

export function AdminSettingsPage(): React.JSX.Element {
  const { settings, saveSettings, resetToDefaults } = useAdminSettingsStore();
  const toast = useOptionalAdminToast();

  const [activeTab, setActiveTab] = useState<SettingsTabId>("company");
  const [draftSettings, setDraftSettings] =
    useState<AdminStoreSettings>(settings);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Sync draft when stored settings update from outside
  useEffect(() => {
    setDraftSettings(settings);
  }, [settings]);

  // Determine if draft has unsaved changes compared to stored settings
  const isDirty = useMemo(() => {
    return (
      JSON.stringify(draftSettings) !==
      JSON.stringify(settings)
    );
  }, [draftSettings, settings]);

  const handleSave = () => {
    saveSettings(draftSettings);
    toast?.showSuccessToast(
      "All system and governance settings saved successfully."
    );
  };

  const handleDiscard = () => {
    setDraftSettings(settings);
    toast?.showToast({
      title: "Unsaved changes discarded.",
      type: "info",
    });
  };

  const handleConfirmReset = () => {
    const initial = resetToDefaults();
    setDraftSettings(initial);
    setIsResetConfirmOpen(false);
    toast?.showSuccessToast(
      "Restored all store settings to initial factory defaults."
    );
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Page Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-steel-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight text-ink-950 font-serif flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-petrol-700" />
            Store Settings & Governance
          </h1>
          <p className="text-xs text-steel-600 mt-1">
            Global system configuration governing institutional credentials, domestic COD safety limits, 24h SLA timers, and email outbox routing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded border border-steel-300 bg-white text-steel-700 hover:bg-steel-50 transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5 text-steel-500" />
            <span>Reset Defaults</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!isDirty}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded shadow-2xs transition-colors ${
              isDirty
                ? "bg-petrol-700 hover:bg-petrol-600 text-white cursor-pointer"
                : "bg-steel-200 text-steel-400 cursor-not-allowed"
            }`}
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>

      {/* Domain Navigation Tabs */}
      <div className="border-b border-steel-200 overflow-x-auto">
        <nav className="flex space-x-2 pb-px" aria-label="Settings Tabs">
          {SETTINGS_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 py-2.5 px-3 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                  isActive
                    ? "border-petrol-700 text-petrol-800 bg-steel-50/50"
                    : "border-transparent text-steel-600 hover:text-ink-950 hover:border-steel-300"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                <Icon
                  className={`w-4 h-4 ${
                    isActive ? "text-petrol-700" : "text-steel-400"
                  }`}
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Active Panel View */}
      <div className="pt-2">
        {activeTab === "company" && (
          <CompanySettingsPanel
            company={draftSettings.company}
            onChange={(updates) =>
              setDraftSettings((prev) => ({
                ...prev,
                company: { ...prev.company, ...updates },
              }))
            }
          />
        )}

        {activeTab === "codRules" && (
          <CodRulesSettingsPanel
            codRules={draftSettings.codRules}
            onChange={(updates) =>
              setDraftSettings((prev) => ({
                ...prev,
                codRules: { ...prev.codRules, ...updates },
              }))
            }
          />
        )}

        {activeTab === "deliveryZones" && (
          <DeliveryZonesSettingsPanel
            zones={draftSettings.deliveryZones}
            onChange={(zones) =>
              setDraftSettings((prev) => ({
                ...prev,
                deliveryZones: zones,
              }))
            }
          />
        )}

        {activeTab === "quoteSla" && (
          <QuoteSlaSettingsPanel
            quoteSla={draftSettings.quoteSla}
            onChange={(updates) =>
              setDraftSettings((prev) => ({
                ...prev,
                quoteSla: { ...prev.quoteSla, ...updates },
              }))
            }
          />
        )}

        {activeTab === "emailConfig" && (
          <EmailSettingsPanel
            emailConfig={draftSettings.emailConfig}
            onChange={(updates) =>
              setDraftSettings((prev) => ({
                ...prev,
                emailConfig: {
                  ...prev.emailConfig,
                  ...updates,
                  templatesActive: {
                    ...prev.emailConfig.templatesActive,
                    ...updates.templatesActive,
                  },
                },
              }))
            }
          />
        )}

        {activeTab === "seoDefaults" && (
          <SeoSettingsPanel
            seoDefaults={draftSettings.seoDefaults}
            onChange={(updates) =>
              setDraftSettings((prev) => ({
                ...prev,
                seoDefaults: { ...prev.seoDefaults, ...updates },
              }))
            }
          />
        )}
      </div>

      {/* Floating Bottom Sticky Save Bar when dirty */}
      {isDirty && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-ink-950 text-white px-5 py-3 rounded-lg shadow-2xl border border-steel-700 flex items-center gap-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2 text-xs">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            <span className="font-medium text-steel-200">
              Unsaved configuration changes detected
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDiscard}
              className="px-2.5 py-1 text-xs text-steel-300 hover:text-white rounded hover:bg-steel-800 transition-colors"
            >
              Discard
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="px-3 py-1 bg-petrol-700 hover:bg-petrol-600 text-white text-xs font-semibold rounded shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save All Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* Reset Confirmation Safeguard Modal */}
      {isResetConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-950/70 backdrop-blur-sm"
        >
          <div className="bg-white border border-steel-300 rounded-lg p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="font-bold text-sm text-ink-950">
                Reset All Settings to Factory Defaults?
              </h3>
            </div>
            <p className="text-xs text-steel-600 leading-relaxed">
              This will overwrite all customized company addresses, COD bounds, courier rates, 24h SLA timers, email triggers, and SEO metadata back to the initial Sialkot factory defaults.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-steel-200">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3 py-1.5 border border-steel-300 rounded text-xs text-steel-700 hover:bg-steel-50 font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold shadow-sm"
              >
                Restore Factory Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
