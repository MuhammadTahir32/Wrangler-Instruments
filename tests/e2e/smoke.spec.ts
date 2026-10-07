import { test, expect } from "@playwright/test";

test.describe("E2E Smoke Suite", () => {
  test("Home page loads successfully with calibrated brand elements", async ({ page }) => {
    await page.goto("/");

    // Verify page title
    await expect(page).toHaveTitle(/Precision Surgical Instruments/i);

    // Verify main hero headline is visible
    const heroHeading = page.getByRole("heading", { level: 1 });
    await expect(heroHeading).toBeVisible();
    await expect(heroHeading).toContainText(/Precision Instruments, Forged for Global Surgery/i);

    // Verify primary action buttons exist
    const rfqButton = page.getByRole("link", { name: /Request a Quotation/i });
    await expect(rfqButton).toBeVisible();
    await expect(rfqButton).toHaveAttribute("href", "/quote");

    const catalogButton = page.getByRole("link", { name: /Explore 28 Clinical Categories/i });
    await expect(catalogButton).toBeVisible();
    await expect(catalogButton).toHaveAttribute("href", "/products");
  });
});
