/**
 * Admin Domestic COD Orders Store & Reconciliation Engine
 * Wrangler Surgical Instruments · P6-06
 * Matches HIFI-ADMIN-SPEC.md §4 & §6
 * Strict TypeScript: Zero `any` policy
 */

import { useState, useCallback } from "react";

export type AdminOrderStatus =
  | "pending_verification"
  | "confirmed"
  | "processing"
  | "dispatched"
  | "out_for_delivery"
  | "delivered"
  | "returned_rto"
  | "cancelled";

export type CourierPartner = "leopard" | "tcs" | "trax" | "mnp";

export type CodPaymentStatus = "pending" | "collected" | "remitted" | "refunded";

export interface AdminOrderItem {
  sku: string;
  name: string;
  quantity: number;
  unitPricePkr: number;
  lineTotalPkr: number;
  category?: string;
  thumbnailUrl?: string;
}

export interface StaffAuditNote {
  id: string;
  author: string;
  comment: string;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  status: AdminOrderStatus;
  currency: "PKR";
  subtotalPkr: number;
  shippingFeePkr: number;
  totalPkr: number;
  deliveryZone: string; // e.g. "Zone 1 (Lahore Express)"
  deliveryZoneCode: string; // e.g. "ZONE-1"
  customer: {
    fullName: string;
    clinicOrHospital: string;
    phone: string;
    city: string;
    province: string;
    streetAddress: string;
    email?: string;
  };
  courier: {
    partner: CourierPartner;
    trackingNumber: string;
    trackingUrl: string;
    expectedDeliveryDate?: string;
    dispatchedAt?: string;
  };
  codReconciliation: {
    status: CodPaymentStatus;
    collectedAt?: string;
    remittedAt?: string;
    bankRemittanceRef?: string;
    settledBankName?: string;
  };
  items: AdminOrderItem[];
  statusHistory: Array<{
    status: AdminOrderStatus;
    timestamp: string;
    actor: string;
    comment: string;
  }>;
  staffNotes: StaffAuditNote[];
  sourceQuoteId?: string;
  sourceQuoteNumber?: string;
  orderType?: "domestic_cod" | "international_export";
  exportTerms?: {
    incoterm: string;
    currency: string;
    proformaNumber?: string;
    totalForeignAmount?: number;
    destinationPort?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ConvertQuoteInput {
  quote: {
    id: string;
    quoteNumber: string;
    proformaInvoiceNumber?: string;
    buyer: {
      organizationName: string;
      contactName: string;
      email: string;
      phone: string;
      country: string;
      countryCode: string;
      destinationPort?: string;
    };
    commercialTerms: {
      currency: string;
      incoterm: string;
      paymentTerms: string;
    };
    items: Array<{
      sku: string;
      name: string;
      finish?: string;
      quantity: number;
      quotedUnitPrice: number;
      lineTotal: number;
      category?: string;
    }>;
    subtotalFob: number;
    freightAndInsurance: number;
    totalQuotedValue: number;
  };
  orderType: "domestic_cod" | "international_export";
  status?: AdminOrderStatus;
  deliveryZone?: string;
  deliveryZoneCode?: string;
  shippingFeePkr?: number;
  courierPartner?: CourierPartner;
  trackingNumber?: string;
  expectedDeliveryDate?: string;
  exchangeRatePkrPerUnit?: number;
  shippingAddress?: {
    streetAddress: string;
    city: string;
    province: string;
    clinicOrHospital?: string;
  };
  operatorName?: string;
  internalNote?: string;
}

export const ADMIN_ORDERS_STORAGE_KEY = "wrangler_orders_admin_v1";

export function generateCourierTrackingUrl(
  partner: CourierPartner,
  trackingNumber: string
): string {
  const clean = trackingNumber.trim();
  if (!clean) return "";
  switch (partner) {
    case "leopard":
      return `https://www.leopardscourier.com/leopard-tracking/?track=${encodeURIComponent(clean)}`;
    case "tcs":
      return `https://www.tcsexpress.com/tracking?consignment=${encodeURIComponent(clean)}`;
    case "trax":
      return `https://sonic.trax.pk/tracking/?tracking_number=${encodeURIComponent(clean)}`;
    case "mnp":
      return `https://www.mulphilog.com/tracking?cn=${encodeURIComponent(clean)}`;
    default:
      return "";
  }
}

export const ORDER_STATUS_CONFIG: Record<
  AdminOrderStatus,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  pending_verification: {
    label: "Pending Verification",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    stepIndex: 0,
  },
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    stepIndex: 1,
  },
  processing: {
    label: "Processing",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
    stepIndex: 1,
  },
  dispatched: {
    label: "Dispatched",
    badgeClass: "bg-purple-100 text-purple-900 border-purple-300",
    stepIndex: 2,
  },
  out_for_delivery: {
    label: "Out for Delivery",
    badgeClass: "bg-teal-100 text-teal-900 border-teal-300",
    stepIndex: 2,
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    stepIndex: 3,
  },
  returned_rto: {
    label: "Returned / RTO",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    stepIndex: 2,
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-steel-200 text-steel-700 border-steel-300",
    stepIndex: 0,
  },
};

