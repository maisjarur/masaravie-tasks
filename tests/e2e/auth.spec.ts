import { test, expect } from "@playwright/test";

test.describe("Authentication", () => {
  test("redirects unauthenticated users to login", async ({ page }) => {
    await page.goto("/dashboard");
    // Should redirect to login page
    await expect(page).toHaveURL(/\/login/);
  });

  test("login page renders correctly", async ({ page }) => {
    await page.goto("/login");

    await expect(page.getByText("Masaravie Tasks")).toBeVisible();
    await expect(page.getByText("Continue with GitHub")).toBeVisible();
    await expect(
      page.getByText("No password stored on our servers")
    ).toBeVisible();
  });

  test("login page has accessible elements", async ({ page }) => {
    await page.goto("/login");

    const loginButton = page.getByText("Continue with GitHub");
    await expect(loginButton).toBeEnabled();
    await expect(loginButton).toBeVisible();
  });

  test("root path redirects appropriately", async ({ page }) => {
    await page.goto("/");
    // Should redirect to either /login or /dashboard
    const url = page.url();
    expect(url.includes("/login") || url.includes("/dashboard")).toBeTruthy();
  });
});
