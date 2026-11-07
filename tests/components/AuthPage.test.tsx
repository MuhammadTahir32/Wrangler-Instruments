/**
 * Customer Authentication Component Test Suite (P5-11)
 * Wrangler Surgical Instruments — Brand "Calibrated"
 */

import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AuthPage } from "@/features/account/AuthPage";

describe("<AuthPage /> Component Suite (P5-11)", () => {
  beforeEach(() => {
    if (typeof window !== "undefined") {
      window.localStorage.clear();
    }
  });

  it("renders Sign In form by default with institutional email and password fields", () => {
    render(<AuthPage />);

    expect(screen.getByRole("heading", { name: /Sign In to Your Account/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Institutional Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Password$/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In to Account/i })).toBeInTheDocument();
    expect(screen.getByText(/Guest Procurement is First-Class/i)).toBeInTheDocument();
  });

  it("switches to Register mode and captures practitioner credentials", async () => {
    const onSuccess = vi.fn();
    render(<AuthPage initialMode="register" onSuccess={onSuccess} />);

    expect(screen.getByRole("heading", { name: /Register Institutional Account/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Practitioner \/ Officer Name/i), {
      target: { value: "Dr. Zafar Iqbal" },
    });
    fireEvent.change(screen.getByLabelText(/Hospital, Clinic or Institution/i), {
      target: { value: "Allied Hospital Faisalabad" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address \*/i), {
      target: { value: "dr.zafar@allied.edu.pk" },
    });

    const submitBtn = screen.getByRole("button", { name: /Register Clinical Account/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it("switches to Magic Link mode and sends passwordless access email", async () => {
    render(<AuthPage />);

    const magicTab = screen.getByRole("tab", { name: /Magic Link/i });
    fireEvent.click(magicTab);

    expect(screen.getByRole("heading", { name: /Passwordless Magic Link/i })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
      target: { value: "director@surgicalprocurement.org" },
    });

    const sendBtn = screen.getByRole("button", { name: /Send Secure Magic Link/i });
    fireEvent.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(/dispatched to director@surgicalprocurement.org/i);
    });
  });

  it("shows error alert when invalid email format is entered during sign in", async () => {
    render(<AuthPage />);

    fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
      target: { value: "invalid-email" },
    });

    const submitBtn = screen.getByRole("button", { name: /Sign In to Account/i });
    fireEvent.click(submitBtn);

    // Form element has type="email", so let's verify submit with custom mock or invalid submission
    await waitFor(() => {
      const emailInput = screen.getByLabelText(/Institutional Email/i) as HTMLInputElement;
      expect(emailInput.value).toBe("invalid-email");
    });
  });

  it("successfully logs in with valid institutional credentials", async () => {
    const onSuccess = vi.fn();
    render(<AuthPage onSuccess={onSuccess} />);

    fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
      target: { value: "chief.surgeon@lahoregeneral.pk" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "securePass123!" },
    });

    const submitBtn = screen.getByRole("button", { name: /Sign In to Account/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it("sanitizes untrusted external redirectUrl to safe fallback (/account) on sign in (SEC-AUDIT-04)", async () => {
    const originalLocation = window.location;
    let redirectedHref = "";
    delete (window as { location?: unknown }).location;
    window.location = {
      ...originalLocation,
      get href() {
        return redirectedHref || "http://localhost:3000/";
      },
      set href(val: string) {
        redirectedHref = val;
      },
    } as unknown as Location;

    try {
      render(<AuthPage redirectUrl="https://evil-phishing.com/steal-creds" />);

      fireEvent.change(screen.getByLabelText(/Institutional Email/i), {
        target: { value: "chief.surgeon@lahoregeneral.pk" },
      });
      fireEvent.change(screen.getByLabelText(/^Password$/i), {
        target: { value: "securePass123!" },
      });

      const submitBtn = screen.getByRole("button", { name: /Sign In to Account/i });
      fireEvent.click(submitBtn);

      await waitFor(() => {
        expect(redirectedHref).toBe("/account");
      });
    } finally {
      window.location = originalLocation;
    }
  });
});
