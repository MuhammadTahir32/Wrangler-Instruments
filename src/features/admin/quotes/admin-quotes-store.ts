/**
 * Admin Quotes & RFQ Pipeline Reactive Store
 * Wrangler Surgical Instruments · P6-07
 * Matches HIFI-ADMIN-SPEC.md §7
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback } from "react";

export type QuotePipelineStage =
  | "new_submission"
  | "metallurgy_review"
  | "proforma_issued"
  | "in_production"
  | "completed_exported"
  | "declined";

export type QuoteCurrency = "USD" | "EUR" | "GBP" | "PKR";

export type AdminIncoterm =
  | "FOB Sialkot / Karachi Airport"
  | "CIF (Cost, Insurance & Freight)"
  | "CFR (Cost and Freight)"
  | "EXW (Ex Works Sialkot Factory)"
  | "DDP (Delivered Duty Paid)";

export interface AdminQuoteLineItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  finish: "satin_matte" | "mirror_polish" | "titanium_nitride_gold";
  laserEtching: string;
  packaging: "sterile_pouch" | "bulk_polybag" | "custom_rigid_box";
  baseProductionCost: number;
  laserEtchSurcharge: number;
  quotedUnitPrice: number;
  lineTotal: number;
  specNotes?: string;
}

export interface QuoteMessage {
  id: string;
  sender: "buyer" | "export_director" | "metallurgist" | "system";
  senderName: string;
  content: string;
  createdAt: string;
  attachments?: string[];
}

export interface QuoteInternalAuditNote {
  id: string;
  author: string;
  comment: string;
  createdAt: string;
}

export interface AdminQuoteDossier {
  id: string;
  quoteNumber: string;
  stage: QuotePipelineStage;
  assignedStaffId?: string;
  assignedStaffName?: string;
  buyer: {
    organizationName: string;
    contactName: string;
    email: string;
    phone: string;
    country: string;
    countryCode: string;
    procurementType: string;
    destinationPort?: string;
  };
  commercialTerms: {
    currency: QuoteCurrency;
    incoterm: AdminIncoterm;
    priceValidityDays: number;
    estimatedLeadTimeWeeks: number;
    paymentTerms: string;
  };
  items: AdminQuoteLineItem[];
  subtotalFob: number;
  freightAndInsurance: number;
  totalQuotedValue: number;
  slaTargetHours: number; // 24h default
  submittedAt: string;
  updatedAt: string;
  proformaInvoiceNumber?: string;
  proformaIssuedAt?: string;
  convertedToOrderId?: string;
  convertedToOrderNumber?: string;
  convertedAt?: string;
  messages: QuoteMessage[];
  internalNotes: QuoteInternalAuditNote[];
}

export const ADMIN_QUOTES_STORAGE_KEY = "wrangler_quotes_admin_v1";

export const STAGE_CONFIG: Record<
  QuotePipelineStage,
  { label: string; badgeClass: string; columnTitle: string; stepOrder: number }
> = {
  new_submission: {
    label: "New Submission",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    columnTitle: "1. New Submissions (24h SLA)",
    stepOrder: 0,
  },
  metallurgy_review: {
    label: "Engineering Review",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    columnTitle: "2. Metallurgy & Forge Review",
    stepOrder: 1,
  },
  proforma_issued: {
    label: "Proforma Issued",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-300",
    columnTitle: "3. Proforma Issued (Awaiting PO)",
    stepOrder: 2,
  },
  in_production: {
    label: "In Production",
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    columnTitle: "4. Confirmed & In Production",
    stepOrder: 3,
  },
  completed_exported: {
    label: "Exported & Complete",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    columnTitle: "5. Completed & Exported",
    stepOrder: 4,
  },
  declined: {
    label: "Declined / Lapsed",
    badgeClass: "bg-steel-200 text-steel-700 border-steel-300",
    columnTitle: "Declined / Lapsed",
    stepOrder: -1,
  },
};

export const CURRENCY_SYMBOLS: Record<QuoteCurrency, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  PKR: "PKR ",
};

export function formatQuotePrice(
  amount: number,
  currency: QuoteCurrency = "USD"
): string {
  const sym = CURRENCY_SYMBOLS[currency];
  return `${sym}${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function computeSlaRemaining(
  submittedAt: string,
  targetHours = 24
): {
  hoursElapsed: number;
  hoursRemaining: number;
  isOverdue: boolean;
  statusText: string;
  badgeClass: string;
} {
  const submittedMs = new Date(submittedAt).getTime();
  const nowMs = Date.now();
  const diffHours = (nowMs - submittedMs) / (1000 * 60 * 60);

  const hoursElapsed = Math.max(0, Math.round(diffHours));
  const hoursRemaining = Math.round(targetHours - diffHours);

  if (hoursRemaining <= 0) {
    return {
      hoursElapsed,
      hoursRemaining: 0,
      isOverdue: true,
      statusText: `SLA Overdue (${Math.abs(hoursRemaining)}h over)`,
      badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    };
  }

  if (hoursRemaining <= 4) {
    return {
      hoursElapsed,
      hoursRemaining,
      isOverdue: false,
      statusText: `Urgent (${hoursRemaining}h left)`,
      badgeClass: "bg-amber-100 text-amber-900 border-amber-300 animate-pulse",
    };
  }

  return {
    hoursElapsed,
    hoursRemaining,
    isOverdue: false,
    statusText: `${hoursRemaining}h SLA window`,
    badgeClass: "bg-sky-50 text-sky-900 border-sky-200",
  };
}

export function createInitialAdminQuotes(): AdminQuoteDossier[] {
  return [
    {
      id: "rfq-2026-891",
      quoteNumber: "WR-RFQ-2026-891",
      stage: "new_submission",
      assignedStaffId: "staff-1",
      assignedStaffName: "Hamza Farooq (Export Director)",
      buyer: {
        organizationName: "Royal London Hospital NHS Trust",
        contactName: "Dr. Alistair Campbell",
        email: "a.campbell@bartshealth.nhs.uk",
        phone: "+44 20 7377 7000",
        country: "United Kingdom",
        countryCode: "GB",
        procurementType: "hospital_clinic",
        destinationPort: "London Heathrow Airport (LHR)",
      },
      commercialTerms: {
        currency: "GBP",
        incoterm: "FOB Sialkot / Karachi Airport",
        priceValidityDays: 45,
        estimatedLeadTimeWeeks: 4,
        paymentTerms: "30% Advance, 70% against Airway Bill",
      },
      items: [
        {
          id: "item-1",
          sku: "WR-101-120",
          name: "Adson Tissue Forceps 120mm 1x2 Teeth",
          category: "Forceps",
          quantity: 600,
          finish: "satin_matte",
          laserEtching: "NHS RLH-THEATRE-4",
          packaging: "sterile_pouch",
          baseProductionCost: 3.2,
          laserEtchSurcharge: 0.3,
          quotedUnitPrice: 4.85,
          lineTotal: 2910.0,
          specNotes: "Micro-teeth alignment within 0.05mm tolerance",
        },
        {
          id: "item-2",
          sku: "WR-204-145",
          name: "Metzenbaum Dissecting Scissors 145mm Curved",
          category: "Scissors & Shears",
          quantity: 400,
          finish: "satin_matte",
          laserEtching: "NHS RLH-THEATRE-4",
          packaging: "sterile_pouch",
          baseProductionCost: 4.1,
          laserEtchSurcharge: 0.3,
          quotedUnitPrice: 6.2,
          lineTotal: 2480.0,
          specNotes: "Curved tungsten-carbide grade cutting edge",
        },
      ],
      subtotalFob: 5390.0,
      freightAndInsurance: 420.0,
      totalQuotedValue: 5810.0,
      slaTargetHours: 24,
      submittedAt: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
      messages: [
        {
          id: "msg-1",
          sender: "buyer",
          senderName: "Dr. Alistair Campbell",
          content:
            "Inquiry for 1,000 theatre instruments. Need custom NHS asset etching and CE MDR Class Ir certificates with proforma.",
          createdAt: new Date(Date.now() - 3.5 * 3600 * 1000).toISOString(),
        },
      ],
      internalNotes: [
        {
          id: "note-1",
          author: "Hamza Farooq",
          comment: "High priority NHS inquiry. Sialkot forge has 1,200 blanks ready in heat-treatment lot #490.",
          createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        },
      ],
    },
    {
      id: "rfq-2026-892",
      quoteNumber: "WR-RFQ-2026-892",
      stage: "metallurgy_review",
      assignedStaffId: "staff-2",
      assignedStaffName: "Tariq Bashir (Metallurgical Lead)",
      buyer: {
        organizationName: "Charité Universitätsmedizin Berlin",
        contactName: "Ing. Klaus Weber",
        email: "klaus.weber@charite.de",
        phone: "+49 30 450 50",
        country: "Germany",
        countryCode: "DE",
        procurementType: "hospital_clinic",
        destinationPort: "Berlin Brandenburg (BER)",
      },
      commercialTerms: {
        currency: "EUR",
        incoterm: "CIF (Cost, Insurance & Freight)",
        priceValidityDays: 30,
        estimatedLeadTimeWeeks: 5,
        paymentTerms: "100% Irrevocable Letter of Credit (L/C) at Sight",
      },
      items: [
        {
          id: "item-3",
          sku: "WR-305-180",
          name: "Mayo-Hegar Needle Holder 180mm TC Gold",
          category: "Needle Holders",
          quantity: 500,
          finish: "titanium_nitride_gold",
          laserEtching: "CHARITÉ-CHIRURGIE-26",
          packaging: "custom_rigid_box",
          baseProductionCost: 5.5,
          laserEtchSurcharge: 0.4,
          quotedUnitPrice: 8.5,
          lineTotal: 4250.0,
          specNotes: "Gold-plated ring handles and sintered TC jaw insert",
        },
      ],
      subtotalFob: 4250.0,
      freightAndInsurance: 380.0,
      totalQuotedValue: 4630.0,
      slaTargetHours: 24,
      submittedAt: new Date(Date.now() - 11 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
      messages: [
        {
          id: "msg-2",
          sender: "buyer",
          senderName: "Ing. Klaus Weber",
          content:
            "Please confirm AISI 420 Rockwell hardness HRC 50-52 for needle holder jaws according to DIN EN ISO 7153-1.",
          createdAt: new Date(Date.now() - 11 * 3600 * 1000).toISOString(),
        },
        {
          id: "msg-3",
          sender: "metallurgist",
          senderName: "Tariq Bashir",
          content:
            "Confirmed. Batch mill certificate #MB-2026-118 verifies 51.5 HRC after vacuum hardening.",
          createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        },
      ],
      internalNotes: [],
    },
    {
      id: "rfq-2026-893",
      quoteNumber: "WR-RFQ-2026-893",
      stage: "proforma_issued",
      assignedStaffId: "staff-1",
      assignedStaffName: "Hamza Farooq (Export Director)",
      buyer: {
        organizationName: "Houston Methodist Hospital Procurement",
        contactName: "Sarah Jenkins, MBA",
        email: "sjenkins@houstonmethodist.org",
        phone: "+1 713 790 3311",
        country: "United States",
        countryCode: "US",
        procurementType: "hospital_clinic",
        destinationPort: "Houston George Bush (IAH)",
      },
      commercialTerms: {
        currency: "USD",
        incoterm: "DDP (Delivered Duty Paid)",
        priceValidityDays: 60,
        estimatedLeadTimeWeeks: 3,
        paymentTerms: "Wire Transfer Net 30 upon US FDA 510(k) release",
      },
      items: [
        {
          id: "item-4",
          sku: "WR-402-160",
          name: "Halsted Mosquito Forceps 125mm Curved",
          category: "Hemostatic Forceps",
          quantity: 1200,
          finish: "mirror_polish",
          laserEtching: "HMH-SURGICAL-LOT26",
          packaging: "sterile_pouch",
          baseProductionCost: 2.8,
          laserEtchSurcharge: 0.25,
          quotedUnitPrice: 4.5,
          lineTotal: 5400.0,
        },
        {
          id: "item-5",
          sku: "WR-601-140",
          name: "Standard Scalpel Handle #3 Fitment",
          category: "Scalpels",
          quantity: 800,
          finish: "satin_matte",
          laserEtching: "HMH-OR-2026",
          packaging: "bulk_polybag",
          baseProductionCost: 1.5,
          laserEtchSurcharge: 0.2,
          quotedUnitPrice: 2.75,
          lineTotal: 2200.0,
        },
      ],
      subtotalFob: 7600.0,
      freightAndInsurance: 950.0,
      totalQuotedValue: 8550.0,
      slaTargetHours: 24,
      proformaInvoiceNumber: "PI-2026-00412",
      proformaIssuedAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
      submittedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
      messages: [
        {
          id: "msg-4",
          sender: "buyer",
          senderName: "Sarah Jenkins",
          content: "RFQ submitted for 2,000 units. Awaiting commercial proforma.",
          createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
        },
        {
          id: "msg-5",
          sender: "export_director",
          senderName: "Hamza Farooq",
          content: "Official Proforma Invoice PI-2026-00412 issued. DDP Houston included.",
          createdAt: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        },
      ],
      internalNotes: [],
    },
    {
      id: "rfq-2026-894",
      quoteNumber: "WR-RFQ-2026-894",
      stage: "in_production",
      assignedStaffId: "staff-3",
      assignedStaffName: "Zubair Siddiqui (Production Manager)",
      buyer: {
        organizationName: "King Faisal Specialist Hospital & Research Centre",
        contactName: "Eng. Fahad Al-Otaibi",
        email: "fotaibi@kfshrc.edu.sa",
        phone: "+966 11 464 7272",
        country: "Saudi Arabia",
        countryCode: "SA",
        procurementType: "hospital_clinic",
        destinationPort: "Riyadh King Khalid Airport (RUH)",
      },
      commercialTerms: {
        currency: "USD",
        incoterm: "CIF (Cost, Insurance & Freight)",
        priceValidityDays: 45,
        estimatedLeadTimeWeeks: 4,
        paymentTerms: "50% Advance Wire, 50% on Airway Bill",
      },
      items: [
        {
          id: "item-6",
          sku: "WR-505-200",
          name: "Babcock Intestinal Forceps 200mm Atraumatic",
          category: "Grasping Forceps",
          quantity: 800,
          finish: "satin_matte",
          laserEtching: "KFSHRC-RIYADH-01",
          packaging: "sterile_pouch",
          baseProductionCost: 4.8,
          laserEtchSurcharge: 0.35,
          quotedUnitPrice: 7.8,
          lineTotal: 6240.0,
        },
      ],
      subtotalFob: 6240.0,
      freightAndInsurance: 600.0,
      totalQuotedValue: 6840.0,
      slaTargetHours: 24,
      proformaInvoiceNumber: "PI-2026-00398",
      proformaIssuedAt: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
      submittedAt: new Date(Date.now() - 96 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
      messages: [],
      internalNotes: [
        {
          id: "note-2",
          author: "Zubair Siddiqui",
          comment: "Tooling completed. Die forging on 350-ton hammer underway in factory bay B.",
          createdAt: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
        },
      ],
    },
  ];
}

export function loadAdminQuotesFromStorage(): AdminQuoteDossier[] {
  if (typeof window === "undefined") {
    return createInitialAdminQuotes();
  }
  try {
    const raw = window.localStorage.getItem(ADMIN_QUOTES_STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAdminQuotes();
      window.localStorage.setItem(ADMIN_QUOTES_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as AdminQuoteDossier[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load admin quotes from localStorage:", err);
  }
  return createInitialAdminQuotes();
}

export function saveAdminQuotesToStorage(quotes: AdminQuoteDossier[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_QUOTES_STORAGE_KEY, JSON.stringify(quotes));
  } catch (err) {
    console.error("Failed to save admin quotes to localStorage:", err);
  }
}

export interface UseAdminQuotesStoreReturn {
  quotes: AdminQuoteDossier[];
  getQuoteById: (id: string) => AdminQuoteDossier | undefined;
  transitionQuoteStage: (
    id: string,
    newStage: QuotePipelineStage,
    comment?: string,
    actor?: string
  ) => void;
  updateQuotePricing: (
    id: string,
    updates: {
      items?: AdminQuoteLineItem[];
      freightAndInsurance?: number;
      currency?: QuoteCurrency;
      incoterm?: AdminIncoterm;
      paymentTerms?: string;
      priceValidityDays?: number;
      estimatedLeadTimeWeeks?: number;
    }
  ) => void;
  assignStaff: (id: string, staffId: string, staffName: string) => void;
  sendQuoteMessage: (
    id: string,
    content: string,
    senderName?: string,
    senderRole?: QuoteMessage["sender"]
  ) => void;
  addInternalNote: (id: string, comment: string, author?: string) => void;
  generateProformaInvoice: (id: string) => string;
  markQuoteConverted: (
    id: string,
    orderId: string,
    orderNumber: string,
    operatorName?: string
  ) => void;
  resetQuotes: () => void;
  moveQuote: (
    id: string,
    targetStage: QuotePipelineStage,
    targetIndex?: number,
    actor?: string
  ) => void;
  reorderQuotes: (newQuotes: AdminQuoteDossier[]) => void;
}

export function useAdminQuotesStore(): UseAdminQuotesStoreReturn {
  const [quotes, setQuotes] = useState<AdminQuoteDossier[]>(
    loadAdminQuotesFromStorage
  );

  const persist = useCallback((updated: AdminQuoteDossier[]) => {
    setQuotes(updated);
    saveAdminQuotesToStorage(updated);
  }, []);

  const getQuoteById = useCallback(
    (id: string): AdminQuoteDossier | undefined => {
      const clean = id.trim().toLowerCase();
      return quotes.find(
        (q) =>
          q.id.toLowerCase() === clean ||
          q.quoteNumber.toLowerCase() === clean
      );
    },
    [quotes]
  );

  const transitionQuoteStage = useCallback(
    (
      id: string,
      newStage: QuotePipelineStage,
      comment = `Stage transitioned to ${STAGE_CONFIG[newStage].label}`,
      actor = "Export Operations"
    ) => {
      const now = new Date().toISOString();
      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;

          const newNote: QuoteInternalAuditNote = {
            id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            author: actor,
            comment,
            createdAt: now,
          };

          const isProforma = newStage === "proforma_issued";
          const proformaNumber =
            isProforma && !q.proformaInvoiceNumber
              ? `PI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`
              : q.proformaInvoiceNumber;

          return {
            ...q,
            stage: newStage,
            proformaInvoiceNumber: proformaNumber,
            proformaIssuedAt: isProforma ? q.proformaIssuedAt || now : q.proformaIssuedAt,
            internalNotes: [newNote, ...q.internalNotes],
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const updateQuotePricing = useCallback(
    (
      id: string,
      updates: {
        items?: AdminQuoteLineItem[];
        freightAndInsurance?: number;
        currency?: QuoteCurrency;
        incoterm?: AdminIncoterm;
        paymentTerms?: string;
        priceValidityDays?: number;
        estimatedLeadTimeWeeks?: number;
      }
    ) => {
      const now = new Date().toISOString();
      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;

          const items = updates.items || q.items;
          const subtotalFob = items.reduce((acc, it) => acc + it.lineTotal, 0);
          const freightAndInsurance =
            updates.freightAndInsurance !== undefined
              ? updates.freightAndInsurance
              : q.freightAndInsurance;
          const totalQuotedValue = subtotalFob + freightAndInsurance;

          return {
            ...q,
            items,
            subtotalFob,
            freightAndInsurance,
            totalQuotedValue,
            commercialTerms: {
              ...q.commercialTerms,
              currency: updates.currency || q.commercialTerms.currency,
              incoterm: updates.incoterm || q.commercialTerms.incoterm,
              paymentTerms:
                updates.paymentTerms !== undefined
                  ? updates.paymentTerms
                  : q.commercialTerms.paymentTerms,
              priceValidityDays:
                updates.priceValidityDays !== undefined
                  ? updates.priceValidityDays
                  : q.commercialTerms.priceValidityDays,
              estimatedLeadTimeWeeks:
                updates.estimatedLeadTimeWeeks !== undefined
                  ? updates.estimatedLeadTimeWeeks
                  : q.commercialTerms.estimatedLeadTimeWeeks,
            },
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const assignStaff = useCallback(
    (id: string, staffId: string, staffName: string) => {
      const now = new Date().toISOString();
      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;
          return {
            ...q,
            assignedStaffId: staffId,
            assignedStaffName: staffName,
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const sendQuoteMessage = useCallback(
    (
      id: string,
      content: string,
      senderName = "Hamza Farooq (Export Director)",
      senderRole: QuoteMessage["sender"] = "export_director"
    ) => {
      const clean = content.trim();
      if (!clean) return;

      const now = new Date().toISOString();
      const newMsg: QuoteMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        sender: senderRole,
        senderName,
        content: clean,
        createdAt: now,
      };

      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;
          return {
            ...q,
            messages: [...q.messages, newMsg],
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const addInternalNote = useCallback(
    (id: string, comment: string, author = "Export Staff") => {
      const clean = comment.trim();
      if (!clean) return;

      const now = new Date().toISOString();
      const newNote: QuoteInternalAuditNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        author,
        comment: clean,
        createdAt: now,
      };

      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;
          return {
            ...q,
            internalNotes: [newNote, ...q.internalNotes],
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const generateProformaInvoice = useCallback(
    (id: string): string => {
      const now = new Date().toISOString();
      let generatedNumber = "";

      persist(
        quotes.map((q) => {
          if (q.id !== id && q.quoteNumber !== id) return q;

          generatedNumber =
            q.proformaInvoiceNumber ||
            `PI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;

          return {
            ...q,
            stage: "proforma_issued",
            proformaInvoiceNumber: generatedNumber,
            proformaIssuedAt: q.proformaIssuedAt || now,
            updatedAt: now,
          };
        })
      );

      return generatedNumber;
    },
    [quotes, persist]
  );

  const markQuoteConverted = useCallback(
    (
      id: string,
      orderId: string,
      orderNumber: string,
      operatorName = "Export Director"
    ) => {
      const now = new Date().toISOString();
      persist(
        quotes.map((q) => {
          if (q.id !== id) return q;
          const auditNote: QuoteInternalAuditNote = {
            id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            author: operatorName,
            comment: `Quote successfully converted to official Order #${orderNumber}. Production docket initiated.`,
            createdAt: now,
          };
          return {
            ...q,
            convertedToOrderId: orderId,
            convertedToOrderNumber: orderNumber,
            convertedAt: now,
            stage:
              q.stage === "completed_exported"
                ? "completed_exported"
                : "in_production",
            internalNotes: [auditNote, ...q.internalNotes],
            updatedAt: now,
          };
        })
      );
    },
    [quotes, persist]
  );

  const moveQuote = useCallback(
    (
      id: string,
      targetStage: QuotePipelineStage,
      targetIndex?: number,
      actor = "Export Operations"
    ) => {
      const now = new Date().toISOString();
      const existing = quotes.find(
        (q) => q.id === id || q.quoteNumber === id
      );
      if (!existing) return;

      const stageChanged = existing.stage !== targetStage;
      const isProforma = targetStage === "proforma_issued";
      const proformaNumber =
        isProforma && !existing.proformaInvoiceNumber
          ? `PI-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`
          : existing.proformaInvoiceNumber;

      const updatedQuote: AdminQuoteDossier = {
        ...existing,
        stage: targetStage,
        proformaInvoiceNumber: proformaNumber,
        proformaIssuedAt: isProforma
          ? existing.proformaIssuedAt || now
          : existing.proformaIssuedAt,
        internalNotes: stageChanged
          ? [
              {
                id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
                author: actor,
                comment: `Stage transitioned to ${STAGE_CONFIG[targetStage]?.label || targetStage} via Drag & Drop pipeline`,
                createdAt: now,
              },
              ...existing.internalNotes,
            ]
          : existing.internalNotes,
        updatedAt: now,
      };

      const remaining = quotes.filter((q) => q.id !== existing.id);

      if (targetIndex !== undefined && targetIndex >= 0) {
        remaining.splice(targetIndex, 0, updatedQuote);
        persist(remaining);
      } else {
        persist([...remaining, updatedQuote]);
      }
    },
    [quotes, persist]
  );

  const reorderQuotes = useCallback(
    (newQuotes: AdminQuoteDossier[]) => {
      persist(newQuotes);
    },
    [persist]
  );

  const resetQuotes = useCallback(() => {
    const initial = createInitialAdminQuotes();
    persist(initial);
  }, [persist]);

  return {
    quotes,
    getQuoteById,
    transitionQuoteStage,
    updateQuotePricing,
    assignStaff,
    sendQuoteMessage,
    addInternalNote,
    generateProformaInvoice,
    markQuoteConverted,
    resetQuotes,
    moveQuote,
    reorderQuotes,
  };
}
