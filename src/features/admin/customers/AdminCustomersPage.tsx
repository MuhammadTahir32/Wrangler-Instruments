/**
 * Master Admin Customers & Institutional CRM Console
 * Wrangler Surgical Instruments · P6-13
 * Matches 01-PRD.md §11.3 & §12.2 and Migration 03 (people_and_orders.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useMemo } from "react";
import {
  Users,
  Search,
  Download,
  RotateCcw,
  CheckCircle2,
  Clock,
  Building,
} from "lucide-react";
import {
  useAdminCustomersStore,
  type CustomerRecord,
  type CustomerSegment,
  SEGMENT_CONFIG,
} from "./admin-customers-store";
import { CustomerDetailDrawer } from "./CustomerDetailDrawer";
import { downloadCsv, type CsvColumn } from "../table/csv-export";
import { useAdminToast } from "../feedback/AdminToastContext";

export const AdminCustomersPage: React.FC = () => {
  const {
    customers,
    metrics,
    addCrmNote,
    updateCustomerTerms,
    toggleCustomerVerification,
    resetToInitialCustomers,
  } = useAdminCustomersStore();

  const { showToast } = useAdminToast();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [segmentFilter, setSegmentFilter] = useState<"ALL" | CustomerSegment>("ALL");
  const [countryFilter, setCountryFilter] = useState<string>("ALL");
  const [verificationFilter, setVerificationFilter] = useState<"ALL" | "verified" | "pending">("ALL");

  // Drawer state
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerRecord | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // Distinct countries
  const countries = useMemo(() => {
    const map = new Map<string, string>();
    customers.forEach((c) => map.set(c.countryCode, c.countryName));
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [customers]);

  // Filtered customer accounts
  const filteredCustomers = useMemo(() => {
    return customers.filter((cust) => {
      // Segment filter
      if (segmentFilter !== "ALL" && cust.segment !== segmentFilter) {
        return false;
      }
      // Country filter
      if (countryFilter !== "ALL" && cust.countryCode !== countryFilter) {
        return false;
      }
      // Verification filter
      if (verificationFilter === "verified" && !cust.isVerified) {
        return false;
      }
      if (verificationFilter === "pending" && cust.isVerified) {
        return false;
      }
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesCode = cust.customerCode.toLowerCase().includes(q);
        const matchesCompany = cust.companyName.toLowerCase().includes(q);
        const matchesName = cust.fullName.toLowerCase().includes(q);
        const matchesEmail = cust.email.toLowerCase().includes(q);
        const matchesPhone = cust.phone.toLowerCase().includes(q);
        const matchesTax = cust.taxId.toLowerCase().includes(q);
        const matchesSpecialty = cust.clinicalSpecialty.toLowerCase().includes(q);
        if (
          !matchesCode &&
          !matchesCompany &&
          !matchesName &&
          !matchesEmail &&
          !matchesPhone &&
          !matchesTax &&
          !matchesSpecialty
        ) {
          return false;
        }
      }
      return true;
    });
  }, [customers, segmentFilter, countryFilter, verificationFilter, searchQuery]);

  const handleOpenCustomer = (customer: CustomerRecord) => {
    setSelectedCustomer(customer);
    setIsDrawerOpen(true);
  };

  const handleAddCrmNote = (customerId: string, note: string) => {
    addCrmNote(customerId, note);
    // Keep drawer in sync
    setSelectedCustomer((prev) => {
      if (!prev || prev.id !== customerId) return prev;
      return {
        ...prev,
        crmNotes: [
          {
            id: `note-${Date.now()}`,
            author: "Sales Staff",
            authorRole: "CRM Desk",
            comment: note,
            timestamp: new Date().toISOString(),
          },
          ...prev.crmNotes,
        ],
      };
    });
    showToast({
      title: "CRM Note Logged",
      description: "Note attached to institutional account ledger.",
      type: "success",
    });
  };

  const handleToggleVerification = (customerId: string) => {
    toggleCustomerVerification(customerId);
    setSelectedCustomer((prev) => {
      if (!prev || prev.id !== customerId) return prev;
      return { ...prev, isVerified: !prev.isVerified };
    });
    showToast({
      title: "Account Verification Updated",
      description: "Customer verification state has been updated.",
      type: "info",
    });
  };

  const handleUpdatePaymentTerms = (customerId: string, terms: string) => {
    updateCustomerTerms(customerId, terms);
    setSelectedCustomer((prev) => {
      if (!prev || prev.id !== customerId) return prev;
      return { ...prev, paymentTerms: terms };
    });
    showToast({
      title: "Commercial Terms Updated",
      description: `Agreed payment terms set to: ${terms}`,
      type: "success",
    });
  };

  const handleExportCsv = () => {
    const columns: CsvColumn<CustomerRecord>[] = [
      { header: "Customer Code", accessor: "customerCode" },
      { header: "Company / Hospital", accessor: "companyName" },
      { header: "Contact Name", accessor: "fullName" },
      { header: "Email", accessor: "email" },
      { header: "Phone", accessor: "phone" },
      { header: "Specialty", accessor: "clinicalSpecialty" },
      { header: "Country Code", accessor: "countryCode" },
      { header: "Country Name", accessor: "countryName" },
      { header: "Segment", accessor: "segment" },
      { header: "Tax ID / NTN / VAT", accessor: "taxId" },
      { header: "Payment Terms", accessor: "paymentTerms" },
      { header: "Total Orders", accessor: "totalOrdersCount" },
      { header: "Total Quotes", accessor: "totalQuotesCount" },
      { header: "Lifetime Spend PKR", accessor: "totalSpendPkr" },
      { header: "Is Verified", accessor: (row) => (row.isVerified ? "YES" : "NO") },
      { header: "CRM Notes Count", accessor: (row) => row.crmNotes.length },
    ];

    downloadCsv(filteredCustomers, columns, "wrangler-institutional-customers");

    showToast({
      title: "CSV Export Generated",
      description: `Exported ${filteredCustomers.length} customer records in RFC-4180 format.`,
      type: "info",
    });
  };

  return (
    <div
      data-testid="admin-customers-page"
      className="space-y-6 max-w-7xl mx-auto pb-12"
    >
      {/* 1. Header Banner */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-mono bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] font-semibold">
              <Users className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
              <span>INSTITUTIONAL ACCOUNTS CRM</span>
            </span>
            <span className="text-xs font-mono text-[var(--color-steel-500)]">
              Migration 03 Compliant
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Customer Accounts & Institutional CRM
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-steel-600)]">
            Hospital procurement boards, international surgical distributors & domestic COD practices.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={resetToInitialCustomers}
            className="px-3 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] transition-colors flex items-center gap-1.5"
            title="Reset customers to initial sample accounts"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded text-xs font-mono font-semibold bg-white text-[var(--color-petrol-700)] hover:bg-[var(--color-petrol-50)] border border-[var(--color-petrol-300)] shadow-xs transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* 2. Customers 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Accounts */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            INSTITUTIONAL ACCOUNTS
          </div>
          <div className="text-2xl font-bold text-[var(--color-ink-950)] font-sans mt-2 tabular-nums">
            {metrics.totalCount} Organizations
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs text-[var(--color-steel-500)] font-mono">
            <span>Lifetime Volume</span>
            <span className="font-bold text-[var(--color-petrol-800)]">
              PKR {metrics.totalLifetimeSpendPkr.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Card 2: Hospital Networks */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            HOSPITAL NETWORKS
          </div>
          <div className="text-2xl font-bold text-[var(--color-petrol-800)] font-sans mt-2 tabular-nums">
            {metrics.hospitalCount} Trusts & Hubs
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Tertiary Healthcare</span>
            <span className="px-1.5 py-0.2 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] font-bold border border-[var(--color-petrol-200)]">
              Tier 1 Accounts
            </span>
          </div>
        </div>

        {/* Card 3: Export Distributors */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            EXPORT DISTRIBUTORS & OEM
          </div>
          <div className="text-2xl font-bold text-[var(--color-tungsten-800)] font-sans mt-2 tabular-nums">
            {metrics.exportCount} Partners
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Global Corridors</span>
            <span className="px-1.5 py-0.2 rounded bg-[var(--color-tungsten-50)] text-[var(--color-tungsten-800)] font-bold border border-[var(--color-tungsten-200)]">
              UK / EU / US / UAE
            </span>
          </div>
        </div>

        {/* Card 4: Verified Accounts */}
        <div className="bg-white border border-[#E9EDEE] rounded-lg p-5 shadow-xs">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] font-semibold">
            VERIFICATION RATIO
          </div>
          <div className="text-2xl font-bold text-emerald-700 font-sans mt-2 tabular-nums">
            {metrics.verifiedPercentage}% Verified
          </div>
          <div className="mt-3 pt-2 border-t border-[var(--color-steel-100)] flex items-center justify-between text-xs font-mono">
            <span className="text-[var(--color-steel-500)]">Institutional Audit</span>
            <span className="px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
              {metrics.verifiedCount} of {metrics.totalCount} Active
            </span>
          </div>
        </div>
      </div>

      {/* 3. Filter Toolbar & Customer Data Table */}
      <div className="bg-white border border-[#E9EDEE] rounded-lg shadow-xs overflow-hidden">
        {/* Filters Header */}
        <div className="p-4 border-b border-[var(--color-steel-200)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Search Input */}
            <div className="relative min-w-[260px]">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-steel-400)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organization, contact, email, tax ID..."
                className="w-full text-xs font-mono pl-8 pr-3 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            {/* Segment Filter */}
            <select
              value={segmentFilter}
              onChange={(e) => setSegmentFilter(e.target.value as "ALL" | CustomerSegment)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Segments</option>
              {Object.entries(SEGMENT_CONFIG).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>

            {/* Country Filter */}
            <select
              value={countryFilter}
              onChange={(e) => setCountryFilter(e.target.value)}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Countries</option>
              {countries.map(([code, name]) => (
                <option key={code} value={code}>
                  {name} ({code})
                </option>
              ))}
            </select>

            {/* Verification Status */}
            <select
              value={verificationFilter}
              onChange={(e) => setVerificationFilter(e.target.value as "ALL" | "verified" | "pending")}
              className="text-xs font-mono px-2.5 py-1.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            >
              <option value="ALL">All Verifications</option>
              <option value="verified">Verified Accounts Only</option>
              <option value="pending">Pending Verification Only</option>
            </select>
          </div>

          <div className="text-xs font-mono text-[var(--color-steel-500)]">
            Showing <strong className="text-[var(--color-ink-950)]">{filteredCustomers.length}</strong> Accounts
          </div>
        </div>

        {/* 40px Compact Density Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--canvas)] border-b border-[var(--color-steel-200)] text-[11px] font-mono uppercase tracking-wider text-[var(--color-steel-600)] h-10">
                <th className="px-4 py-2 font-semibold">Code</th>
                <th className="px-4 py-2 font-semibold">Hospital / Organization</th>
                <th className="px-4 py-2 font-semibold">Institutional Segment</th>
                <th className="px-4 py-2 font-semibold">Country & Tax ID</th>
                <th className="px-4 py-2 font-semibold">Payment Terms</th>
                <th className="px-4 py-2 font-semibold text-right">Orders</th>
                <th className="px-4 py-2 font-semibold text-right">RFQs</th>
                <th className="px-4 py-2 font-semibold text-right">Lifetime Spend</th>
                <th className="px-4 py-2 font-semibold text-center">Status</th>
                <th className="px-4 py-2 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-steel-100)] text-xs font-sans">
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-12 text-center text-[var(--color-steel-500)]">
                    <Building className="w-8 h-8 mx-auto text-[var(--color-steel-400)] mb-2" />
                    <div className="font-semibold text-[var(--color-ink-950)]">
                      No customer accounts matching active filters
                    </div>
                    <div className="text-xs mt-0.5">
                      Reset your search query or segment dropdown to view all accounts.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust, idx) => {
                  const zebraBg = idx % 2 === 0 ? "bg-white" : "bg-[#FAFBFB]";
                  const segmentCfg = SEGMENT_CONFIG[cust.segment];

                  return (
                    <tr
                      key={cust.id}
                      data-testid={`customer-row-${cust.customerCode}`}
                      className={`${zebraBg} hover:bg-[#F0F5F6] transition-colors h-10`}
                    >
                      {/* Customer Code */}
                      <td className="px-4 py-2 font-mono font-bold text-[var(--color-petrol-800)] whitespace-nowrap">
                        {cust.customerCode}
                      </td>

                      {/* Organization & Contact */}
                      <td className="px-4 py-2 min-w-[200px]">
                        <div className="font-semibold text-[var(--color-ink-950)] truncate">
                          {cust.companyName}
                        </div>
                        <div className="text-[10px] text-[var(--color-steel-500)] truncate">
                          {cust.fullName} · {cust.clinicalSpecialty}
                        </div>
                      </td>

                      {/* Segment */}
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${segmentCfg.badgeClass}`}
                        >
                          {segmentCfg.label}
                        </span>
                      </td>

                      {/* Country & Tax ID */}
                      <td className="px-4 py-2 whitespace-nowrap font-mono text-[11px]">
                        <div className="text-[var(--color-steel-800)] font-medium">
                          {cust.countryName} ({cust.countryCode})
                        </div>
                        <div className="text-[10px] text-[var(--color-steel-500)]">
                          {cust.taxId || "—"}
                        </div>
                      </td>

                      {/* Payment Terms */}
                      <td className="px-4 py-2 whitespace-nowrap font-mono text-[11px] text-[var(--color-steel-700)] max-w-[150px] truncate">
                        {cust.paymentTerms}
                      </td>

                      {/* Orders */}
                      <td className="px-4 py-2 font-mono text-emerald-700 text-right tabular-nums font-semibold">
                        {cust.totalOrdersCount}
                      </td>

                      {/* Quotes */}
                      <td className="px-4 py-2 font-mono text-[var(--color-petrol-700)] text-right tabular-nums font-semibold">
                        {cust.totalQuotesCount}
                      </td>

                      {/* Spend */}
                      <td className="px-4 py-2 font-mono font-bold text-[var(--color-ink-950)] text-right tabular-nums whitespace-nowrap">
                        PKR {cust.totalSpendPkr.toLocaleString()}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-2 text-center whitespace-nowrap">
                        {cust.isVerified ? (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="px-4 py-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleOpenCustomer(cust)}
                          className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[var(--color-steel-100)] text-[var(--color-petrol-800)] hover:bg-[var(--color-petrol-700)] hover:text-white transition-colors"
                        >
                          View 360 Dossier
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-6 py-3 bg-[var(--canvas)] border-t border-[var(--color-steel-200)] flex items-center justify-between text-xs text-[var(--color-steel-600)] font-mono">
          <div>
            Showing <strong className="text-[var(--color-ink-950)]">{filteredCustomers.length}</strong> institutional accounts
          </div>
          <div>B2B & Domestic CRM records synchronised</div>
        </div>
      </div>

      {/* Customer 360 Slide-over Drawer */}
      <CustomerDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
        onAddCrmNote={handleAddCrmNote}
        onToggleVerification={handleToggleVerification}
        onUpdatePaymentTerms={handleUpdatePaymentTerms}
      />
    </div>
  );
};
