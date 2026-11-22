import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("homepage renders core navigation and venture links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  await expect(page.getByRole("link", { name: /ecosystem/i }).first()).toBeVisible();
  for (const slug of ["aivora", "fortis", "botforge", "fortisni", "cooksy", "vayro", "r-trade", "r-alpha-ayurveda"]) {
    await expect(page.locator('a[href="/ventures/' + slug + '"]').first()).toBeAttached();
  }
});

test("mobile layout has no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});

test("primary pages pass automated accessibility scan", async ({ page }) => {
  for (const path of ["/", "/ecosystem", "/about", "/contact", "/accessibility"]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(results.violations, path + " accessibility violations").toEqual([]);
  }
});

test("keyboard focus is visible on the first interactive element", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus-visible")).toBeVisible();
});