export const COURIER_PARTNER_CONFIG: Record<
  CourierPartner,
  { name: string; shortName: string; badgeClass: string; defaultPrefix: string }
> = {
  leopard: {
    name: "Leopard Courier Express",
    shortName: "Leopard",
    badgeClass: "bg-amber-50 text-amber-950 border-amber-300",
    defaultPrefix: "LEOP-",
  },
  tcs: {
    name: "TCS Express",
    shortName: "TCS",
    badgeClass: "bg-rose-50 text-rose-950 border-rose-300",
    defaultPrefix: "TCS-",
  },
  trax: {
    name: "Trax Logistics",
    shortName: "Trax",
    badgeClass: "bg-sky-50 text-sky-950 border-sky-300",
    defaultPrefix: "TRAX-",
  },
  mnp: {
    name: "M&P Logistics",
    shortName: "M&P",
    badgeClass: "bg-orange-50 text-orange-950 border-orange-300",
    defaultPrefix: "MNP-",
  },
};

export const COD_STATUS_CONFIG: Record<
  CodPaymentStatus,
  { label: string; badgeClass: string; description: string }
> = {
  pending: {
    label: "Pending Collection",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    description: "Rider must collect cash before handing over surgical parcel.",
  },
  collected: {
    label: "Collected by Rider",
    badgeClass: "bg-blue-100 text-blue-900 border-blue-300",
    description: "Cash received by courier rider in field. Pending account remittance.",
  },
  remitted: {
    label: "Remitted to Habib Metro Bank",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    description: "Settled in Habib Metropolitan Bank commercial account.",
  },
  refunded: {
    label: "Refunded",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    description: "Payment reversed / refunded to customer.",
  },
};

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export function createInitialAdminOrders(): AdminOrder[] {
  return [
    {
      id: "ord-2026-1142",
      orderNumber: "WR-2026-1142",
      status: "dispatched",
      currency: "PKR",
      subtotalPkr: 4650,
      shippingFeePkr: 350,
      totalPkr: 5000,
      deliveryZone: "Zone 1 (Lahore Express)",
      deliveryZoneCode: "ZONE-1",
      customer: {
        fullName: "Dr. Tariq Mahmood",
        clinicOrHospital: "SurgiCenter Hospital & Clinics",
        phone: "+92 300 1234567",
        city: "Lahore",
        province: "Punjab",
        streetAddress: "Suite 4, SurgiCenter, Jail Road",
        email: "tariq.mahmood@surgicenter.pk",
      },
      courier: {
        partner: "leopard",
        trackingNumber: "LEOP-849201948PK",
        trackingUrl: generateCourierTrackingUrl("leopard", "LEOP-849201948PK"),
        expectedDeliveryDate: "2026-10-10",
        dispatchedAt: "2026-10-09T09:30:00Z",
      },
      codReconciliation: {
        status: "collected",
        collectedAt: "2026-10-09T14:45:00Z",
        remittedAt: undefined,
        bankRemittanceRef: "",
        settledBankName: "Habib Metropolitan Bank",
      },
      items: [
        {
          sku: "WR-101-120",
          name: "Adson Tissue Forceps 120mm 1x2 Teeth",
          quantity: 2,
          unitPricePkr: 1450,
          lineTotalPkr: 2900,
          category: "Forceps",
        },
        {
          sku: "WR-204-145",
          name: "Metzenbaum Dissecting Scissors 145mm Curved",
          quantity: 1,
          unitPricePkr: 1750,
          lineTotalPkr: 1750,
          category: "Scissors & Shears",
        },
      ],
      statusHistory: [
        {
          status: "pending_verification",
          timestamp: "2026-10-09T05:14:00Z",
          actor: "Customer Webstore",
          comment: "Placed domestic Cash on Delivery order via checkout.",
        },
        {
          status: "confirmed",
          timestamp: "2026-10-09T06:30:00Z",
          actor: "Operator: Farhan (Lahore)",
          comment: "Telephone verification complete with clinic reception.",
        },
        {
          status: "dispatched",
          timestamp: "2026-10-09T09:30:00Z",
          actor: "Warehouse Dispatch",
          comment: "Handed over to Leopard Courier rider for same-day delivery.",
        },
      ],
      staffNotes: [
        {
          id: "note-1",
          author: "Farhan Vance",
          comment: "Clinic requested afternoon delivery between 2 PM and 5 PM.",
          createdAt: "2026-10-09T06:35:00Z",
        },
      ],
      createdAt: "2026-10-09T05:14:00Z",
      updatedAt: "2026-10-09T14:45:00Z",
    },
    {
      id: "ord-2026-1143",
      orderNumber: "WR-2026-1143",
      status: "pending_verification",
      currency: "PKR",
      subtotalPkr: 8400,
      shippingFeePkr: 600,
      totalPkr: 9000,
      deliveryZone: "Zone 3 (Karachi Urban)",
      deliveryZoneCode: "ZONE-3",
      customer: {
        fullName: "Dr. Ayesha Siddiqui",
        clinicOrHospital: "Aga Khan University Hospital (Private Wing)",
        phone: "+92 321 9876543",
        city: "Karachi",
        province: "Sindh",
        streetAddress: "Department of Surgery, Stadium Road",
        email: "ayesha.siddiqui@aku.edu",
      },
      courier: {
        partner: "tcs",
        trackingNumber: "TCS-901827364PK",
        trackingUrl: generateCourierTrackingUrl("tcs", "TCS-901827364PK"),
        expectedDeliveryDate: "2026-10-12",
      },
      codReconciliation: {
        status: "pending",
        bankRemittanceRef: "",
        settledBankName: "Habib Metropolitan Bank",
      },
      items: [
        {
          sku: "WR-305-180",
          name: "Mayo-Hegar Needle Holder 180mm TC Gold",
          quantity: 3,
          unitPricePkr: 2800,
          lineTotalPkr: 8400,
          category: "Needle Holders",
        },
      ],
      statusHistory: [
        {
          status: "pending_verification",
          timestamp: "2026-10-09T08:00:00Z",
          actor: "Customer Webstore",
          comment: "Order placed. Awaiting telephone confirmation.",
        },
      ],
      staffNotes: [],
      createdAt: "2026-10-09T08:00:00Z",
      updatedAt: "2026-10-09T08:00:00Z",
    },
    {
      id: "ord-2026-1144",
      orderNumber: "WR-2026-1144",
      status: "delivered",
      currency: "PKR",
      subtotalPkr: 14200,
      shippingFeePkr: 450,
      totalPkr: 14650,
      deliveryZone: "Zone 2 (Punjab Major Cities)",
      deliveryZoneCode: "ZONE-2",
      customer: {
        fullName: "Prof. Dr. Bilal Qureshi",
        clinicOrHospital: "Rawalpindi General Orthopedic Clinic",
        phone: "+92 333 4567890",
        city: "Rawalpindi",
        province: "Punjab",
        streetAddress: "House 12-A, Satellite Town Commercial Market",
        email: "bilal.qureshi@orthocare.pk",
      },
      courier: {
        partner: "trax",
        trackingNumber: "TRAX-615243987PK",
        trackingUrl: generateCourierTrackingUrl("trax", "TRAX-615243987PK"),
        expectedDeliveryDate: "2026-10-08",
        dispatchedAt: "2026-10-07T11:00:00Z",
      },
      codReconciliation: {
        status: "remitted",
        collectedAt: "2026-10-08T15:20:00Z",
        remittedAt: "2026-10-09T10:00:00Z",
        bankRemittanceRef: "HMB-PK-9928104",
        settledBankName: "Habib Metropolitan Bank",
      },
      items: [
        {
          sku: "WR-501-240",
          name: "Lambotte Osteotome 240mm Stainless Steel",
          quantity: 2,
          unitPricePkr: 4200,
          lineTotalPkr: 8400,
          category: "Chisel & Osteotome",
        },
        {
          sku: "WR-401-160",
          name: "Weitlaner Retractor 160mm Sharp 3x4 Prongs",
          quantity: 1,
          unitPricePkr: 5800,
          lineTotalPkr: 5800,
          category: "Retractors",
        },
      ],
      statusHistory: [
        {
          status: "pending_verification",
          timestamp: "2026-10-07T09:00:00Z",
          actor: "Customer Webstore",
          comment: "Placed order.",
        },
        {
          status: "confirmed",
          timestamp: "2026-10-07T10:15:00Z",
          actor: "Staff: Alistair",
          comment: "Verified with Prof. Bilal.",
        },
        {
          status: "dispatched",
          timestamp: "2026-10-07T11:00:00Z",
          actor: "Warehouse Dispatch",
          comment: "Consignment handed over to Trax Logistics.",
        },
        {
          status: "delivered",
          timestamp: "2026-10-08T15:20:00Z",
          actor: "Trax API Webhook",
          comment: "Delivered to clinic. Cash collected PKR 14,650.",
        },
      ],
      staffNotes: [
        {
          id: "note-2",
          author: "Accountant: Yasir",
          comment: "Trax batch remittance #772 deposited into Habib Metro Account.",
          createdAt: "2026-10-09T10:05:00Z",
        },
      ],
      createdAt: "2026-10-07T09:00:00Z",
      updatedAt: "2026-10-09T10:05:00Z",
    },
    {
      id: "ord-2026-1145",
      orderNumber: "WR-2026-1145",
      status: "confirmed",
      currency: "PKR",
      subtotalPkr: 3200,
      shippingFeePkr: 350,
      totalPkr: 3550,
      deliveryZone: "Zone 1 (Lahore Express)",
      deliveryZoneCode: "ZONE-1",
      customer: {
        fullName: "Dr. Naveed Akhtar",
        clinicOrHospital: "Akhtar Dental & Maxillofacial Center",
        phone: "+92 301 5556677",
        city: "Lahore",
        province: "Punjab",
        streetAddress: "Main Boulevard, DHA Phase 5, Sector C",
        email: "dr.naveed@akhtardental.pk",
      },
      courier: {
        partner: "leopard",
        trackingNumber: "LEOP-110293847PK",
        trackingUrl: generateCourierTrackingUrl("leopard", "LEOP-110293847PK"),
        expectedDeliveryDate: "2026-10-10",
      },
      codReconciliation: {
        status: "pending",
        bankRemittanceRef: "",
        settledBankName: "Habib Metropolitan Bank",
      },
      items: [
        {
          sku: "WR-601-140",
          name: "Standard Scalpel Handle #3 Fitment",
          quantity: 4,
          unitPricePkr: 800,
          lineTotalPkr: 3200,
          category: "Scalpel",
        },
      ],
      statusHistory: [
        {
          status: "pending_verification",
          timestamp: "2026-10-09T11:00:00Z",
          actor: "Customer Webstore",
          comment: "Order placed online.",
        },
        {
          status: "confirmed",
          timestamp: "2026-10-09T11:45:00Z",
          actor: "Staff: Farhan",
          comment: "Clinic confirmed. Packing started.",
        },
      ],
      staffNotes: [],
      createdAt: "2026-10-09T11:00:00Z",
      updatedAt: "2026-10-09T11:45:00Z",
    },
  ];
}

