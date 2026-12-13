import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const baseUrl = "http://localhost:3000";
const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

test("Search landmark and property list have accessible semantics", async ({ page }) => {
  await page.goto(baseUrl);
  await expect(page.getByRole("search", { name: "Search Properties" })).toBeVisible();
  const results = page.getByRole("list", { name: "Matching properties" });
  await expect(results.getByRole("listitem").first()).toBeVisible();
  await expect(results.getByRole("link", { name: "Sample Family Home" })).toBeVisible();
});

test("Empty search uses a single live status and passes axe", async ({ page }) => {
  await page.goto(baseUrl);
  await expect(page.getByRole("heading", { name: "Sample Family Home" })).toBeVisible();
  const status = page.locator("#property-status");
  await page.getByLabel("Search by name or location").fill("zzzzz");
  await expect(status).toHaveText("No properties match your search.");
  await expect(page.getByText("No properties match your search.", { exact: true })).toHaveCount(1);
  await expect(page.getByRole("list", { name: "Matching properties" })).toHaveCount(0);
  expect((await new AxeBuilder({ page }).withTags(wcagTags).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Clear Filters" }).click();
  await expect(page.getByRole("heading", { name: "Sample Family Home" })).toBeVisible();
});

test("Loading state communicates busy results", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>((resolve) => { release = resolve; });
  await page.route("**/api/listings*", async (route) => {
    await gate;
    await route.continue();
  });
  try {
    await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
    await expect(page.locator("#property-status")).toHaveText("Loading properties...");
    await expect(page.locator('[aria-busy="true"]')).toHaveCount(1);
  } finally {
    release();
  }
  await expect(page.getByRole("heading", { name: "Sample Family Home" })).toBeVisible();
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0);
});

test("Network failure and retry preserve keyboard focus", async ({ page }) => {
  let failNext = true;
  await page.route("**/api/listings*", async (route) => {
    if (failNext) {
      failNext = false;
      await route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "Simulated outage" }) });
    } else {
      await route.continue();
    }
  });
  await page.goto(baseUrl);
  await expect(page.getByRole("alert").filter({ hasText: "Unable to load properties" })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(wcagTags).analyze()).violations).toEqual([]);
  const retry = page.getByRole("button", { name: "Try Again" });
  await retry.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#property-status")).toBeFocused();
  await expect(page.getByRole("heading", { name: "Sample Family Home" })).toBeVisible();
  await expect(page.locator("#property-status")).toBeFocused();
});

test("Property details page passes axe and has descriptive metadata", async ({ page }) => {
  await page.goto(baseUrl);
  await page.getByRole("link", { name: "Sample Family Home", exact: true }).click();
  await expect(page).toHaveURL(/\/properties\/[^/]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sample Family Home");
  await expect(page.getByRole("heading", { name: "Property Description", level: 2 })).toBeVisible();
  await expect(page).toHaveTitle(/Property Details/i);
  await expect(page.locator("html")).toHaveAttribute("lang", /^en(?:-|$)/i);
  expect((await new AxeBuilder({ page }).withTags(wcagTags).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Back to listings" }).click();
  await expect(page.getByRole("heading", { name: "Available Properties" })).toBeVisible();
});

test("Homepage reflows at a 320 pixel viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(baseUrl);
  await expect(page.getByRole("heading", { name: "Sample Family Home" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
