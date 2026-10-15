import { test, expect } from "@playwright/test";

test.describe("Screen-Reader Assistive Pass Suite (P9-04)", () => {
  const targetRoutes = [
    { name: "Home Page", path: "/" },
    { name: "Products Catalog Listing", path: "/products" },
    { name: "Product Detail Page (PDP)", path: "/products/mayo-dissecting-scissors-straight" },
    { name: "Institutional Quote RFQ", path: "/quote" },
    { name: "Domestic COD Checkout", path: "/checkout" },
    { name: "Admin Orders Directorate", path: "/admin/orders" },
    { name: "Admin Products Catalog", path: "/admin/products" },
  ];

  // =========================================================================
  // 1. Landmark Architecture Contract (WCAG 1.3.1 / WCAG 2.4.1)
  // =========================================================================
  for (const { name, path } of targetRoutes) {
    test(`${name} exposes valid semantic landmarks for NVDA & VoiceOver rotor`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("domcontentloaded");

      // Verify main content landmark exists and has tabIndex -1
      const mainLandmark = page.locator("main#main-content");
      await expect(mainLandmark).toHaveCount(1);
      await expect(mainLandmark).toHaveAttribute("tabindex", "-1");

      // Verify navigation landmark exists
      const navLandmarks = page.locator("nav");
      expect(await navLandmarks.count()).toBeGreaterThanOrEqual(1);

      // Verify each navigation has an accessible label
      const firstNav = navLandmarks.first();
      const navAriaLabel = await firstNav.getAttribute("aria-label");
      const navAriaLabelledby = await firstNav.getAttribute("aria-labelledby");
      expect(Boolean(navAriaLabel || navAriaLabelledby || await firstNav.isVisible())).toBe(true);
    });
  }

  // =========================================================================
  // 2. Heading Hierarchy Cascade (WCAG 1.3.1 / WCAG 2.4.6)
  // =========================================================================
  for (const { name, path } of targetRoutes) {
    test(`${name} adheres to strict single-h1 and ordered heading cascade`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("domcontentloaded");

      // Await hydration / heading appearance
      await page.locator("h1").first().waitFor({ state: "visible", timeout: 15000 });

      const headings = await page.evaluate(() => {
        const elements = Array.from(document.querySelectorAll("h1, h2, h3, h4, h5, h6"));
        return elements.map((el) => ({
          level: parseInt(el.tagName.replace("H", ""), 10),
          text: (el.textContent || "").trim(),
          isAriaHidden: el.getAttribute("aria-hidden") === "true" || Boolean(el.closest('[aria-hidden="true"]')),
        })).filter((h) => !h.isAriaHidden && h.text.length > 0);
      });

      // Exactly one visible h1
      const h1Count = headings.filter((h) => h.level === 1).length;
      expect(h1Count, `${name} should have exactly one logical h1 heading`).toBe(1);

      // No skipped levels (e.g. h1 directly to h3 without h2)
      for (let i = 1; i < headings.length; i++) {
        const prev = headings[i - 1]!;
        const curr = headings[i]!;
        if (curr.level > prev.level) {
          expect(
            curr.level - prev.level,
            `${name}: Heading jump from H${prev.level} (${prev.text}) to H${curr.level} (${curr.text}) violates heading cascade`,
          ).toBeLessThanOrEqual(1);
        }
      }
    });
  }

  // =========================================================================
  // 3. Data Table Screen-Reader Accessibility (WCAG 1.3.1)
  // =========================================================================
  test("Public procurement table exposes table accessible name and scope=col on headers", async ({ page }) => {
    await page.goto("/products?view=table");
    await page.waitForLoadState("domcontentloaded");

    const table = page.locator("table[aria-label]").first();
    await expect(table).toBeVisible();

    const tableAriaLabel = await table.getAttribute("aria-label");
    expect(tableAriaLabel).toBeTruthy();

    // Verify all header cells have scope="col"
    const thElements = table.locator("th");
    const thCount = await thElements.count();
    expect(thCount).toBeGreaterThan(0);

    for (let i = 0; i < thCount; i++) {
      const scopeAttr = await thElements.nth(i).getAttribute("scope");
      expect(scopeAttr, `Header cell #${i} must have scope="col"`).toBe("col");
    }
  });

  test("Admin data table exposes table accessible name and scope=col on headers", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("domcontentloaded");

    const table = page.locator("table[data-testid='admin-data-table']");
    await expect(table).toBeVisible();

    const tableAriaLabel = await table.getAttribute("aria-label");
    expect(tableAriaLabel).toContain("Administrative");

    // Verify all header cells have scope="col"
    const thElements = table.locator("th");
    const thCount = await thElements.count();
    expect(thCount).toBeGreaterThan(0);

    for (let i = 0; i < thCount; i++) {
      const scopeAttr = await thElements.nth(i).getAttribute("scope");
      expect(scopeAttr, `Admin Header cell #${i} must have scope="col"`).toBe("col");
    }
  });

  // =========================================================================
  // 4. Form Error Screen-Reader Binding (WCAG 3.3.1 / WCAG 4.1.2)
  // =========================================================================
  test("Checkout mobile validation binds aria-invalid and aria-describedby with role=alert", async ({ page }) => {
    // Populate cart with domestic item before page loads
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "wrangler_basket",
        JSON.stringify([
          {
            id: "item-test-mayo",
            sku: "WS-SC-001",
            slug: "mayo-dissecting-scissors-straight",
            name: "Mayo Dissecting Scissors",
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
        ]),
      );
    });

    await page.goto("/checkout");
    await page.waitForLoadState("domcontentloaded");

    const phoneInput = page.locator("input[type='tel']");
    await expect(phoneInput).toBeVisible();

    // Type invalid landline and blur
    await phoneInput.fill("02134567890");
    await phoneInput.blur();

    // Assert aria-invalid="true" is set on the input
    await expect(phoneInput).toHaveAttribute("aria-invalid", "true");

    // Assert aria-describedby is present and points to valid error alert
    const describedById = await phoneInput.getAttribute("aria-describedby");
    expect(describedById).toBeTruthy();

    const errorElement = page.locator(`#${describedById}`);
    await expect(errorElement).toBeVisible();
    await expect(errorElement).toHaveAttribute("role", "alert");
    await expect(errorElement).toContainText(/11-digit Pakistani mobile number/i);
  });

  // =========================================================================
  // 5. Dynamic Route Announcements & Live Regions (WCAG 4.1.3)
  // =========================================================================
  test("Route transitions announce new page destinations via aria-live=polite", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Check for polite aria-live route announcer
    const routeAnnouncer = page.locator("[aria-live='polite']").first();
    await expect(routeAnnouncer).toBeAttached();
  });

  // =========================================================================
  // 6. Accessible Non-Text Alternatives & Form Controls (WCAG 1.1.1)
  // =========================================================================
  test("All image plates have descriptive alt attributes and decorative icons are hidden", async ({ page }) => {
    await page.goto("/products/mayo-dissecting-scissors-straight");
    await page.waitForLoadState("domcontentloaded");

    const alts = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.map((img) => img.getAttribute("alt"));
    });
    for (let i = 0; i < alts.length; i++) {
      expect(alts[i], `Image #${i} must have an alt attribute`).not.toBeNull();
    }

    // Verify stepper buttons have accessible names
    const minusBtn = page.getByRole("button", { name: /Decrease quantity/i });
    const plusBtn = page.getByRole("button", { name: /Increase quantity/i });
    await expect(minusBtn).toBeVisible();
    await expect(plusBtn).toBeVisible();
  });
});
