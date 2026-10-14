import { test, expect } from "@playwright/test";

/**
 * E2E Suite: Admin RBAC Roles, Navigation Pruning & Last-Owner Defense
 * Matches 04-ROADMAP.md §P9-02 and 01-PRD.md §11
 * Parent Specification: All docs/FUNCTIONAL-TEST-PLANS.md §Domain 3
 */
test.describe("E2E Suite: Admin RBAC & Role Limits", () => {
  test("Prunes restricted navigation links when switching from Owner to Sales persona", async ({
    page,
  }) => {
    // 1. Visit admin dashboard as default Owner persona
    await page.goto("/admin/dashboard");
    await page.waitForLoadState("domcontentloaded");

    // Verify Owner has access to System & Governance navigation
    const navSidebar = page.getByRole("complementary", {
      name: /Admin Navigation Sidebar/i,
    });
    await expect(navSidebar).toBeVisible();

    // Owner should see Store Settings and Staff & RBAC Roles
    await expect(navSidebar.getByRole("link", { name: /Store Settings/i })).toBeVisible();
    await expect(navSidebar.getByRole("link", { name: /Staff & RBAC Roles/i })).toBeVisible();

    // 2. Open User Menu in Admin Header
    const userMenuTrigger = page.getByTestId("admin-user-menu-trigger");
    await expect(userMenuTrigger).toBeVisible();
    await userMenuTrigger.click();

    // 3. Switch role persona to "Sales"
    const salesOption = page.getByRole("button", { name: /^Sales/i });
    await expect(salesOption).toBeVisible();
    await salesOption.click();

    // 4. Verify that Store Settings and Staff & RBAC Roles are pruned from navigation
    await expect(navSidebar.getByRole("link", { name: /Store Settings/i })).not.toBeVisible();
    await expect(navSidebar.getByRole("link", { name: /Staff & RBAC Roles/i })).not.toBeVisible();

    // Verify that Sales STILL retains access to Quotes and Orders
    await expect(navSidebar.getByRole("link", { name: /Quotes & RFQ Dossiers/i })).toBeVisible();
    await expect(navSidebar.getByRole("link", { name: /Domestic Orders/i })).toBeVisible();

    // 5. Switch back to Owner persona
    await userMenuTrigger.click();
    const ownerOption = page.getByRole("button", { name: /^Owner/i });
    await expect(ownerOption).toBeVisible();
    await ownerOption.click();

    // Verify full access restored
    await expect(navSidebar.getByRole("link", { name: /Store Settings/i })).toBeVisible();
  });

  test("Defends sole active Owner from deletion in Staff Governance console", async ({
    page,
  }) => {
    await page.goto("/admin/team");
    await page.waitForLoadState("domcontentloaded");

    // Verify Staff Directory & Access Governance header
    const teamHeader = page.getByRole("heading", {
      name: /Staff Directory & Access Governance/i,
    });
    await expect(teamHeader).toBeVisible();

    // Locate the table row containing the Owner (Dr. Alistair Vance)
    const ownerRow = page.locator("tbody tr", { hasText: /Dr\. Alistair Vance/i });
    await expect(ownerRow).toBeVisible();

    // Click delete icon on the owner's row
    const deleteBtn = ownerRow.getByTitle("Remove Staff Member");
    await expect(deleteBtn).toBeVisible();
    await deleteBtn.click();

    // Verify confirmation modal appears
    const modalTitle = page.getByText(/Confirm Staff Account Removal/i);
    await expect(modalTitle).toBeVisible();

    // Click confirm removal button inside modal
    const confirmBtn = page.locator(".fixed").getByRole("button", {
      name: "Remove Staff Member",
    });
    await expect(confirmBtn).toBeVisible();
    await confirmBtn.click();

    // Verify defensive warning prevents removal and displays error
    const errorToast = page.getByText(/Cannot delete the primary Managing Director/i);
    await expect(errorToast).toBeVisible();

    // Verify Dr. Alistair Vance is STILL present in the roster table
    await expect(ownerRow).toBeVisible();
  });
});
