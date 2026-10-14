import { test, expect } from "@playwright/test";

/**
 * E2E Suite: Domestic Cash on Delivery (COD) Checkout & Validation Gate
 * Matches 04-ROADMAP.md §P9-02 and 01-PRD.md §10
 * Parent Specification: All docs/FUNCTIONAL-TEST-PLANS.md §Domain 2
 */
test.describe("E2E Suite: Domestic COD Checkout", () => {
  test("Displays empty state when basket has no domestic items", async ({ page }) => {
    // Clear any existing basket from storage
    await page.addInitScript(() => {
      window.localStorage.removeItem("wrangler_basket");
    });

    await page.goto("/checkout");
    await page.waitForLoadState("domcontentloaded");

    const emptyTitle = page.getByRole("heading", {
      name: /Your Domestic Order Basket is Empty/i,
    });
    await expect(emptyTitle).toBeVisible();

    const catalogLink = page.getByRole("link", {
      name: /Explore Master Catalog/i,
    });
    await expect(catalogLink).toBeVisible();
    await expect(catalogLink).toHaveAttribute("href", "/products");
  });

  test("Places domestic COD order with zone calculation and receives confirmation", async ({
    page,
  }) => {
    // Seed an eligible item in basket storage before navigation
    await page.addInitScript(() => {
      const sampleItem = [
        {
          id: "item-test-mayo",
          sku: "WS-SC-001",
          slug: "mayo-dissecting-scissors-straight",
          name: "Mayo Dissecting Scissors (Straight 140mm)",
          category_name: "Scissors",
          category_slug: "scissors",
          clinical_grade: "premium_operating_room",
          length_mm: 140,
          quantity: 2,
          moq: 1,
          pack_size: 1,
          price_pkr: 2400,
          price_usd: 18,
          is_cod_eligible: true,
          is_quote_only: false,
          primary_image_url: null,
        },
      ];
      window.localStorage.setItem("wrangler_basket", JSON.stringify(sampleItem));
    });

    await page.goto("/checkout");
    await page.waitForLoadState("domcontentloaded");

    // Verify checkout page title
    const checkoutTitle = page.getByRole("heading", {
      name: /Pakistani Domestic Clinical Checkout/i,
    });
    await expect(checkoutTitle).toBeVisible();

    // Verify subtotal is calculated (2 * 2400 = PKR 4,800)
    await expect(page.getByText(/PKR 4,800/i).first()).toBeVisible();

    // Fill delivery form
    // Full Name
    const nameInput = page.getByPlaceholder(/Dr\. Hamza Malik/i);
    await nameInput.fill("Dr. Bilal Tariq");

    // Pakistani Mobile
    const phoneInput = page.getByPlaceholder(/0300-1234567/i);
    await phoneInput.fill("03001234567");

    // Email
    const emailInput = page.getByPlaceholder(/doctor@clinic\.com\.pk/i);
    await emailInput.fill("dr.bilal@mayohospital.edu.pk");

    // Clinic / Hospital Name
    const clinicInput = page.getByPlaceholder(/Fatima Memorial Hospital/i);
    await clinicInput.fill("Surgical Unit 4, Mayo Hospital");

    // Street Address
    const addressInput = page.getByPlaceholder(/Suite 4B, 2nd Floor/i);
    await addressInput.fill("Surgical Ward, Department of General Surgery, Mayo Hospital, Hospital Road");

    // Postal Code
    const postalInput = page.getByPlaceholder(/54000/i);
    await postalInput.fill("54000");

    // Verify Zone 1 (Major Metros - Lahore) is active
    await expect(page.getByText(/Courier Coverage: Major Metros/i)).toBeVisible();

    // Verify COD Notice is visible
    await expect(
      page.getByText(/DOORSTEP VERIFICATION & CASH PAYMENT NOTICE/i)
    ).toBeVisible();

    // Submit COD Order
    const submitBtn = page.getByRole("button", {
      name: /Confirm COD Order/i,
    });
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    // Verify Order Confirmation Page is rendered
    const confirmationHeading = page.getByRole("heading", {
      name: /Cash on Delivery Order Placed Successfully/i,
    });
    await expect(confirmationHeading).toBeVisible({ timeout: 10000 });

    // Verify order reference contains WR- or OFFICIAL ORDER NUMBER
    await expect(page.getByText(/OFFICIAL ORDER NUMBER/i)).toBeVisible();

    // Verify customer name is displayed on receipt
    await expect(page.getByText(/Dr\. Bilal Tariq/i).first()).toBeVisible();

    // Verify total payable
    await expect(page.getByText(/PKR 5,150/i).first()).toBeVisible();
  });

  test("Rejects invalid mobile numbers before submission", async ({ page }) => {
    // Seed eligible item
    await page.addInitScript(() => {
      const sampleItem = [
        {
          id: "item-test-mayo-2",
          sku: "WS-SC-001",
          slug: "mayo-dissecting-scissors-straight",
          name: "Mayo Dissecting Scissors",
          category_name: "Scissors",
          category_slug: "scissors",
          clinical_grade: "premium_operating_room",
          length_mm: 140,
          quantity: 1,
          moq: 1,
          pack_size: 1,
          price_pkr: 2500,
          price_usd: 18,
          is_cod_eligible: true,
          is_quote_only: false,
          primary_image_url: null,
        },
      ];
      window.localStorage.setItem("wrangler_basket", JSON.stringify(sampleItem));
    });

    await page.goto("/checkout");
    await page.waitForLoadState("domcontentloaded");

    // Fill valid name & address
    await page.getByPlaceholder(/Dr\. Hamza Malik/i).fill("Dr. Usman");
    await page.getByPlaceholder(/Suite 4B, 2nd Floor/i).fill("G-10 Markaz, Islamabad");

    // Fill invalid landline phone (021-3456789)
    const phoneInput = page.getByPlaceholder(/0300-1234567/i);
    await phoneInput.fill("02134567890");

    // Submit form
    const submitBtn = page.getByRole("button", { name: /Confirm COD Order/i });
    await submitBtn.click();

    // Verify error banner is shown
    const errorBanner = page.getByText(/Please enter a valid Pakistani mobile number/i);
    await expect(errorBanner).toBeVisible();
  });
});
