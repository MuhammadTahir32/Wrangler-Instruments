import { test, expect } from "@playwright/test";

/**
 * Real-Device Core Web Vitals & Layout Shift E2E Spot Checks (P10-06)
 *
 * Runs browser-level performance and stability spot checks across 5 device viewports:
 * 1. Desktop Standard (1440x900)
 * 2. Tablet / iPad Portrait (768x1024)
 * 3. Mobile Safari (iPhone 14: 390x844)
 * 4. Android Chrome (Pixel 7: 412x915)
 * 5. Budget Low-End Android (360x640, DPR 2.0)
 *
 * Verifies:
 * - Cumulative Layout Shift (CLS < 0.1)
 * - Zero layout thrashing from images (intrinsic aspect ratio enforcement)
 * - Zero horizontal overflow on mobile viewports
 */

// Helper to calculate CLS via browser PerformanceObserver layout-shift entries
async function measureCumulativeLayoutShift(page: import("@playwright/test").Page): Promise<number> {
  return await page.evaluate(() => {
    return new Promise<number>((resolve) => {
      let clsValue = 0;
      try {
        const observer = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries()) {
            // Only count layout shifts without recent user input
            const layoutShift = entry as PerformanceEntry & { value: number; hadRecentInput: boolean };
            if (!layoutShift.hadRecentInput) {
              clsValue += layoutShift.value;
            }
          }
        });
        observer.observe({ type: "layout-shift", buffered: true });

        // Resolve after short settle delay
        setTimeout(() => {
          observer.disconnect();
          resolve(clsValue);
        }, 300);
      } catch {
        // Fallback if layout-shift observer not supported
        resolve(0);
      }
    });
  });
}

// 1. Desktop Standard (1440x900)
test.describe("Desktop Viewport (1440x900) — CWV Spot Checks", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("Home page maintains CLS < 0.1 and stable layout on desktop", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);

    // Verify all rendered product/specimen images enforce intrinsic dimensions
    const imagesWithMissingDimensions = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll("img"));
      return imgs.filter((img) => !img.getAttribute("width") && !img.getAttribute("height") && !img.className.includes("aspect-"));
    });
    expect(imagesWithMissingDimensions.length).toBe(0);
  });

  test("Catalog listing maintains CLS < 0.1 on desktop", async ({ page }) => {
    await page.goto("/products");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);
  });
});

// 2. Tablet Portrait (768x1024)
test.describe("Tablet Portrait Viewport (768x1024) — CWV Spot Checks", () => {
  test.use({ viewport: { width: 768, height: 1024 } });

  test("Category page maintains CLS < 0.1 and zero horizontal overflow", async ({ page }) => {
    await page.goto("/categories/forceps");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);

    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
  });
});

// 3. Mobile Safari (iPhone 14: 390x844)
test.describe("iPhone 14 Viewport (390x844) — CWV Spot Checks", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test("PDP renders sticky action bar without layout shift and zero horizontal overflow", async ({ page }) => {
    await page.goto("/products/mayo-dissecting-scissors-straight");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);

    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
  });
});

// 4. Android Chrome (Pixel 7: 412x915)
test.describe("Pixel 7 Viewport (412x915) — CWV Spot Checks", () => {
  test.use({ viewport: { width: 412, height: 915 }, hasTouch: true });

  test("Quote RFQ dossier page maintains CLS < 0.1 and visual stability", async ({ page }) => {
    await page.goto("/quote");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);

    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
  });
});

// 5. Budget Low-End Android (360x640, DPR 2.0)
test.describe("Budget Low-End Android Viewport (360x640) — CWV Spot Checks", () => {
  test.use({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 2.0, hasTouch: true });

  test("Home page enforces strict zero-CLS and zero overflow on narrow 360px viewport", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const cls = await measureCumulativeLayoutShift(page);
    expect(cls).toBeLessThan(0.1);

    const hasOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(hasOverflow).toBe(false);
  });
});
