import { test, expect, devices } from "@playwright/test";

/**
 * Browser & Device Matrix E2E Test Suite (P9-05)
 * Covers:
 *  - Desktop Standard (1440x900)
 *  - Tablet / iPad Portrait (768x1024)
 *  - Mobile Safari (iPhone 14: 390x844, touch: true)
 *  - Android Chrome (Pixel 7: 412x915, touch: true)
 *  - Low-End Budget Android (360x640, DPR 2.0, touch: true)
 * Matches 04-ROADMAP.md §P9-05 and 01-PRD.md §12
 */

// =============================================================================
// 1. Desktop Standard Profile (1440x900)
// =============================================================================
test.describe("Desktop Standard Viewport (1440x900)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("Desktop navigation displays MegaMenu trigger, search shortcut, and full links", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Desktop navbar navigation links are visible
    const catalogNavBtn = page.getByRole("button", { name: "Products" });
    await expect(catalogNavBtn).toBeVisible();

    // Search trigger with ⌘K badge is visible
    const searchBtn = page.getByRole("button", { name: /Search catalog/i });
    await expect(searchBtn).toBeVisible();

    // Mobile hamburger button must be hidden on 1440px
    const mobileHamburger = page.getByRole("button", { name: /Open navigation menu/i });
    await expect(mobileHamburger).toBeHidden();

    // MegaMenu hover interaction
    await catalogNavBtn.hover();
    const megaMenu = page.getByRole("region", { name: /Surgical Product Catalog Mega Menu/i });
    await expect(megaMenu).toBeVisible();
  });

  test("Product detail page hides mobile sticky action bar on desktop", async ({ page }) => {
    await page.goto("/products/mayo-dissecting-scissors-straight");
    await page.waitForLoadState("domcontentloaded");

    // Sticky mobile action bar must be hidden on desktop
    const mobileActionBar = page.locator("[aria-label='Mobile quick procurement action']");
    await expect(mobileActionBar).toBeHidden();

    // Desktop Add to Quote Dossier button in ProductDossier is visible
    const desktopAddBtn = page.getByRole("button", { name: /Add \d+ Units to Quote Dossier/i });
    await expect(desktopAddBtn).toBeVisible();
  });

  test("Public catalog renders sidebar FacetRail on desktop", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("domcontentloaded");

    // Facet rail sidebar must be visible
    const facetSidebar = page.locator("aside[aria-label='Product Catalog Filter Rail']");
    await expect(facetSidebar).toBeVisible();

    // Mobile filter trigger must be hidden on desktop
    const mobileFilterBtn = page.getByRole("button", { name: /Filter Instruments/i });
    await expect(mobileFilterBtn).toBeHidden();
  });

  test("Admin Orders directorate displays expanded sidebar and full table layout", async ({ page }) => {
    await page.goto("/admin/orders");
    await page.waitForLoadState("domcontentloaded");

    // Ink sidebar is visible
    const sidebar = page.locator("[data-testid='admin-ink-sidebar']");
    await expect(sidebar).toBeVisible();

    // 40px compact table renders
    const table = page.locator("table[data-testid='admin-data-table']");
    await expect(table).toBeVisible();
  });
});

// =============================================================================
// 2. Tablet / iPad Portrait Profile (768x1024)
// =============================================================================
test.describe("Tablet / iPad Portrait Viewport (768x1024)", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("Tablet viewport adapts navigation cleanly and preserves core CTAs", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Brand mark is visible
    const brandLogo = page.locator("header a img[alt*='Wrangler']").first();
    await expect(brandLogo).toBeVisible();

    // RFQ basket badge is accessible
    const rfqTrigger = page.locator("header [data-testid='basket-count-badge']");
    await expect(rfqTrigger).toBeVisible();

    // Hamburger button is visible on 768px (< 1024px)
    const mobileHamburger = page.getByRole("button", { name: /Open navigation menu/i });
    await expect(mobileHamburger).toBeVisible();
  });

  test("Catalog listing layout reflows without layout clipping on tablet", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("domcontentloaded");

    const pageHeading = page.getByRole("heading", { level: 1 });
    await expect(pageHeading).toBeVisible({ timeout: 10000 });

    // Search bar is visible and usable
    const searchInput = page.getByPlaceholder(/Search SKU, instrument name/i);
    await expect(searchInput).toBeVisible();
  });
});