export function loadAdminOrdersFromStorage(): AdminOrder[] {
  if (typeof window === "undefined") {
    return createInitialAdminOrders();
  }
  try {
    const stored = window.localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
    if (!stored) {
      const initial = createInitialAdminOrders();
      window.localStorage.setItem(ADMIN_ORDERS_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(stored) as AdminOrder[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch (err) {
    console.error("Failed to load admin orders from localStorage", err);
  }
  return createInitialAdminOrders();
}

export function saveAdminOrdersToStorage(orders: AdminOrder[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ADMIN_ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch (err) {
    console.error("Failed to save admin orders to localStorage", err);
  }
}

export interface UseAdminOrdersStoreReturn {
  orders: AdminOrder[];
  getOrderById: (id: string) => AdminOrder | undefined;
  transitionOrderStatus: (
    id: string,
    newStatus: AdminOrderStatus,
    reason?: string,
    actor?: string
  ) => void;
  updateCourierDetails: (
    id: string,
    courierUpdate: Partial<AdminOrder["courier"]>
  ) => void;
  reconcileCashPayment: (
    id: string,
    reconciliationUpdate: Partial<AdminOrder["codReconciliation"]>
  ) => void;
  addStaffNote: (id: string, comment: string, author?: string) => void;
  bulkUpdateStatus: (ids: string[], newStatus: AdminOrderStatus) => void;
  convertQuoteToOrder: (input: ConvertQuoteInput) => AdminOrder;
  resetOrders: () => void;
}

export function useAdminOrdersStore(): UseAdminOrdersStoreReturn {
  const [orders, setOrders] = useState<AdminOrder[]>(loadAdminOrdersFromStorage);

  const persist = useCallback((updated: AdminOrder[]) => {
    setOrders(updated);
    saveAdminOrdersToStorage(updated);
  }, []);

  const getOrderById = useCallback(
    (id: string): AdminOrder | undefined => {
      const clean = id.trim().toLowerCase();
      return orders.find(
        (o) =>
          o.id.toLowerCase() === clean ||
          o.orderNumber.toLowerCase() === clean
      );
    },
    [orders]
  );

  const transitionOrderStatus = useCallback(
    (
      id: string,
      newStatus: AdminOrderStatus,
      reason = "Status updated via Admin Operations panel",
      actor = "Operations Staff"
    ) => {
      const now = new Date().toISOString();
      persist(
        orders.map((o) => {
          if (o.id !== id && o.orderNumber !== id) return o;

          const historyItem = {
            status: newStatus,
            timestamp: now,
            actor,
            comment: reason,
          };

          // If transitioning to delivered, auto-mark cash collected if pending
          const codUpdate = { ...o.codReconciliation };
          if (newStatus === "delivered" && codUpdate.status === "pending") {
            codUpdate.status = "collected";
            codUpdate.collectedAt = now;
          }

          // If dispatched, record dispatch time
          const courierUpdate = { ...o.courier };
          if (newStatus === "dispatched" && !courierUpdate.dispatchedAt) {
            courierUpdate.dispatchedAt = now;
          }

          return {
            ...o,
            status: newStatus,
            courier: courierUpdate,
            codReconciliation: codUpdate,
            statusHistory: [...o.statusHistory, historyItem],
            updatedAt: now,
          };
        })
      );
    },
    [orders, persist]
  );

  const updateCourierDetails = useCallback(
    (id: string, courierUpdate: Partial<AdminOrder["courier"]>) => {
      const now = new Date().toISOString();
      persist(
        orders.map((o) => {
          if (o.id !== id && o.orderNumber !== id) return o;

          const partner = courierUpdate.partner || o.courier.partner;
          const trackingNumber =
            courierUpdate.trackingNumber !== undefined
              ? courierUpdate.trackingNumber
              : o.courier.trackingNumber;

          const trackingUrl = generateCourierTrackingUrl(partner, trackingNumber);

          return {
            ...o,
            courier: {
              ...o.courier,
              ...courierUpdate,
              partner,
              trackingNumber,
              trackingUrl,
            },
            updatedAt: now,
          };
        })
      );
    },
    [orders, persist]
  );

  const reconcileCashPayment = useCallback(
    (
      id: string,
      reconciliationUpdate: Partial<AdminOrder["codReconciliation"]>
    ) => {
      const now = new Date().toISOString();
      persist(
        orders.map((o) => {
          if (o.id !== id && o.orderNumber !== id) return o;

          const updatedCod = {
            ...o.codReconciliation,
            ...reconciliationUpdate,
          };

          if (updatedCod.status === "collected" && !updatedCod.collectedAt) {
            updatedCod.collectedAt = now;
          }
          if (updatedCod.status === "remitted" && !updatedCod.remittedAt) {
            updatedCod.remittedAt = now;
          }

          return {
            ...o,
            codReconciliation: updatedCod,
            updatedAt: now,
          };
        })
      );
    },
    [orders, persist]
  );

  const addStaffNote = useCallback(
    (id: string, comment: string, author = "Operations Staff") => {
      const cleanComment = comment.trim();
      if (!cleanComment) return;

      const now = new Date().toISOString();
      const newNote: StaffAuditNote = {
        id: `note-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        author,
        comment: cleanComment,
        createdAt: now,
      };

      persist(
        orders.map((o) => {
          if (o.id !== id && o.orderNumber !== id) return o;
          return {
            ...o,
            staffNotes: [newNote, ...o.staffNotes],
            updatedAt: now,
          };
        })
      );
    },
    [orders, persist]
  );

  const bulkUpdateStatus = useCallback(
    (ids: string[], newStatus: AdminOrderStatus) => {
      const now = new Date().toISOString();
      persist(
        orders.map((o) => {
          if (!ids.includes(o.id) && !ids.includes(o.orderNumber)) return o;

          return {
            ...o,
            status: newStatus,
            statusHistory: [
              ...o.statusHistory,
              {
                status: newStatus,
                timestamp: now,
                actor: "Batch Operations",
                comment: `Bulk transition to ${newStatus}.`,
              },
            ],
            updatedAt: now,
          };
        })
      );
    },
    [orders, persist]
  );

  const convertQuoteToOrder = useCallback(
    (input: ConvertQuoteInput): AdminOrder => {
      const now = new Date().toISOString();
      const orderId = `ord-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      const orderNumber = `WR-ORD-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;

      const isDomestic = input.orderType === "domestic_cod";
      const exchangeRate =
        input.exchangeRatePkrPerUnit ||
        (input.quote.commercialTerms.currency === "PKR" ? 1 : 280);

      const items: AdminOrderItem[] = input.quote.items.map((item, idx) => {
        const unitPkr = Math.round(
          isDomestic ? item.quotedUnitPrice * exchangeRate : item.quotedUnitPrice * 280
        );
        const lineTotalPkr = unitPkr * item.quantity;
        return {
          id: `item-${Date.now()}-${idx}`,
          sku: item.sku,
          name: item.name,
          category: item.category || "Drop-Forged Surgical",
          quantity: item.quantity,
          unitPricePkr: unitPkr,
          lineTotalPkr: lineTotalPkr,
        };
      });

      const subtotalPkr = items.reduce((acc, it) => acc + it.lineTotalPkr, 0);
      const shippingFeePkr = input.shippingFeePkr ?? (isDomestic ? 350 : 0);
      const totalPkr = subtotalPkr + shippingFeePkr;

      const courierPartner = input.courierPartner || "leopard";
      const trackingNumber =
        input.trackingNumber ||
        (isDomestic
          ? `${courierPartner.toUpperCase()}-${Math.floor(100000000 + Math.random() * 900000000)}PK`
          : "INTL-AIR-EXP");

      const newOrder: AdminOrder = {
        id: orderId,
        orderNumber,
        status: input.status || "confirmed",
        currency: "PKR",
        subtotalPkr,
        shippingFeePkr,
        totalPkr,
        deliveryZone:
          input.deliveryZone ||
          (isDomestic ? "Zone 1 (Lahore Express)" : "International Air Transit"),
        deliveryZoneCode:
          input.deliveryZoneCode || (isDomestic ? "ZONE-1" : "INTL-AIR"),
        customer: {
          fullName: input.quote.buyer.contactName || "Procurement Director",
          clinicOrHospital:
            input.shippingAddress?.clinicOrHospital ||
            input.quote.buyer.organizationName ||
            "Surgical Department",
          streetAddress:
            input.shippingAddress?.streetAddress ||
            (isDomestic
              ? "Main Clinic Suite, Jail Road"
              : input.quote.buyer.destinationPort || "International Consignment"),
          city:
            input.shippingAddress?.city ||
            (isDomestic ? "Lahore" : input.quote.buyer.country),
          province:
            input.shippingAddress?.province ||
            (isDomestic ? "Punjab" : "Export Terminal"),
          phone: input.quote.buyer.phone || "+92 300 0000000",
          email: input.quote.buyer.email,
        },
        courier: {
          partner: courierPartner,
          trackingNumber,
          trackingUrl: generateCourierTrackingUrl(courierPartner, trackingNumber),
          expectedDeliveryDate: input.expectedDeliveryDate,
          dispatchedAt: input.status === "dispatched" ? now : undefined,
        },
        codReconciliation: {
          status: isDomestic ? "pending" : "remitted",
          settledBankName: isDomestic ? undefined : "Habib Metropolitan Bank Ltd",
        },
        items,
        statusHistory: [
          {
            status: input.status || "confirmed",
            timestamp: now,
            actor: input.operatorName || "Export Director",
            comment: `Order created via Quote conversion from #${input.quote.quoteNumber}`,
          },
        ],
        staffNotes: input.internalNote
          ? [
              {
                id: `note-${Date.now()}`,
                author: input.operatorName || "Export Director",
                comment: input.internalNote,
                createdAt: now,
              },
            ]
          : [],
        sourceQuoteId: input.quote.id,
        sourceQuoteNumber: input.quote.quoteNumber,
        orderType: input.orderType,
        exportTerms: !isDomestic
          ? {
              incoterm: input.quote.commercialTerms.incoterm,
              currency: input.quote.commercialTerms.currency,
              proformaNumber: input.quote.proformaInvoiceNumber,
              totalForeignAmount: input.quote.totalQuotedValue,
              destinationPort: input.quote.buyer.destinationPort,
            }
          : undefined,
        createdAt: now,
        updatedAt: now,
      };

      persist([newOrder, ...orders]);
      return newOrder;
    },
    [orders, persist]
  );

  const resetOrders = useCallback(() => {
    const initial = createInitialAdminOrders();
    persist(initial);
  }, [persist]);

  return {
    orders,
    getOrderById,
    transitionOrderStatus,
    updateCourierDetails,
    reconcileCashPayment,
    addStaffNote,
    bulkUpdateStatus,
    convertQuoteToOrder,
    resetOrders,
  };
}
