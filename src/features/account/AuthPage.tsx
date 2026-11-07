/**
 * Customer Authentication Page (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 *
 * Provides institutional login, clinic registration, and passwordless magic link access.
 */

import React, { useState } from "react";
import { Lock, Mail, User, Building, Phone, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";
import type { AuthMode } from "./types";
import { signInCustomer, signUpCustomer, requestCustomerMagicLink } from "./auth-store";
import { sanitizeRedirectUrl } from "@/lib/url-validation";

interface AuthPageProps {
  initialMode?: AuthMode;
  redirectUrl?: string;
  onSuccess?: () => void;
}

export function AuthPage({
  initialMode = "login",
  redirectUrl = "/account",
  onSuccess,
}: AuthPageProps): React.JSX.Element {
  const safeRedirectUrl = sanitizeRedirectUrl(redirectUrl);
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await signInCustomer({ email, password });
      if (result.success) {
        if (onSuccess) {
          onSuccess();
        } else if (typeof window !== "undefined") {
          window.location.href = safeRedirectUrl;
        }
      } else {
        setErrorMessage(result.error || "Authentication failed. Please verify credentials.");
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to sign in");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = await signUpCustomer({
        email,
        password,
        full_name: fullName,
        company_name: companyName,
        phone,
      });

      if (result.success) {
        if (onSuccess) {
          onSuccess();
        } else if (typeof window !== "undefined") {
          window.location.href = safeRedirectUrl;
        }
      } else {
        setErrorMessage(result.error || "Registration failed.");
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to register account");
    } finally {
      setIsLoading(false);
    }
  };

  const handleMagicLink = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);

    try {
      const result = await requestCustomerMagicLink(email);
      if (result.success) {
        setSuccessMessage(result.message);
      } else {
        setErrorMessage(result.message);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to request magic link");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--color-steel-100)] border border-[var(--border-subtle)] text-[11px] font-mono font-semibold uppercase text-[var(--color-petrol-700)] mb-3">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--color-petrol-600)]" />
          Clinical Procurement Portal
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          {mode === "login" && "Sign In to Your Account"}
          {mode === "register" && "Register Institutional Account"}
          {mode === "magic-link" && "Passwordless Magic Link"}
        </h1>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          {mode === "login" && "Access saved surgical instrument schedules, COD tracking, and RFQ dossiers."}
          {mode === "register" && "Create an institutional profile for tax-exempt invoicing and verified dispatch."}
          {mode === "magic-link" && "Receive an instant sign-in link via verified institutional email."}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="flex border-b border-[var(--border-default)] mb-6" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`flex-1 pb-2.5 text-xs font-semibold tracking-wide uppercase transition-colors border-b-2 -mb-px ${
            mode === "login"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => {
            setMode("register");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`flex-1 pb-2.5 text-xs font-semibold tracking-wide uppercase transition-colors border-b-2 -mb-px ${
            mode === "register"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Register
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "magic-link"}
          onClick={() => {
            setMode("magic-link");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`flex-1 pb-2.5 text-xs font-semibold tracking-wide uppercase transition-colors border-b-2 -mb-px ${
            mode === "magic-link"
              ? "border-[var(--color-petrol-600)] text-[var(--color-petrol-700)]"
              : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Magic Link
        </button>
      </div>

      {/* Error & Success Messages */}
      {errorMessage && (
        <div
          role="alert"
          className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-xs text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mb-4 p-3 rounded bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Form A: Sign In */}
      {mode === "login" && (
        <form onSubmit={handleSignIn} className="space-y-4">
          <div>
            <label
              htmlFor="signin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="surgeon@hospital.org"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label
                htmlFor="signin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setMode("magic-link")}
                className="text-xs text-[var(--color-petrol-600)] hover:underline"
              >
                Forgot or no password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="signin-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            {isLoading ? "Authenticating..." : "Sign In to Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Form B: Register */}
      {mode === "register" && (
        <form onSubmit={handleSignUp} className="space-y-4">
          <div>
            <label
              htmlFor="reg-name"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
            >
              Practitioner / Officer Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Dr. Hamza Malik"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-company"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
            >
              Hospital, Clinic or Institution
            </label>
            <div className="relative">
              <Building className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Lahore Orthopaedic Hospital"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="reg-email"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
              >
                Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="surgeon@hospital.org"
                  className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
              >
                Mobile / WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="reg-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0300-1234567"
                  className="w-full pl-9 pr-3 py-2 text-sm font-mono bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="reg-password"
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create secure password (optional)"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            {isLoading ? "Creating Profile..." : "Register Clinical Account"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Form C: Magic Link */}
      {mode === "magic-link" && (
        <form onSubmit={handleMagicLink} className="space-y-4">
          <div>
            <label
              htmlFor="magic-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1"
            >
              Institutional Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="magic-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="surgeon@hospital.org"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[var(--border-default)] rounded focus:outline-none focus:border-[var(--color-petrol-600)] focus:ring-1 focus:ring-[var(--color-petrol-600)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded bg-[var(--color-petrol-600)] hover:bg-[var(--color-petrol-700)] text-white text-xs font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
          >
            {isLoading ? "Dispatching..." : "Send Secure Magic Link"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      )}

      {/* Guest Procurement Assurance */}
      <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] text-center">
        <p className="text-xs text-[var(--text-muted)] leading-relaxed">
          <strong>Guest Procurement is First-Class:</strong> You do not need an account to place domestic Cash on Delivery orders or submit Export RFQ dossiers.
        </p>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs font-semibold">
          <a href="/products" className="text-[var(--color-petrol-600)] hover:underline">
            ← Browse Surgical Catalog
          </a>
          <span className="text-[var(--border-default)]">·</span>
          <a href="/quote" className="text-[var(--color-petrol-600)] hover:underline">
            Request Custom Quote
          </a>
        </div>
      </div>
    </div>
  );
}