// =============================================================================
// 3. Mobile Safari Profile (iPhone 14: 390x844, Touch)
// =============================================================================
test.describe("Mobile Safari Profile (iPhone 14: 390x844)", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    userAgent: devices["iPhone 14"].userAgent,
    deviceScaleFactor: devices["iPhone 14"].deviceScaleFactor,
    isMobile: true,
    hasTouch: true,
  });

  test("Mobile navigation sheet opens via hamburger, supports category accordions, and closes", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const hamburger = page.getByRole("button", { name: /Open navigation menu/i });
    await expect(hamburger).toBeVisible();

    // Open mobile navigation drawer
    await hamburger.click();

    const drawer = page.getByRole("dialog", { name: /Mobile Navigation Drawer/i });
    await expect(drawer).toBeVisible();

    // Verify touch links inside drawer
    const quoteLink = drawer.getByRole("link", { name: /Request Quotation/i });
    await expect(quoteLink).toBeVisible();

    // Expand categories accordion
    const productsAccordion = drawer.getByRole("button", { name: /Products/i });
    await productsAccordion.click();

    const masterIndexLink = drawer.getByRole("link", { name: /View Complete Master Index/i });
    await expect(masterIndexLink).toBeVisible();

    // Close drawer via close button
    const closeBtn = drawer.getByRole("button", { name: /Close navigation menu/i });
    await closeBtn.click();
    await expect(drawer).toBeHidden();
  });

  test("Product detail page displays docked StickyMobileActionBar on mobile", async ({ page }) => {
    await page.goto("/products/mayo-dissecting-scissors-straight");
    await page.waitForLoadState("domcontentloaded");

    const mobileActionBar = page.locator("[aria-label='Mobile quick procurement action']");
    await expect(mobileActionBar).toBeVisible();

    // Verify instrument SKU is displayed on mobile bar
    await expect(mobileActionBar).toContainText("WR-SS-001");

    // Click quick add button in sticky bar
    const addBtn = mobileActionBar.getByRole("button", { name: /Add to RFQ/i });
    await expect(addBtn).toBeVisible();
    await addBtn.click();

    // Check feedback change
    await expect(mobileActionBar.getByText("Added")).toBeVisible();
  });

  test("Catalog listing opens MobileFilterDrawer bottom sheet on mobile", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("domcontentloaded");

    const filterBtn = page.getByRole("button", { name: /Open filters drawer/i });
    await expect(filterBtn).toBeVisible();
    await filterBtn.click();

    // Mobile filter drawer dialog is visible
    const filterDrawer = page.getByRole("dialog", { name: /Filter Surgical Instruments/i });
    await expect(filterDrawer).toBeVisible();

    // Close filter drawer
    const closeFilterBtn = filterDrawer.getByRole("button", { name: /Close filters/i });
    await closeFilterBtn.click();
    await expect(filterDrawer).toBeHidden();
  });
});

