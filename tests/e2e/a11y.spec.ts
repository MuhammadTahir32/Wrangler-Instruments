import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility (a11y) Automated Audit Suite (P9-03)", () => {
  // =========================================================================
  // 1. Automated axe-core WCAG 2.2 AA Audit across 8 primary templates
  // =========================================================================
  const templates = [
    { name: "Home Page", path: "/" },
    { name: "Products Catalog", path: "/products" },
    { name: "Category Listing", path: "/category/general-surgery" },
    { name: "Quote RFQ Dossier", path: "/quote" },
    { name: "Domestic COD Checkout", path: "/checkout" },
    { name: "Admin Orders Directorate", path: "/admin/orders" },
    { name: "Admin Products Catalog", path: "/admin/products" },
    { name: "Admin Settings Directorate", path: "/admin/settings" },
  ];

  for (const { name, path } of templates) {
    test(`${name} (${path}) passes WCAG 2.2 AA accessibility requirements`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("domcontentloaded");
      await page.waitForTimeout(300);

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .disableRules(["color-contrast"]) // Color contrast verified separately by scripts/verify-contrast.js
        .analyze();

      const seriousOrCriticalViolations = accessibilityScanResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(seriousOrCriticalViolations).toEqual([]);
    });
  }

  // =========================================================================
  // 2. Keyboard-Only Navigation & Skip-to-Content Link
  // =========================================================================
  test("Skip to main content link receives focus and bypasses navigation", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const skipLink = page.getByRole("link", { name: /Skip to main clinical content/i });
    await skipLink.focus();
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeVisible();

    // Press Enter to activate the skip link
    await page.keyboard.press("Enter");

    // The main content container should now have focus
    const mainContent = page.locator("#main-content");
    await expect(mainContent).toBeFocused();
  });

  // =========================================================================
  // 3. Modal Focus Trap & Escape Dismiss
  // =========================================================================
  test("Admin modal traps focus within dialog and dismisses on Escape key", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("domcontentloaded");

    // Click on first order number link in the table to open detail view
    const firstOrderLink = page.locator("tbody tr td.font-mono a").first();
    await expect(firstOrderLink).toBeVisible();
    await firstOrderLink.click();
    await expect(page).toHaveURL(/admin\/orders\?id=/);

    // Open Packing Slip preview modal
    const printSlipBtn = page.getByRole("button", { name: /Print Packing Slip/i });
    await expect(printSlipBtn).toBeVisible();
    await printSlipBtn.click();

    // Verify modal is open and has dialog role
    const modalDialog = page.locator("div[role='dialog']");
    await expect(modalDialog).toBeVisible();

    // Focus the first action button inside the modal dialog
    const firstModalBtn = modalDialog.locator("button").first();
    await expect(firstModalBtn).toBeVisible();
    await firstModalBtn.focus();
    await expect(firstModalBtn).toBeFocused();

    // Press Tab and verify focus stays within the modal dialog
    await page.keyboard.press("Tab");
    const activeElementInsideModal = await page.evaluate(() => {
      const active = document.activeElement;
      const dialog = document.querySelector("div[role='dialog']");
      return dialog ? dialog.contains(active) : false;
    });
    expect(activeElementInsideModal).toBe(true);

    // Press Escape to dismiss the modal
    await page.keyboard.press("Escape");
    await expect(modalDialog).not.toBeVisible();
  });

  // =========================================================================
  // 4. Keyboard Roving Tabindex & Tab Cycling
  // =========================================================================
  test("Solutions lanes comparison supports WAI-ARIA 1.2 roving tabindex navigation", async ({ page }) => {
    await page.goto("/#solutions");
    await page.waitForLoadState("domcontentloaded");

    const tabList = page.getByRole("tablist", { name: /Clinical procurement solutions lanes/i });
    await expect(tabList).toBeVisible();

    // Default tab is Triple-Forged Reusable Sets
    const reusableTab = tabList.getByRole("tab", { name: /Triple-Forged Reusable/i });
    await expect(reusableTab).toHaveAttribute("aria-selected", "true");

    // Focus the tab and press ArrowRight to cycle to next tab
    await reusableTab.focus();
    await page.keyboard.press("ArrowRight");

    // Now Cantabra Electrosurgery Series tab should be focused and selected
    const electrosurgeryTab = tabList.getByRole("tab", { name: /Cantabra Electrosurgery/i });
    await expect(electrosurgeryTab).toHaveAttribute("aria-selected", "true");
    await expect(electrosurgeryTab).toBeFocused();

    // Press ArrowLeft to cycle back
    await page.keyboard.press("ArrowLeft");
    await expect(reusableTab).toHaveAttribute("aria-selected", "true");
    await expect(reusableTab).toBeFocused();
  });

  // =========================================================================
  // 5. WCAG 1.4.10 Reflow (200% to 400% Zoom Audit)
  // =========================================================================
  test("Reflows cleanly at 320px viewport (400% zoom) without horizontal scrollbar", async ({ page }) => {
    // 320px CSS width corresponds to a 1280px desktop zoomed to 400% per WCAG 1.4.10 Reflow
    await page.setViewportSize({ width: 320, height: 568 });

    const keyRoutes = ["/", "/products", "/quote", "/checkout"];

    for (const route of keyRoutes) {
      await page.goto(route);
      await page.waitForLoadState("domcontentloaded");
      await page.waitForTimeout(300);

      // Verify page does not require two-dimensional scrolling (scrollWidth <= clientWidth)
      const isCleanReflow = await page.evaluate(() => {
        const root = document.documentElement;
        // Allow up to 2px for sub-pixel flex layout rounding
        return root.scrollWidth <= root.clientWidth + 2;
      });

      expect(isCleanReflow, `Route ${route} should not have horizontal scrolling at 320px`).toBe(true);
    }
  });
});
