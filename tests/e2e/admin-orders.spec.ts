import { test, expect } from "@playwright/test";

/**
 * E2E Suite: Admin Order Lifecycle, Search & Courier Logistics
 * Matches 04-ROADMAP.md §P9-02 and 01-PRD.md §11
 * Parent Specification: All docs/FUNCTIONAL-TEST-PLANS.md §Domain 3
 */
test.describe("E2E Suite: Admin Orders Directorate", () => {
  test("Loads domestic COD orders data-table with KPI metrics and filters", async ({
    page,
  }) => {
    // Navigate to admin orders list
    await page.goto("/admin/orders");
    await page.waitForLoadState("domcontentloaded");

    // Verify page title
    const headerTitle = page.getByRole("heading", {
      name: /Domestic COD Orders & Dispatch/i,
    });
    await expect(headerTitle).toBeVisible();

    // Verify operational metric cards
    await expect(page.getByText(/Total Domestic Orders/i)).toBeVisible();
    await expect(page.getByText(/COD In Transit/i)).toBeVisible();

    // Verify compact data-table exists with order numbers
    const tableRows = page.locator("tbody tr");
    await expect(tableRows.first()).toBeVisible();

    // Verify search filter input works
    const searchInput = page.getByPlaceholder(/Search by Order/i);
    await expect(searchInput).toBeVisible();

    // Search for an existing hospital or doctor keyword
    await searchInput.fill("Aga Khan");
    // Verify results filter down
    await expect(page.locator("tbody")).toContainText(/Aga Khan/i);

    // Clear search
    await searchInput.fill("");
  });

  test("Navigates to order detail, progresses status, and triggers packing slip", async ({
    page,
  }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("domcontentloaded");

    // Click on first order number link to open detail page
    const firstOrderLink = page.locator("tbody tr td.font-mono a").first();
    await expect(firstOrderLink).toBeVisible();
    const orderNumberText = (await firstOrderLink.textContent())?.trim() || "";
    await firstOrderLink.click();

    // Verify on order detail page
    await expect(page).toHaveURL(/admin\/orders\?id=/);

    // Verify order number heading is visible
    if (orderNumberText) {
      await expect(page.getByRole("heading", { name: orderNumberText })).toBeVisible();
    }

    // Verify Order Logistics Milestone Pipeline is rendered
    await expect(
      page.getByText(/Order Logistics Milestone Pipeline/i)
    ).toBeVisible();

    // Transition status to "Confirmed"
    const statusSelect = page.getByRole("combobox", { name: "Order Status" });
    await expect(statusSelect).toBeVisible();
    await statusSelect.selectOption("confirmed");

    // Verify status changed badge
    await expect(page.getByText(/Confirmed/i).first()).toBeVisible();

    // Open Packing Slip preview modal
    const printSlipBtn = page.getByRole("button", {
      name: /Print Packing Slip/i,
    });
    await expect(printSlipBtn).toBeVisible();
    await printSlipBtn.click();

    // Verify packing slip modal is displayed
    const modalHeading = page.getByText(/Packing Slip & Manifest Preview/i);
    await expect(modalHeading).toBeVisible();

    // Close modal via Escape key
    await page.keyboard.press("Escape");
    await expect(modalHeading).not.toBeVisible();
  });
});