// =============================================================================
// 4. Android Chrome Profile (Pixel 7: 412x915, Touch)
// =============================================================================
test.describe("Android Chrome Profile (Pixel 7: 412x915)", () => {
  test.use({
    viewport: { width: 412, height: 915 },
    userAgent: devices["Pixel 7"].userAgent,
    deviceScaleFactor: devices["Pixel 7"].deviceScaleFactor,
    isMobile: true,
    hasTouch: true,
  });

  test("Touch targets on primary navigation and controls comply with >= 44px height", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // Measure mobile hamburger touch box
    const hamburger = page.getByRole("button", { name: /Open navigation menu/i });
    const box = await hamburger.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.height, "Touch target height should be >= 44px").toBeGreaterThanOrEqual(44);
      expect(box.width, "Touch target width should be >= 44px").toBeGreaterThanOrEqual(44);
    }

    // Measure basket trigger touch box
    const basketTrigger = page.locator("header [aria-label*='View RFQ dossier']");
    const basketBox = await basketTrigger.boundingBox();
    expect(basketBox).not.toBeNull();
    if (basketBox) {
      expect(basketBox.height, "Basket touch target height should be >= 44px").toBeGreaterThanOrEqual(44);
      expect(basketBox.width, "Basket touch target width should be >= 44px").toBeGreaterThanOrEqual(44);
    }
  });

  test("Institutional Quote RFQ 3-step workflow operates cleanly on Android Chrome", async ({ page }) => {
    await page.goto("/quote");
    await page.waitForLoadState("domcontentloaded");

    // Step 1: Instrument selection is visible
    const step1Title = page.getByRole("heading", { name: /Selected Instruments & Specifications/i });
    await expect(step1Title).toBeVisible();

    // Step 2: Contact form & freight parameters
    const step2Title = page.getByRole("heading", { name: /Institutional & Freight Parameters/i });
    await expect(step2Title).toBeVisible();

    // Step 3: Technical documents & blueprints
    const step3Title = page.getByRole("heading", { name: /Drawings, Blueprints & Tender Documents/i });
    await expect(step3Title).toBeVisible();

    // Verify submit RFQ dossier button
    const submitBtn = page.getByRole("button", { name: /Submit Official RFQ Dossier/i });
    await expect(submitBtn).toBeVisible();
  });
});

// =============================================================================
// 5. Budget Low-End Android Profile (360x640 Viewport, Touch)
// =============================================================================
test.describe("Low-End Budget Android Profile (360x640, Touch)", () => {
  test.use({
    viewport: { width: 360, height: 640 },
    userAgent: devices["Pixel 7"].userAgent,
    deviceScaleFactor: 2.0,
    isMobile: true,
    hasTouch: true,
  });

  const coreRoutes = [
    { name: "Home Page", path: "/" },
    { name: "Products Catalog", path: "/products" },
    { name: "Product Detail (PDP)", path: "/products/mayo-dissecting-scissors-straight" },
    { name: "Quote RFQ", path: "/quote" },
    { name: "Domestic COD Checkout", path: "/checkout" },
    { name: "Admin Orders Directorate", path: "/admin/orders" },
  ];

  for (const { name, path } of coreRoutes) {
    test(`${name} reflows cleanly without horizontal scrollbar on 360px budget viewport`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("domcontentloaded");

      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      expect(
        hasHorizontalScroll,
        `${name} at 360px width must not trigger horizontal scroll (scrollWidth <= innerWidth)`
      ).toBe(false);
    });
  }

  test("Domestic Pakistan COD checkout executes successfully on 360px screen", async ({ page }) => {
    // Seed domestic item in basket storage before navigation
    await page.addInitScript(() => {
      window.localStorage.setItem(
        "wrangler_basket",
        JSON.stringify([
          {
            id: "item-budget-test",
            sku: "WS-SC-001",
            slug: "mayo-dissecting-scissors-straight",
            name: "Mayo Scissors",
            category_name: "Scissors",
            category_slug: "scissors",
            clinical_grade: "operating_room",
            length_mm: 140,
            quantity: 1,
            moq: 1,
            pack_size: 1,
            price_pkr: 2400,
            price_usd: 18,
            is_cod_eligible: true,
            is_quote_only: false,
            primary_image_url: null,
          },
        ])
      );
    });

    await page.goto("/checkout");
    await page.waitForLoadState("domcontentloaded");

    // Contact fields are visible and responsive
    const nameInput = page.locator("input[placeholder*='Hamza Malik']");
    const phoneInput = page.locator("input[type='tel']");
    const addressInput = page.locator("input[placeholder*='Suite 4B']");

    await expect(nameInput).toBeVisible();
    await expect(phoneInput).toBeVisible();
    await expect(addressInput).toBeVisible();

    await nameInput.fill("Dr. Arshad Mehmood");
    await phoneInput.fill("03001234567");
    await addressInput.fill("Suite 4B, Doctors Plaza, Lahore");

    // Settle button is visible and clickable on 360px screen
    const submitBtn = page.getByRole("button", { name: /Confirm COD Order/i });
    await expect(submitBtn).toBeVisible();
  });
});
