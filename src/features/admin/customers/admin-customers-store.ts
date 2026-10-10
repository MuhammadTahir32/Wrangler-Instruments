/**
 * Admin Customers & Institutional Procurement Reactive Store
 * Wrangler Surgical Instruments · P6-13
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 03 (people_and_orders.sql)
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback, useMemo, useEffect } from "react";

export type CustomerSegment =
  | "domestic_retail"
  | "hospital_institution"
  | "export_distributor"
  | "oem_private_label";

export interface CustomerAddress {
  id: string;
  type: "shipping" | "billing";
  street: string;
  city: string;
  provinceState: string;
  postalCode?: string;
  countryCode: string;
  isDefault: boolean;
}

export interface CustomerCrmNote {
  id: string;
  author: string;
  authorRole: string;
  comment: string;
  timestamp: string;
}

export interface CustomerRecord {
  id: string;
  customerCode: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  clinicalSpecialty: string;
  taxId: string; // NTN (PK) or VAT (UK/EU) or EIN (US)
  countryCode: string;
  countryName: string;
  segment: CustomerSegment;
  isVerified: boolean;
  paymentTerms: string;
  totalOrdersCount: number;
  totalQuotesCount: number;
  totalSpendPkr: number;
  addresses: CustomerAddress[];
  crmNotes: CustomerCrmNote[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomerState {
  customers: CustomerRecord[];
}

export const ADMIN_CUSTOMERS_STORAGE_KEY = "wrangler_admin_customers_v1";

export const SEGMENT_CONFIG: Record<
  CustomerSegment,
  { label: string; badgeClass: string; desc: string }
> = {
  hospital_institution: {
    label: "Hospital Network",
    badgeClass: "bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border-[var(--color-petrol-300)]",
    desc: "Tertiary Care / Hospital Procurement Board",
  },
  export_distributor: {
    label: "Export Distributor",
    badgeClass: "bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-800)] border-[var(--color-tungsten-300)]",
    desc: "International Surgical Supply Partner (UK/EU/US)",
  },
  domestic_retail: {
    label: "Domestic Healthcare",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
    desc: "Private Clinic / Specialist Surgeon (Pakistan COD)",
  },
  oem_private_label: {
    label: "OEM Private Label",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
    desc: "Contract Manufacturing & Custom Laser Etching",
  },
};

export function createInitialCustomers(): CustomerRecord[] {
  return [
    {
      id: "cust-1",
      customerCode: "CUST-1049",
      fullName: "Dr. Alistair Campbell",
      email: "a.campbell@royallondon.nhs.uk",
      phone: "+44 20 7377 7000",
      companyName: "Royal London Hospital NHS Trust",
      clinicalSpecialty: "Trauma & Orthopaedic Surgery",
      taxId: "GB 948 2910 44",
      countryCode: "GB",
      countryName: "United Kingdom",
      segment: "export_distributor",
      isVerified: true,
      paymentTerms: "FOB Sialkot / Net 30 Days",
      totalOrdersCount: 4,
      totalQuotesCount: 7,
      totalSpendPkr: 2410000,
      addresses: [
        {
          id: "addr-1",
          type: "shipping",
          street: "Whitechapel Rd, Whitechapel",
          city: "London",
          provinceState: "Greater London",
          postalCode: "E1 1FR",
          countryCode: "GB",
          isDefault: true,
        },
      ],
      crmNotes: [
        {
          id: "note-1",
          author: "Zainab Malik",
          authorRole: "Sales Director",
          comment: "Requires NHS theatre laser marking and lot-specific mill test metallurgical certificates with each consignment.",
          timestamp: "2026-10-02T14:30:00Z",
        },
      ],
      createdAt: "2026-06-15T10:00:00Z",
      updatedAt: "2026-10-08T11:20:00Z",
    },
    {
      id: "cust-2",
      customerCode: "CUST-1052",
      fullName: "Prof. Heinrich Schmidt",
      email: "procurement@charite-berlin.de",
      phone: "+49 30 450 50",
      companyName: "Charité Universitätsmedizin Berlin",
      clinicalSpecialty: "Cardiothoracic & Vascular",
      taxId: "DE 301 948 291",
      countryCode: "DE",
      countryName: "Germany",
      segment: "hospital_institution",
      isVerified: true,
      paymentTerms: "CIF Frankfurt / 30% Advance, 70% vs BL",
      totalOrdersCount: 3,
      totalQuotesCount: 5,
      totalSpendPkr: 1650000,
      addresses: [
        {
          id: "addr-2",
          type: "shipping",
          street: "Charitéplatz 1",
          city: "Berlin",
          provinceState: "Berlin",
          postalCode: "10117",
          countryCode: "DE",
          isDefault: true,
        },
      ],
      crmNotes: [
        {
          id: "note-2",
          author: "Farooq Ahmad Qureshi",
          authorRole: "Operations Admin",
          comment: "Strict CE MDR Class Ir verification audited annually. Shipping via Lufthansa Cargo from Lahore.",
          timestamp: "2026-09-24T09:15:00Z",
        },
      ],
      createdAt: "2026-07-20T12:00:00Z",
      updatedAt: "2026-10-07T16:45:00Z",
    },
    {
      id: "cust-3",
      customerCode: "CUST-1088",
      fullName: "Dr. Tariq Aziz",
      email: "procurement@shifa.com.pk",
      phone: "+92 51 8463000",
      companyName: "Shifa International Hospital",
      clinicalSpecialty: "General & Laparoscopic Surgery",
      taxId: "0849201-4",
      countryCode: "PK",
      countryName: "Pakistan",
      segment: "hospital_institution",
      isVerified: true,
      paymentTerms: "Domestic COD / Net 15 Institutional",
      totalOrdersCount: 12,
      totalQuotesCount: 3,
      totalSpendPkr: 890000,
      addresses: [
        {
          id: "addr-3",
          type: "shipping",
          street: "Pitras Bukhari Rd, Sector H-8/4",
          city: "Islamabad",
          provinceState: "Islamabad Capital Territory",
          postalCode: "44000",
          countryCode: "PK",
          isDefault: true,
        },
      ],
      crmNotes: [
        {
          id: "note-3",
          author: "Farooq Ahmad Qureshi",
          authorRole: "Operations Admin",
          comment: "Priority dispatch via TCS Express. Monthly reorders of Mayo-Hegar and Adson tissue forceps.",
          timestamp: "2026-10-06T15:00:00Z",
        },
      ],
      createdAt: "2026-08-05T09:30:00Z",
      updatedAt: "2026-10-09T14:10:00Z",
    },
    {
      id: "cust-4",
      customerCode: "CUST-1094",
      fullName: "Dr. Sarah Jenkins",
      email: "jenkins.sarah@mayo.edu",
      phone: "+1 507 284 2511",
      companyName: "Mayo Clinic Surgery Center",
      clinicalSpecialty: "Neurosurgery & Microsurgery",
      taxId: "41-0829104",
      countryCode: "US",
      countryName: "United States",
      segment: "export_distributor",
      isVerified: true,
      paymentTerms: "FOB Sialkot / Wire Transfer",
      totalOrdersCount: 2,
      totalQuotesCount: 4,
      totalSpendPkr: 1320000,
      addresses: [
        {
          id: "addr-4",
          type: "shipping",
          street: "200 1st St SW",
          city: "Rochester",
          provinceState: "Minnesota",
          postalCode: "55905",
          countryCode: "US",
          isDefault: true,
        },
      ],
      crmNotes: [],
      createdAt: "2026-08-18T16:00:00Z",
      updatedAt: "2026-10-05T10:00:00Z",
    },
    {
      id: "cust-5",
      customerCode: "CUST-1102",
      fullName: "Engr. Farhan Lodhi",
      email: "supply@fmh.org.pk",
      phone: "+92 42 111 555 600",
      companyName: "Fatima Memorial Hospital",
      clinicalSpecialty: "Obstetrics & Gynaecology",
      taxId: "1948201-9",
      countryCode: "PK",
      countryName: "Pakistan",
      segment: "domestic_retail",
      isVerified: true,
      paymentTerms: "Domestic COD Express",
      totalOrdersCount: 8,
      totalQuotesCount: 2,
      totalSpendPkr: 420000,
      addresses: [
        {
          id: "addr-5",
          type: "shipping",
          street: "Shadman Rd, Ichhra",
          city: "Lahore",
          provinceState: "Punjab",
          postalCode: "54000",
          countryCode: "PK",
          isDefault: true,
        },
      ],
      crmNotes: [
        {
          id: "note-4",
          author: "Zainab Malik",
          authorRole: "Sales Director",
          comment: "Regular buyer of Metzenbaum dissecting scissors and Langenbeck retractors.",
          timestamp: "2026-09-18T11:45:00Z",
        },
      ],
      createdAt: "2026-09-01T08:00:00Z",
      updatedAt: "2026-10-08T18:00:00Z",
    },
    {
      id: "cust-6",
      customerCode: "CUST-1115",
      fullName: "Fatima Al-Zahra",
      email: "procurement@primemedical.ae",
      phone: "+971 4 707 0999",
      companyName: "Prime Medical Healthcare LLC",
      clinicalSpecialty: "Plastic & Dermatological",
      taxId: "TRN 100 293 849 10003",
      countryCode: "AE",
      countryName: "United Arab Emirates",
      segment: "oem_private_label",
      isVerified: true,
      paymentTerms: "CIF Dubai / 50% Advance, 50% Pre-Shipment",
      totalOrdersCount: 3,
      totalQuotesCount: 6,
      totalSpendPkr: 980000,
      addresses: [
        {
          id: "addr-6",
          type: "shipping",
          street: "Al Rigga Rd, Deira",
          city: "Dubai",
          provinceState: "Dubai",
          postalCode: "P.O. Box 2323",
          countryCode: "AE",
          isDefault: true,
        },
      ],
      crmNotes: [],
      createdAt: "2026-09-10T14:00:00Z",
      updatedAt: "2026-10-06T12:00:00Z",
    },
    {
      id: "cust-7",
      customerCode: "CUST-1120",
      fullName: "Dr. Usman Tariq",
      email: "usman.tariq@lnh.edu.pk",
      phone: "+92 21 3493 2611",
      companyName: "Liaquat National Hospital & Medical College",
      clinicalSpecialty: "Orthopaedics & Spine",
      taxId: "2948102-1",
      countryCode: "PK",
      countryName: "Pakistan",
      segment: "domestic_retail",
      isVerified: false,
      paymentTerms: "Domestic COD Only",
      totalOrdersCount: 1,
      totalQuotesCount: 1,
      totalSpendPkr: 48500,
      addresses: [
        {
          id: "addr-7",
          type: "shipping",
          street: "National Stadium Rd",
          city: "Karachi",
          provinceState: "Sindh",
          postalCode: "74800",
          countryCode: "PK",
          isDefault: true,
        },
      ],
      crmNotes: [],
      createdAt: "2026-10-04T11:00:00Z",
      updatedAt: "2026-10-04T11:00:00Z",
    },
  ];
}

export function loadCustomersFromStorage(): CustomerState {
  if (typeof window === "undefined") {
    return { customers: createInitialCustomers() };
  }
  try {
    const raw = localStorage.getItem(ADMIN_CUSTOMERS_STORAGE_KEY);
    if (!raw) return { customers: createInitialCustomers() };
    const parsed = JSON.parse(raw) as Partial<CustomerState>;
    if (!parsed || !Array.isArray(parsed.customers)) {
      return { customers: createInitialCustomers() };
    }
    return { customers: parsed.customers };
  } catch {
    return { customers: createInitialCustomers() };
  }
}

export function saveCustomersToStorage(state: CustomerState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_CUSTOMERS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Fail gracefully
  }
}

export function useAdminCustomersStore() {
  const [state, setState] = useState<CustomerState>(loadCustomersFromStorage);

  // Sync cross-tab changes
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === ADMIN_CUSTOMERS_STORAGE_KEY && event.newValue) {
        try {
          const fresh = JSON.parse(event.newValue) as CustomerState;
          setState(fresh);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addCrmNote = useCallback(
    (customerId: string, comment: string, author = "Sales Staff", authorRole = "CRM Desk") => {
      const clean = comment.trim();
      if (!clean) return;

      const newNote: CustomerCrmNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        author,
        authorRole,
        comment: clean,
        timestamp: new Date().toISOString(),
      };

      setState((prev) => {
        const nextCustomers = prev.customers.map((c) => {
          if (c.id !== customerId) return c;
          return {
            ...c,
            crmNotes: [newNote, ...c.crmNotes],
            updatedAt: new Date().toISOString(),
          };
        });

        const nextState = { customers: nextCustomers };
        saveCustomersToStorage(nextState);
        return nextState;
      });
    },
    []
  );

  const updateCustomerTerms = useCallback(
    (customerId: string, terms: string) => {
      setState((prev) => {
        const nextCustomers = prev.customers.map((c) => {
          if (c.id !== customerId) return c;
          return {
            ...c,
            paymentTerms: terms.trim(),
            updatedAt: new Date().toISOString(),
          };
        });

        const nextState = { customers: nextCustomers };
        saveCustomersToStorage(nextState);
        return nextState;
      });
    },
    []
  );

  const toggleCustomerVerification = useCallback((customerId: string) => {
    setState((prev) => {
      const nextCustomers = prev.customers.map((c) => {
        if (c.id !== customerId) return c;
        return {
          ...c,
          isVerified: !c.isVerified,
          updatedAt: new Date().toISOString(),
        };
      });

      const nextState = { customers: nextCustomers };
      saveCustomersToStorage(nextState);
      return nextState;
    });
  }, []);

  const updateCustomer = useCallback(
    (customerId: string, updates: Partial<CustomerRecord>) => {
      setState((prev) => {
        const nextCustomers = prev.customers.map((c) => {
          if (c.id !== customerId) return c;
          return {
            ...c,
            ...updates,
            updatedAt: new Date().toISOString(),
          };
        });

        const nextState = { customers: nextCustomers };
        saveCustomersToStorage(nextState);
        return nextState;
      });
    },
    []
  );

  const resetToInitialCustomers = useCallback(() => {
    const initial = { customers: createInitialCustomers() };
    saveCustomersToStorage(initial);
    setState(initial);
  }, []);

  // Aggregated KPIs
  const metrics = useMemo(() => {
    const totalCount = state.customers.length;
    const hospitalCount = state.customers.filter((c) => c.segment === "hospital_institution").length;
    const exportCount = state.customers.filter((c) => c.segment === "export_distributor" || c.segment === "oem_private_label").length;
    const domesticCount = state.customers.filter((c) => c.segment === "domestic_retail").length;
    const verifiedCount = state.customers.filter((c) => c.isVerified).length;
    const totalLifetimeSpendPkr = state.customers.reduce((sum, c) => sum + c.totalSpendPkr, 0);

    return {
      totalCount,
      hospitalCount,
      exportCount,
      domesticCount,
      verifiedCount,
      totalLifetimeSpendPkr,
      verifiedPercentage: totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0,
    };
  }, [state.customers]);

  return {
    customers: state.customers,
    metrics,
    addCrmNote,
    updateCustomerTerms,
    toggleCustomerVerification,
    updateCustomer,
    resetToInitialCustomers,
  };
}
