/**
 * Physical Facility & Plant Location Modal Editor
 * Wrangler Surgical Instruments · P6-14
 * Matches 01-PRD.md §11.3 & Migration 05 (content_and_system.sql)
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState, useEffect } from "react";
import { X, CheckCircle2, Building2 } from "lucide-react";
import type { LocationRecord } from "./admin-content-store";

export interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  location: LocationRecord | null;
  onSave: (location: Omit<LocationRecord, "createdAt"> & { createdAt?: string }) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  location,
  onSave,
}) => {
  const [name, setName] = useState<string>("");
  const [addressLine1, setAddressLine1] = useState<string>("");
  const [addressLine2, setAddressLine2] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [stateProvince, setStateProvince] = useState<string>("");
  const [countryCode, setCountryCode] = useState<string>("PK");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [isFactory, setIsFactory] = useState<boolean>(false);
  const [isHeadquarters, setIsHeadquarters] = useState<boolean>(false);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [sortOrder, setSortOrder] = useState<number>(1);

  useEffect(() => {
    if (location) {
      setName(location.name);
      setAddressLine1(location.addressLine1);
      setAddressLine2(location.addressLine2 || "");
      setCity(location.city);
      setStateProvince(location.stateProvince || "");
      setCountryCode(location.countryCode);
      setPhone(location.phone || "");
      setEmail(location.email || "");
      setIsFactory(location.isFactory);
      setIsHeadquarters(location.isHeadquarters);
      setIsActive(location.isActive);
      setSortOrder(location.sortOrder);
    } else {
      setName("");
      setAddressLine1("");
      setAddressLine2("");
      setCity("Sialkot");
      setStateProvince("Punjab");
      setCountryCode("PK");
      setPhone("");
      setEmail("");
      setIsFactory(false);
      setIsHeadquarters(false);
      setIsActive(true);
      setSortOrder(1);
    }
  }, [location, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !addressLine1.trim() || !city.trim()) return;

    onSave({
      id: location ? location.id : `loc-${Date.now()}`,
      name: name.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2.trim() || undefined,
      city: city.trim(),
      stateProvince: stateProvince.trim() || undefined,
      countryCode: countryCode.trim().toUpperCase(),
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      isFactory,
      isHeadquarters,
      isActive,
      sortOrder: Number(sortOrder) || 1,
      createdAt: location?.createdAt,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl w-full max-w-lg border border-[var(--color-steel-200)] overflow-hidden">
        {/* Header */}
        <div className="p-5 bg-[var(--color-steel-50)] border-b border-[var(--color-steel-200)] flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[var(--color-petrol-50)] text-[var(--color-petrol-800)] border border-[var(--color-petrol-200)] flex items-center gap-1">
                <Building2 className="w-3 h-3" />
                <span>{location ? "EDIT FACILITY" : "NEW FACILITY"}</span>
              </span>
              <span className="text-xs font-mono text-[var(--color-steel-500)]">
                Manufacturing Works & Dispatch Hub
              </span>
            </div>
            <h2
              id="location-modal-title"
              className="text-lg font-bold text-[var(--color-ink-950)]"
            >
              {location ? location.name : "Add Plant / Office Location"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-sm text-[var(--color-steel-400)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-200)] transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
              Facility / Office Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Sialkot Drop-Forge & Metallurgical QA Plant"
              className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
              Address Line 1 *
            </label>
            <input
              type="text"
              required
              value={addressLine1}
              onChange={(e) => setAddressLine1(e.target.value)}
              placeholder="e.g. Industrial Estate, Ugoki Road"
              className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
              Address Line 2 (Optional)
            </label>
            <input
              type="text"
              value={addressLine2}
              onChange={(e) => setAddressLine2(e.target.value)}
              placeholder="e.g. Sector 4, Plot 18-22"
              className="w-full text-xs font-sans px-3 py-2 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Sialkot"
                className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                State / Province
              </label>
              <input
                type="text"
                value={stateProvince}
                onChange={(e) => setStateProvince(e.target.value)}
                placeholder="Punjab"
                className="w-full text-xs font-sans px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Country Code *
              </label>
              <input
                type="text"
                required
                maxLength={2}
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                placeholder="PK"
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Phone Contact
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+92 52 355 1200"
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-mono font-semibold text-[var(--color-steel-700)] uppercase tracking-wider">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="works@wranglersurgical.com"
                className="w-full text-xs font-mono px-3 py-1.5 bg-white rounded border border-[var(--color-steel-300)] focus:outline-none focus:border-[var(--color-petrol-700)]"
              />
            </div>
          </div>

          {/* Facility Type Checkboxes */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <label className="flex items-center gap-2 p-2.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] cursor-pointer text-xs select-none">
              <input
                type="checkbox"
                checked={isFactory}
                onChange={(e) => setIsFactory(e.target.checked)}
                className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
              />
              <span className="font-semibold text-[var(--color-ink-950)]">
                Manufacturing Plant
              </span>
            </label>

            <label className="flex items-center gap-2 p-2.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] cursor-pointer text-xs select-none">
              <input
                type="checkbox"
                checked={isHeadquarters}
                onChange={(e) => setIsHeadquarters(e.target.checked)}
                className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
              />
              <span className="font-semibold text-[var(--color-ink-950)]">
                Corporate HQ
              </span>
            </label>
          </div>

          <div className="flex items-center justify-between p-2.5 bg-[var(--color-steel-50)] rounded border border-[var(--color-steel-200)] text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="w-4 h-4 text-[var(--color-petrol-700)] rounded border-[var(--color-steel-300)] focus:ring-0"
              />
              <span className="font-semibold text-[var(--color-ink-950)]">
                Visible on Storefront Contact & Locations
              </span>
            </label>

            <div className="flex items-center gap-1.5 font-mono text-xs">
              <span className="text-[var(--color-steel-600)]">Order:</span>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                className="w-14 px-2 py-0.5 border border-[var(--color-steel-300)] rounded text-center bg-white"
              />
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[var(--color-steel-200)] flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-xs font-mono font-medium text-[var(--color-steel-600)] hover:text-[var(--color-ink-950)] hover:bg-[var(--color-steel-100)] border border-[var(--color-steel-200)] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded text-xs font-mono font-semibold bg-[var(--color-petrol-700)] text-white hover:bg-[var(--color-petrol-800)] shadow-xs transition-colors flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{location ? "Update Facility" : "Save Facility"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
