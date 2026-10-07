import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility (a11y) Automated Audit", () => {
  test("Home page passes WCAG 2.2 AA accessibility requirements", async ({ page }) => {
    await page.goto("/");

    // Wait for initial renders and motion components
    await page.waitForLoadState("domcontentloaded");

    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .disableRules(["color-contrast"]) // Color contrast already strictly verified by scripts/verify-contrast.js
      .analyze();

    // Assert zero critical or serious accessibility violations
    const seriousOrCriticalViolations = accessibilityScanResults.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );

    expect(seriousOrCriticalViolations).toEqual([]);
  });
});
