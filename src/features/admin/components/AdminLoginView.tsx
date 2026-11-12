/**
 * Staff Login & Authentication Gateway View
 * Wrangler Surgical Instruments · P6-01
 * Strict TypeScript: Zero `any` policy
 */

import React, { useState } from "react";
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";
import { useAdminAuth } from "../auth/admin-auth-store";

export function AdminLoginView(): React.JSX.Element {
  const { signInAsStaff, isLoading } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);

    if (!email.trim()) {
      setErrorMessage("Please enter your institutional staff email address.");
      return;
    }

    const result = await signInAsStaff(email, password);
    if (!result.success && result.error) {
      setErrorMessage(result.error);
    }
  };

  return (
    <div
      data-testid="admin-login-screen"
      className="min-h-screen bg-[var(--surface-inverse,#0A1214)] flex flex-col justify-center items-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md bg-white rounded-md border border-[var(--color-steel-200)] shadow-2xl p-6 sm:p-8 space-y-6">
        {/* Header with Brand Mark */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xs bg-[var(--color-petrol-700)] text-white font-mono font-bold text-lg flex items-center justify-center mx-auto border border-[var(--color-petrol-600)] shadow-xs">
            WS
          </div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--color-ink-950)]">
            Wrangler Operations Directorate
          </h1>
          <p className="text-xs text-[var(--color-steel-600)] font-mono">
            Authorized Personnel Only · Sialkot & Lahore Operations
          </p>
        </div>

        {/* Security Warning Notice */}
        <div className="p-3 rounded-xs bg-[var(--color-steel-50)] border border-[var(--color-steel-200)] text-[11px] text-[var(--color-steel-600)] flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-[var(--color-petrol-700)] shrink-0 mt-0.5" />
          <span>
            Access to this portal is restricted to authorized hospital supply coordinators and production managers. All sessions are logged in the immutable audit trail.
          </span>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div
            role="alert"
            className="p-3 rounded-xs bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div className="space-y-1">
            <label
              htmlFor="staff-email"
              className="block text-xs font-mono font-medium text-[var(--color-steel-700)] uppercase"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--color-steel-400)] absolute left-3 top-3 pointer-events-none" />
              <input
                id="staff-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@wranglersurgical.com"
                required
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xs border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] focus:outline-hidden font-sans"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label
              htmlFor="staff-password"
              className="block text-xs font-mono font-medium text-[var(--color-steel-700)] uppercase"
            >
              Password / Access Key
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--color-steel-400)] absolute left-3 top-3 pointer-events-none" />
              <input
                id="staff-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xs border border-[var(--color-steel-300)] focus:border-[var(--color-petrol-600)] focus:outline-hidden font-sans"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xs text-xs font-mono font-semibold bg-[var(--color-petrol-600)] text-white hover:bg-[var(--color-petrol-700)] transition-colors shadow-2xs cursor-pointer disabled:opacity-50"
          >
            <span>{isLoading ? "Authenticating..." : "Enter Operations Console"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        {/* Quick Dev Preset Helper */}
        <div className="pt-2 border-t border-[var(--color-steel-100)] text-center">
          <button
            type="button"
            onClick={() => {
              setEmail("wranglerinstruments35@gmail.com");
              setPassword("Wrangler!@#$%^&*()35");
            }}
            className="text-[11px] font-mono text-[var(--color-petrol-700)] hover:underline cursor-pointer"
          >
            Fill Super Admin Demo Credentials (Wrangler Instruments Admin)
          </button>
        </div>
      </div>
    </div>
  );
}
