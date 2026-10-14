import { test, expect } from "@playwright/test";

/**
 * E2E Suite: Admin Product Catalog & Dossier Editor CRUD
 * Matches 04-ROADMAP.md §P9-02 and 01-PRD.md §11
 * Parent Specification: All docs/FUNCTIONAL-TEST-PLANS.md §Domain 3 & 4
 */
test.describe("E2E Suite: Admin Product Catalog & Editor", () => {
  test("Loads master surgical instruments table with compact rows and metrics", async ({
    page,
  }) => {
    await page.goto("/admin/products");
    await page.waitForLoadState("domcontentloaded");

    // Verify Catalog Heading
    const catalogHeading = page.getByRole("heading", {
      name: /Surgical Instruments Catalog/i,
    });
    await expect(catalogHeading).toBeVisible();

    // Verify "Draft New Instrument" action button
    const newBtn = page.getByTestId("admin-add-product-btn");
    await expect(newBtn).toBeVisible();

    // Verify data-table has rows
    const tableRows = page.locator("tbody tr");
    await expect(tableRows.first()).toBeVisible();

    // Verify quick search input
    const searchInput = page.getByPlaceholder(/Filter/i);
    if (await searchInput.isVisible()) {
      await searchInput.fill("Scissors");
      await expect(page.locator("tbody")).toContainText(/Scissors/i);
    }
  });

  test("Opens product editor, navigates through dossier tabs, and saves updates", async ({
    page,
  }) => {
    // Navigate directly to edit first instrument (or via table link)
    await page.goto("/admin/products");
    await page.waitForLoadState("domcontentloaded");

    // Click on the first instrument link in the table
    const firstProductLink = page.locator("tbody tr td a").first();
    await expect(firstProductLink).toBeVisible();
    await firstProductLink.click();

    // Verify on editor page (URL contains id=)
    await expect(page).toHaveURL(/admin\/products\?id=/);

    // Verify Tab 1: General & Classification is visible
    await expect(page.getByText(/Instrument Identification & Nomenclature/i)).toBeVisible();

    // Verify official title input is present
    const titleInput = page.locator("#product-name");
    await expect(titleInput).toBeVisible();
    const originalTitle = await titleInput.inputValue();

    // Switch to Tab 2: Technical & Metallurgy
    const metallurgyTab = page.getByTestId("editor-tab-metallurgy");
    await expect(metallurgyTab).toBeVisible();
    await metallurgyTab.dispatchEvent("click");

    // Verify metallurgy fields
    await expect(page.getByText(/Metallurgical Composition & Surface Hardness/i)).toBeVisible();

    // Switch to Tab 3: Variants & Stock
    const stockTab = page.getByTestId("editor-tab-inventory");
    await expect(stockTab).toBeVisible();
    await stockTab.dispatchEvent("click");
    await expect(page.getByText(/Warehouse Stock Ledger & Allocation/i)).toBeVisible();

    // Switch to Tab 6: Search Optimization
    const seoTab = page.getByTestId("editor-tab-seo");
    await expect(seoTab).toBeVisible();
    await seoTab.dispatchEvent("click");
    await expect(page.getByText(/Google SERP Snippet Preview Simulator/i)).toBeVisible();

    // Switch back to Tab 1: General
    const generalTab = page.getByTestId("editor-tab-general");
    await generalTab.dispatchEvent("click");

    // Modify instrument title
    await titleInput.fill(`${originalTitle} (Validated)`);

    // Verify dirty state indicator shows "Unsaved edits"
    const dirtyIndicator = page.getByTestId("dirty-state-indicator");
    await expect(dirtyIndicator).toBeVisible();

    // Click Save Instrument
    const saveBtn = page.getByTestId("editor-save-btn");
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();

    // Verify save notification toast
    await expect(
      page.getByText(/successfully updated/i).first()
    ).toBeVisible({ timeout: 5000 });
  });
});
