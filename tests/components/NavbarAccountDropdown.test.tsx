/**
 * Navbar Account Dropdown Component Tests
 * Tests: Trigger toggle, 3 menu items (My Orders, Admin Panel, Login), outside click, Escape key
 */

import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Navbar } from "@/components/layout/Navbar";

describe("Navbar Account Dropdown (Task 4)", () => {
  it("renders the account trigger button with correct accessibility attributes", () => {
    render(<Navbar />);

    const accountBtn = screen.getByRole("button", {
      name: /Customer Account and Portals Menu/i,
    });
    expect(accountBtn).toBeInTheDocument();
    expect(accountBtn).toHaveAttribute("aria-expanded", "false");
    expect(accountBtn).toHaveAttribute("aria-haspopup", "menu");
  });

  it("opens the dropdown menu on click and displays My Orders, Admin Panel, and Login", () => {
    render(<Navbar />);

    const accountBtn = screen.getByRole("button", {
      name: /Customer Account and Portals Menu/i,
    });

    // Click to open
    fireEvent.click(accountBtn);
    expect(accountBtn).toHaveAttribute("aria-expanded", "true");

    const menu = screen.getByTestId("account-dropdown-menu");
    expect(menu).toBeInTheDocument();

    // Verify 1. My Orders -> /account
    const ordersLink = screen.getByRole("menuitem", { name: /My Orders/i });
    expect(ordersLink).toBeInTheDocument();
    expect(ordersLink).toHaveAttribute("href", "/account");

    // Verify 2. Admin Panel -> /admin
    const adminLink = screen.getByRole("menuitem", { name: /Admin Panel/i });
    expect(adminLink).toBeInTheDocument();
    expect(adminLink).toHaveAttribute("href", "/admin");

    // Verify 3. Login -> /login
    const loginLink = screen.getByRole("menuitem", { name: /Login/i });
    expect(loginLink).toBeInTheDocument();
    expect(loginLink).toHaveAttribute("href", "/login");
  });

  it("closes the dropdown when clicking outside", () => {
    render(
      <div>
        <div data-testid="outside-element">Outside</div>
        <Navbar />
      </div>
    );

    const accountBtn = screen.getByRole("button", {
      name: /Customer Account and Portals Menu/i,
    });

    // Open dropdown
    fireEvent.click(accountBtn);
    expect(screen.getByTestId("account-dropdown-menu")).toBeInTheDocument();

    // Click outside
    fireEvent.mouseDown(screen.getByTestId("outside-element"));
    expect(screen.queryByTestId("account-dropdown-menu")).not.toBeInTheDocument();
  });

  it("closes the dropdown when pressing Escape", () => {
    render(<Navbar />);

    const accountBtn = screen.getByRole("button", {
      name: /Customer Account and Portals Menu/i,
    });

    // Open dropdown
    fireEvent.click(accountBtn);
    expect(screen.getByTestId("account-dropdown-menu")).toBeInTheDocument();

    // Press Escape
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByTestId("account-dropdown-menu")).not.toBeInTheDocument();
  });

  it("closes the dropdown when clicking an item", () => {
    render(<Navbar />);

    const accountBtn = screen.getByRole("button", {
      name: /Customer Account and Portals Menu/i,
    });

    // Open dropdown
    fireEvent.click(accountBtn);
    expect(screen.getByTestId("account-dropdown-menu")).toBeInTheDocument();

    // Click My Orders
    const ordersLink = screen.getByRole("menuitem", { name: /My Orders/i });
    fireEvent.click(ordersLink);
    expect(screen.queryByTestId("account-dropdown-menu")).not.toBeInTheDocument();
  });
});
