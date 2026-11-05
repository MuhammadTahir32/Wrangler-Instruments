/**
 * Customer Account & Institutional Procurement Portal (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 *
 * Provides central dashboard for domestic orders, export RFQs,
 * saved clinic delivery addresses, profile settings, and quote reordering.
 */

import React, { useState, useEffect } from "react";
import {
  Package,
  FileText,
  MapPin,
  User,
  LogOut,
  RotateCcw,
  ExternalLink,
  Plus,
  Trash2,
  CheckCircle2,
  Truck,
  ShieldCheck,
  Building,
} from "lucide-react";
import type {
  AccountOrderSummary,
  AccountQuoteSummary,
  UserAddress,
  UserProfile,
} from "./types";
import {
  getStoredUser,
  getUserAddresses,
  getUserOrders,
  getUserQuotes,
  saveUserAddress,
  deleteUserAddress,
  signOutCustomer,
  reorderFromQuote,
} from "./auth-store";
import { AuthPage } from "./AuthPage";

type AccountTab = "orders" | "quotes" | "addresses" | "profile";

export function AccountPage(): React.JSX.Element {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<AccountTab>("orders");
  const [orders, setOrders] = useState<AccountOrderSummary[]>([]);
  const [quotes, setQuotes] = useState<AccountQuoteSummary[]>([]);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [reorderNotification, setReorderNotification] = useState<string | null>(null);

  // Address Modal / Form state
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [newRecipientName, setNewRecipientName] = useState("");
  const [newCompanyName, setNewCompanyName] = useState("");
  const [newStreetLine1, setNewStreetLine1] = useState("");
  const [newCity, setNewCity] = useState("Lahore");
  const [newStateProvince, setNewStateProvince] = useState("Punjab");
  const [newPhone, setNewPhone] = useState("");
  const [newAddressType, setNewAddressType] = useState<"shipping" | "billing">("shipping");
  const [newIsDefault, setNewIsDefault] = useState(false);

  useEffect(() => {
    const loadedUser = getStoredUser();
    if (loadedUser) {
      setUser(loadedUser);
      setOrders(getUserOrders(loadedUser.id));
      setQuotes(getUserQuotes(loadedUser.id));
      setAddresses(getUserAddresses(loadedUser.id));
    } else {
      setUser(null);
      setOrders([]);
      setQuotes([]);
      setAddresses([]);
    }
  }, []);

  const handleSignOut = (): void => {
    signOutCustomer();
    setUser(null);
    setOrders([]);
    setQuotes([]);
    setAddresses([]);
  };

  const handleReorder = (quote: AccountQuoteSummary): void => {
    const items = reorderFromQuote(quote);
    setReorderNotification(
      `Successfully loaded ${items.length} items from Quote ${quote.quote_number} into your active shopping basket!`,
    );
    setTimeout(() => {
      setReorderNotification(null);
    }, 6000);
  };

  const handleSaveAddress = (e: React.FormEvent): void => {
    e.preventDefault();
    if (!newRecipientName || !newStreetLine1 || !newCity || !newPhone) {
      return;
    }

    saveUserAddress(
      {
        recipient_name: newRecipientName,
        company_name: newCompanyName || undefined,
        street_line_1: newStreetLine1,
        city: newCity,
        state_province: newStateProvince,
        phone: newPhone,
        country_code: "PK",
        address_type: newAddressType,
        is_default: newIsDefault,
      },
      user?.id,
    );

    setAddresses(getUserAddresses(user?.id));
    setShowAddressForm(false);
    // Reset form
    setNewRecipientName("");
    setNewCompanyName("");
    setNewStreetLine1("");
    setNewPhone("");
    setNewIsDefault(false);
  };

  const handleDeleteAddress = (id: string): void => {
    deleteUserAddress(id, user?.id);
    setAddresses(getUserAddresses(user?.id));
  };

  // If user is not authenticated, show Auth Page
  if (!user) {
    return (
      <div className="py-12">
        <AuthPage
          onSuccess={() => {
            const u = getStoredUser();
            setUser(u);
            if (u) {
              setOrders(getUserOrders(u.id));
              setQuotes(getUserQuotes(u.id));
              setAddresses(getUserAddresses(u.id));
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Top Profile Summary Banner */}
      <div className="bg-white border border-[var(--border-default)] rounded-lg p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded bg-[var(--color-petrol-100)] border border-[var(--color-petrol-200)] flex items-center justify-center text-[var(--color-petrol-700)] font-bold text-lg shrink-0">
              {user.full_name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-[var(--text-primary)]">
                  {user.full_name}
                </h1>
                {user.is_verified && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <ShieldCheck className="w-3 h-3" />
                    Verified Client
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)] mt-1">
                {user.company_name && (
                  <span className="flex items-center gap-1 font-medium text-[var(--text-secondary)]">
                    <Building className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
                    {user.company_name}
                  </span>
                )}
                <span>{user.email}</span>
                {user.phone && <span className="font-mono">{user.phone}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="/basket"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold bg-[var(--color-steel-100)] text-[var(--text-primary)] hover:bg-[var(--color-steel-200)] transition-colors border border-[var(--border-subtle)]"
            >
              Active Basket
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors border border-red-200"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* Global Notification Banner */}
      {reorderNotification && (
        <div
          role="status"
          className="p-4 rounded-md bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center justify-between shadow-sm animate-in fade-in"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{reorderNotification}</span>
          </div>
          <a
            href="/basket"
            className="font-bold underline uppercase tracking-wider text-[11px] text-emerald-900 ml-4 shrink-0"
          >
            Review Basket &rarr;
          </a>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-[var(--border-default)] gap-2 overflow-x-auto pb-px" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "orders"}
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "orders"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)]/50"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <Package className="w-4 h-4" />
          Domestic COD Orders ({orders.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "quotes"}
          onClick={() => setActiveTab("quotes")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "quotes"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)]/50"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <FileText className="w-4 h-4" />
          Export RFQ Pipeline ({quotes.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "addresses"}
          onClick={() => setActiveTab("addresses")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "addresses"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)]/50"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <MapPin className="w-4 h-4" />
          Saved Destinations ({addresses.length})
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profile"}
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wider uppercase transition-colors border-b-2 whitespace-nowrap ${
            activeTab === "profile"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)] bg-[var(--color-petrol-50)]/50"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          <User className="w-4 h-4" />
          Institutional Profile
        </button>
      </div>

      {/* TAB CONTENT 1: Domestic Orders */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Cash on Delivery &amp; Express Order Records
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Direct dispatch from Lahore warehouse with doorstep cash collection.
              </p>
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="p-8 text-center bg-white border border-[var(--border-default)] rounded-md">
              <Package className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[var(--text-secondary)]">No orders placed yet.</p>
              <a
                href="/products"
                className="mt-3 inline-block px-4 py-2 rounded bg-[var(--color-petrol-600)] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Browse Domestic Products
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {orders.map((order) => {
                let statusBadgeBg = "bg-blue-50 text-blue-700 border-blue-200";
                if (order.status === "delivered") statusBadgeBg = "bg-emerald-50 text-emerald-700 border-emerald-200";
                if (order.status === "cancelled") statusBadgeBg = "bg-red-50 text-red-700 border-red-200";

                return (
                  <div
                    key={order.id}
                    className="bg-white border border-[var(--border-default)] rounded-lg p-5 shadow-sm hover:border-[var(--color-petrol-400)] transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[var(--color-petrol-700)]">
                          {order.order_number}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase border ${statusBadgeBg}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] font-mono">
                        Placed: {new Date(order.placed_at).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-[var(--text-muted)] block">Delivery Destination:</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {order.delivery_city}
                        </span>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                          {order.delivery_address}
                        </p>
                      </div>

                      <div>
                        <span className="text-[var(--text-muted)] block">Courier Partner &amp; Tracking:</span>
                        {order.courier_name && order.tracking_number ? (
                          <span className="font-mono font-bold text-[var(--color-petrol-700)] flex items-center gap-1">
                            <Truck className="w-3.5 h-3.5" />
                            {order.courier_name} · {order.tracking_number}
                          </span>
                        ) : (
                          <span className="text-[var(--text-muted)]">Awaiting Courier Allocation</span>
                        )}
                      </div>

                      <div className="md:text-right">
                        <span className="text-[var(--text-muted)] block">Cash Collection Total:</span>
                        <span className="font-mono text-base font-bold text-[var(--color-petrol-700)]">
                          {order.currency} {order.total_amount.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Line Items Schedule */}
                    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-xs text-[var(--text-secondary)]">
                        <strong>Instruments:</strong>{" "}
                        {order.items.map((i) => `${i.name} (Qty: ${i.quantity})`).join(", ")}
                      </div>
                      <a
                        href={`/order/confirmation/${order.order_number}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-xs font-semibold text-[var(--text-primary)] transition-colors shrink-0 border border-[var(--border-subtle)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View Official Receipt
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 2: Export RFQs */}
      {activeTab === "quotes" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Export Requests for Quotation (RFQs)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                B2B manufacturing dossiers with Sialkot factory engineering review and volume pricing.
              </p>
            </div>
            <a
              href="/quote"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5" />
              New RFQ Dossier
            </a>
          </div>

          {quotes.length === 0 ? (
            <div className="p-8 text-center bg-white border border-[var(--border-default)] rounded-md">
              <FileText className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[var(--text-secondary)]">No quotation dossiers created.</p>
              <a
                href="/quote"
                className="mt-3 inline-block px-4 py-2 rounded bg-[var(--color-petrol-600)] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Create First RFQ
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {quotes.map((quote) => {
                let badgeClass = "bg-amber-50 text-amber-800 border-amber-200";
                if (quote.status === "pricing_proposed") badgeClass = "bg-blue-50 text-blue-800 border-blue-200";
                if (quote.status === "accepted") badgeClass = "bg-emerald-50 text-emerald-800 border-emerald-200";

                return (
                  <div
                    key={quote.id}
                    className="bg-white border border-[var(--border-default)] rounded-lg p-5 shadow-sm hover:border-[var(--color-petrol-400)] transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[var(--color-petrol-700)]">
                          {quote.quote_number}
                        </span>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-mono font-semibold uppercase border ${badgeClass}`}
                        >
                          {quote.status}
                        </span>
                      </div>
                      <div className="text-xs text-[var(--text-muted)] font-mono">
                        Initiated: {new Date(quote.created_at).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                      <div>
                        <span className="text-[var(--text-muted)] block">Destination Corridor:</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {quote.destination_country}
                        </span>
                        {quote.incoterm && (
                          <span className="text-[11px] font-mono text-[var(--color-petrol-600)] block">
                            {quote.incoterm}
                          </span>
                        )}
                      </div>

                      <div>
                        <span className="text-[var(--text-muted)] block">Instruments Requested:</span>
                        <span className="font-semibold text-[var(--text-primary)]">
                          {quote.items_count} distinct instrument lines
                        </span>
                      </div>

                      <div className="md:text-right">
                        <span className="text-[var(--text-muted)] block">Proforma Amount:</span>
                        <span className="font-mono text-base font-bold text-[var(--color-petrol-700)]">
                          {quote.total_amount ? `${quote.currency || "USD"} ${quote.total_amount}` : "Under Factory Review"}
                        </span>
                      </div>
                    </div>

                    {/* Actions: View Status & Reorder */}
                    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-[var(--text-secondary)]">
                        {quote.items.map((i) => `${i.name} (Qty: ${i.quantity})`).join(", ")}
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Reorder from Quote Action */}
                        <button
                          type="button"
                          onClick={() => handleReorder(quote)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-petrol-50)] hover:bg-[var(--color-petrol-100)] text-[var(--color-petrol-700)] text-xs font-semibold transition-colors border border-[var(--color-petrol-200)]"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Reorder into Basket
                        </button>

                        <a
                          href={`/quote/status/${quote.magic_token || quote.quote_number}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-steel-100)] hover:bg-[var(--color-steel-200)] text-xs font-semibold text-[var(--text-primary)] transition-colors border border-[var(--border-subtle)]"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          Open Dossier Portal
                        </a>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 3: Saved Destinations */}
      {activeTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)]">
                Saved Clinic &amp; Hospital Addresses
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Delivery destinations used for domestic courier fulfillment and commercial billing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddressForm(!showAddressForm)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-semibold uppercase tracking-wider"
            >
              <Plus className="w-3.5 h-3.5" />
              Add New Address
            </button>
          </div>

          {/* Inline Add Address Form */}
          {showAddressForm && (
            <form
              onSubmit={handleSaveAddress}
              className="bg-white border border-[var(--color-petrol-300)] rounded-lg p-5 shadow-md space-y-4"
            >
              <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Add Clinic / Hospital Destination
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Recipient Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newRecipientName}
                    onChange={(e) => setNewRecipientName(e.target.value)}
                    placeholder="Dr. Tariq Mahmood"
                    className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Clinic / Hospital / Department
                  </label>
                  <input
                    type="text"
                    value={newCompanyName}
                    onChange={(e) => setNewCompanyName(e.target.value)}
                    placeholder="Orthopaedic OT, Fatima Memorial"
                    className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                  Street Address &amp; Sector *
                </label>
                <input
                  type="text"
                  required
                  value={newStreetLine1}
                  onChange={(e) => setNewStreetLine1(e.target.value)}
                  placeholder="Suite 4B, Doctors Plaza, Shadman 1"
                  className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="Lahore"
                    className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Province *
                  </label>
                  <input
                    type="text"
                    required
                    value={newStateProvince}
                    onChange={(e) => setNewStateProvince(e.target.value)}
                    placeholder="Punjab"
                    className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Mobile Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0300-1234567"
                    className="w-full px-3 py-1.5 text-xs font-mono border border-[var(--border-default)] rounded"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-[var(--text-secondary)] mb-1">
                    Address Purpose
                  </label>
                  <select
                    value={newAddressType}
                    onChange={(e) => setNewAddressType(e.target.value as "shipping" | "billing")}
                    className="w-full px-3 py-1.5 text-xs border border-[var(--border-default)] rounded bg-white"
                  >
                    <option value="shipping">Shipping Destination</option>
                    <option value="billing">Billing Address</option>
                  </select>
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newIsDefault}
                      onChange={(e) => setNewIsDefault(e.target.checked)}
                      className="rounded border-[var(--border-default)] text-[var(--color-petrol-600)]"
                    />
                    Set as default {newAddressType} destination
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowAddressForm(false)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[var(--color-petrol-600)] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Save Address
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white border border-[var(--border-default)] rounded-lg p-5 shadow-sm relative flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">
                      {addr.recipient_name}
                    </span>
                    {addr.is_default && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[var(--color-steel-100)] text-[var(--color-petrol-700)] border border-[var(--border-subtle)]">
                        Default {addr.address_type}
                      </span>
                    )}
                  </div>

                  {addr.company_name && (
                    <div className="text-xs font-medium text-[var(--color-petrol-700)] mb-1">
                      {addr.company_name}
                    </div>
                  )}

                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {addr.street_line_1}
                    {addr.street_line_2 && `, ${addr.street_line_2}`}
                    <br />
                    {addr.city}, {addr.state_province} {addr.postal_code || ""}
                  </p>

                  <div className="text-xs font-mono text-[var(--text-muted)] mt-2">
                    Phone: {addr.phone}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => handleDeleteAddress(addr.id)}
                    className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT 4: Institutional Profile */}
      {activeTab === "profile" && (
        <div className="bg-white border border-[var(--border-default)] rounded-lg p-6 shadow-sm space-y-6">
          <div>
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              Practitioner &amp; Clinical Credentials
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Registered credentials used for regulatory traceability and proforma issuance.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Practitioner Full Name:</span>
              <span className="text-sm font-bold text-[var(--text-primary)]">{user.full_name}</span>
            </div>

            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Affiliated Clinic / Hospital:</span>
              <span className="text-sm font-bold text-[var(--text-primary)]">{user.company_name || "Private Practitioner"}</span>
            </div>

            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Primary Email:</span>
              <span className="text-sm font-bold text-[var(--text-primary)]">{user.email}</span>
            </div>

            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Verified Mobile:</span>
              <span className="text-sm font-mono font-bold text-[var(--text-primary)]">{user.phone || "Not specified"}</span>
            </div>

            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Procurement Segment:</span>
              <span className="text-sm font-mono font-bold uppercase text-[var(--color-petrol-700)]">{user.segment || "Standard"}</span>
            </div>

            <div className="p-3.5 rounded bg-[var(--color-steel-50)] border border-[var(--border-subtle)]">
              <span className="text-[var(--text-muted)] block mb-1">Account Created:</span>
              <span className="text-sm font-mono text-[var(--text-secondary)]">{new Date(user.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
