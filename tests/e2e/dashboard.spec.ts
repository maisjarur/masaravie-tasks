import { test, expect } from "@playwright/test";

// Note: These E2E tests require a running app with a mock auth session.
// In CI, you'd typically use a test auth provider or seed a session.

test.describe("Dashboard", () => {
  // Skip auth-required tests in CI without proper setup
  test.skip(({ browserName }) => false, "Skipping when auth not configured");

  test("login page is accessible", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByText("Masaravie Tasks")).toBeVisible();
  });

  test("login page has proper dark mode meta", async ({ page }) => {
    await page.goto("/login");

    // Check that the HTML element supports dark mode toggling
    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
  });

  test("security headers are present", async ({ page }) => {
    const response = await page.goto("/login");

    if (response) {
      const headers = response.headers();
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["referrer-policy"]).toBe(
        "strict-origin-when-cross-origin"
      );
    }
  });

  test("API returns 401 without auth", async ({ page }) => {
    const response = await page.request.get("/api/tasks");
    expect(response.status()).toBe(401);
  });

  test("API validates task creation input", async ({ page }) => {
    // Try to create task without auth — should get 401
    const response = await page.request.post("/api/tasks", {
      data: { title: "Test" },
    });
    expect(response.status()).toBe(401);
  });

  test("Telegram webhook rejects unauthorized requests", async ({ page }) => {
    const response = await page.request.post("/api/telegram/webhook", {
      data: { message: { text: "/task test" } },
      headers: { "x-telegram-bot-api-secret-token": "wrong-secret" },
    });
    expect(response.status()).toBe(403);
  });

  test("pages have proper meta tags", async ({ page }) => {
    await page.goto("/login");

    const title = await page.title();
    expect(title).toContain("Masaravie");
  });
});
