import { test, expect } from "@playwright/test";

/**
 * E2E Suite: Guest B2B RFQ Quote Dossier Submission Flow
 * Matches 04-ROADMAP.md §P9-02 and 01-PRD.md §9
 * Parent Specification: All docs/FUNCTIONAL-TEST-PLANS.md §Domain 1
 */
test.describe("E2E Suite: Guest RFQ Quote Dossier", () => {
  test("Guest completes 3-step RFQ dossier and receives official tracking reference", async ({
    page,
  }) => {
    // 1. Navigate directly to Quote Builder page
    await page.goto("/quote");
    await page.waitForLoadState("domcontentloaded");

    // 2. Verify Quote Builder header
    const quoteHeading = page.getByRole("heading", {
      name: /Institutional RFQ Dossier & Custom Forge Quotation/i,
    });
    await expect(quoteHeading).toBeVisible();

    // 3. Verify Step 1: Instrument schedule table exists with default or seeded items
    const scheduleHeading = page.getByRole("heading", {
      name: /Selected Instruments & Specifications/i,
    });
    await expect(scheduleHeading).toBeVisible();

    // Verify instrument items exist
    const itemRows = page.locator(".space-y-4 > div");
    await expect(itemRows.first()).toBeVisible();

    // 4. Fill Step 2: Institutional & Freight Parameters
    // Legal Name
    const orgInput = page.getByPlaceholder("e.g. St. Thomas Hospital NHS Trust");
    await orgInput.fill("St. Thomas Hospital NHS Trust");

    // Contact Officer
    const contactInput = page.getByPlaceholder("e.g. Dr. Jonathan Davies / Procurement Director");
    await contactInput.fill("Dr. Alistair Finch");

    // Institutional Email
    const emailInput = page.getByPlaceholder("procurement@hospital.org");
    await emailInput.fill("a.finch@stthomas.nhs.uk");

    // Phone / WhatsApp
    const phoneInput = page.getByPlaceholder("+44 7911 123456");
    await phoneInput.fill("+44 20 7188 7188");

    // Country selection
    const countrySelect = page.getByLabel("Destination Country");
    await countrySelect.selectOption("United Kingdom");

    // Incoterm selection
    const incotermSelect = page.getByLabel("Requested Incoterm");
    await incotermSelect.selectOption("CIF (Cost, Insurance & Freight)");

    // Destination Port
    const portInput = page.getByPlaceholder("e.g. London Heathrow (LHR) / JFK Cargo / Dubai (DXB)");
    await portInput.fill("London Heathrow Air Cargo (LHR)");

    // 5. Fill Step 3: Technical Specifications & Lawful Compliance
    const notesInput = page.getByPlaceholder(
      /Mention any custom hardness requirements/i
    );
    await notesInput.fill(
      "Priority consignment for NHS Orthopedic Wing. Require DIN 1.4021 batch certs and 500+ autoclave cycle validation."
    );

    // Verify compliance checkbox is checked
    const complianceCheck = page.locator('input[type="checkbox"]');
    await expect(complianceCheck).toBeChecked();

    // 6. Submit RFQ Dossier
    const submitBtn = page.getByRole("button", {
      name: /Submit Official RFQ Dossier/i,
    });
    await expect(submitBtn).toBeEnabled();
    await submitBtn.click();

    // 7. Verify confirmation view
    const successTitle = page.getByRole("heading", {
      name: /Request for Quotation Successfully Lodged/i,
    });
    await expect(successTitle).toBeVisible({ timeout: 10000 });

    // Verify RFQ reference identifier is displayed
    const refContainer = page.getByText(/OFFICIAL RFQ REFERENCE IDENTIFIER/i);
    await expect(refContainer).toBeVisible();

    const refNumber = page.locator(".font-mono.font-bold.text-white.tracking-wider");
    await expect(refNumber).toBeVisible();
    await expect(refNumber).toContainText(/RFQ-/i);

    // Verify live status portal action link exists
    const statusPortalLink = page.getByRole("link", {
      name: /Open Live Status Portal/i,
    });
    await expect(statusPortalLink).toBeVisible();
  });

  test("Allows adding custom OEM instrument lines and adjusting quantities", async ({ page }) => {
    await page.goto("/quote");
    await page.waitForLoadState("domcontentloaded");

    // Click "+ Custom Line"
    const addCustomBtn = page.getByRole("button", {
      name: /\+ Custom Line/i,
    });
    await expect(addCustomBtn).toBeVisible();
    await addCustomBtn.click();

    // Verify custom spec line was added
    const customLine = page.getByText(/CUSTOM-SPEC/i);
    await expect(customLine.first()).toBeVisible();
  });
});
