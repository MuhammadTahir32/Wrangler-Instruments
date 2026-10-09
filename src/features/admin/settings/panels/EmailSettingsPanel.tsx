/**
 * Transactional Email Subsystem Settings Panel
 * Wrangler Surgical Instruments · P6-09
 * Strict TypeScript: Zero `any` policy
 */

import React from "react";
import { Mail, Send, BellRing, Server } from "lucide-react";
import type { EmailConfigSettings } from "../admin-settings-store";

export interface EmailSettingsPanelProps {
  emailConfig: EmailConfigSettings;
  onChange: (updates: Partial<EmailConfigSettings>) => void;
}

export function EmailSettingsPanel({
  emailConfig,
  onChange,
}: EmailSettingsPanelProps): React.JSX.Element {
  const handleToggleTemplate = (
    key: keyof EmailConfigSettings["templatesActive"]
  ) => {
    onChange({
      templatesActive: {
        ...emailConfig.templatesActive,
        [key]: !emailConfig.templatesActive[key],
      },
    });
  };

  const templatesList: Array<{
    key: keyof EmailConfigSettings["templatesActive"];
    name: string;
    target: "Buyer / Hospital" | "Internal Staff";
    description: string;
  }> = [
    {
      key: "quoteReceived",
      name: "RFQ Dossier Received",
      target: "Buyer / Hospital",
      description: "Immediate confirmation with unique reference (Q-YYYY-NNNNNN) and magic-link tracking.",
    },
    {
      key: "proformaProposal",
      name: "Proforma Invoice Proposal",
      target: "Buyer / Hospital",
      description: "Official Sialkot Chamber commercial quotation with bank wire details and Incoterms.",
    },
    {
      key: "threadMessage",
      name: "RFQ Discussion Message",
      target: "Buyer / Hospital",
      description: "Direct engineering correspondence between factory specialist and overseas procurement officer.",
    },
    {
      key: "orderConfirmed",
      name: "Domestic COD Order Confirmation",
      target: "Buyer / Hospital",
      description: "Order confirmation with breakdown, courier zone fee, and domestic delivery estimate.",
    },
    {
      key: "orderMilestones",
      name: "Courier Handover & Tracking Dispatched",
      target: "Buyer / Hospital",
      description: "Dispatched notification with domestic courier tracking code and delivery timeline.",
    },
    {
      key: "staffQuoteAlert",
      name: "Staff RFQ Arrival Alert",
      target: "Internal Staff",
      description: "Alerts export desk when an overseas RFQ is submitted, initiating the 24h SLA timer.",
    },
    {
      key: "staffOrderAlert",
      name: "Staff COD Order Placed Alert",
      target: "Internal Staff",
      description: "Alerts warehouse fulfillment team in Lahore/Sialkot for pick, pack, and courier dispatch.",
    },
    {
      key: "staffStockAlert",
      name: "Critical Low Inventory Alert",
      target: "Internal Staff",
      description: "Alerts manufacturing floor when instrument stock falls beneath reorder threshold.",
    },
    {
      key: "staffCertAlert",
      name: "Regulatory Certificate 90-Day Expiry Alert",
      target: "Internal Staff",
      description: "Weekly QA reminder when ISO 13485 or EU MDR certificate has <90 days to surveillance audit.",
    },
    {
      key: "staffInquiryAlert",
      name: "R&D / OEM Private Label Lead Alert",
      target: "Internal Staff",
      description: "Notifies executive directors of hospital tender and distributor applications.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex items-start justify-between pb-4 border-b border-steel-200">
        <div>
          <h3 className="text-base font-bold text-ink-950 font-serif flex items-center gap-2">
            <Mail className="w-5 h-5 text-petrol-700" />
            Transactional Email Subsystem & Dispatch Gateway
          </h3>
          <p className="text-xs text-steel-600 mt-1">
            Configure SMTP / Resend delivery modes, internal staff routing addresses, and activate transactional triggers.
          </p>
        </div>
      </div>

      {/* Dispatch Gateway Configuration */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Server className="w-4 h-4 text-petrol-700" />
          Dispatch Provider Mode & Sender Identity
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label
              htmlFor="email-provider-mode"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Delivery Provider Mode *
            </label>
            <select
              id="email-provider-mode"
              value={emailConfig.providerMode}
              onChange={(e) =>
                onChange({
                  providerMode: e.target.value as "resend_api" | "mock_sandbox",
                })
              }
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none font-bold"
            >
              <option value="resend_api">Resend Production API (Live Dispatch)</option>
              <option value="mock_sandbox">Mock Staging Sandbox (Log to Outbox Queue)</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="email-sender-name"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Default Sender Name *
            </label>
            <input
              id="email-sender-name"
              type="text"
              value={emailConfig.defaultSenderName}
              onChange={(e) => onChange({ defaultSenderName: e.target.value })}
              className="w-full p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="email-sender-address"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Sender Address (SPF / DKIM Authenticated) *
            </label>
            <input
              id="email-sender-address"
              type="email"
              value={emailConfig.defaultSenderEmail}
              onChange={(e) => onChange({ defaultSenderEmail: e.target.value })}
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Staff Alert Routing Inboxes */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <BellRing className="w-4 h-4 text-petrol-700" />
          Internal Staff Notification Routing Inboxes
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div>
            <label
              htmlFor="staff-quotes-inbox"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Export RFQ Desk Inbox *
            </label>
            <input
              id="staff-quotes-inbox"
              type="email"
              value={emailConfig.quotesNotificationEmail}
              onChange={(e) =>
                onChange({ quotesNotificationEmail: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="staff-orders-inbox"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Fulfillment & COD Desk Inbox *
            </label>
            <input
              id="staff-orders-inbox"
              type="email"
              value={emailConfig.ordersNotificationEmail}
              onChange={(e) =>
                onChange({ ordersNotificationEmail: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="staff-qa-inbox"
              className="block text-[11px] font-bold uppercase text-steel-700 mb-1"
            >
              Regulatory & QA Desk Inbox *
            </label>
            <input
              id="staff-qa-inbox"
              type="email"
              value={emailConfig.regulatoryAlertsEmail}
              onChange={(e) =>
                onChange({ regulatoryAlertsEmail: e.target.value })
              }
              className="w-full font-mono p-2 bg-white border border-steel-300 rounded text-ink-950 focus:ring-2 focus:ring-petrol-700 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Transactional Template Triggers */}
      <div className="bg-white border border-steel-200 rounded-lg p-5 space-y-4 shadow-sm">
        <h4 className="text-xs font-bold uppercase tracking-wider text-steel-700 flex items-center gap-2">
          <Send className="w-4 h-4 text-petrol-700" />
          Active Transactional Template Triggers
        </h4>

        <div className="divide-y divide-steel-100 text-xs">
          {templatesList.map((tpl) => (
            <div
              key={tpl.key}
              className="py-3 flex items-start justify-between gap-4 first:pt-0 last:pb-0"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-ink-950">{tpl.name}</span>
                  <span
                    className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${
                      tpl.target === "Buyer / Hospital"
                        ? "bg-petrol-50 text-petrol-800 border-petrol-200"
                        : "bg-steel-100 text-steel-700 border-steel-300"
                    }`}
                  >
                    {tpl.target}
                  </span>
                </div>
                <p className="text-[11px] text-steel-500 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={emailConfig.templatesActive[tpl.key]}
                  onChange={() => handleToggleTemplate(tpl.key)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-steel-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-steel-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-petrol-700"></div>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
