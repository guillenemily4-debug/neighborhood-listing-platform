
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", { name: "Sample Family Home" })
  ).toBeVisible();
});

test("Homepage accessibility audit", async ({ page }) => {
  const results = await new AxeBuilder({ page })
    .withTags([
      "wcag2a",
      "wcag2aa",
      "wcag21a",
      "wcag21aa",
    ])
    .analyze();

  expect(results.violations).toEqual([]);
});

test("Search filters work correctly", async ({ page }) => {
  const search = page.getByLabel("Search by name or location");

  await search.fill("Sample Family Home");

  await expect(
    page.getByRole("heading", { name: "Sample Family Home" })
  ).toBeVisible();

  await search.fill("zzzzz");

  await expect(
    page.getByText("No properties match your search.")
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Clear Filters",
  }).click();

  await expect(search).toHaveValue("");

  await expect(
    page.getByRole("heading", { name: "Sample Family Home" })
  ).toBeVisible();
});

test("Favorite button toggles correctly", async ({ page }) => {
  const favorite = page.getByRole("button", {
    name: "Favorite Sample Family Home",
  });

  await expect(favorite).toHaveAttribute(
    "aria-pressed", "false"
  );

  await favorite.click();

  await expect(favorite).toHaveAttribute(
    "aria-pressed", "true"
  );

  await favorite.click();

  await expect(favorite).toHaveAttribute(
    "aria-pressed", "false"
  );
});

test("Property details navigation works", async ({ page }) => {
  await page.getByRole("link", {
    name: "Sample Family Home",
    exact: true,
  }).click();

  await expect(page).toHaveURL(/\/properties\/[^/]+$/);

  await expect(
    page.getByRole("heading", {
      name: "Sample Family Home",
      level: 1,
    })
  ).toBeVisible();

  await page.getByRole("link", {
    name: "Back to listings",
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Available Properties",
    })
  ).toBeVisible();
});

test("Search controls support keyboard navigation", async ({ page }) => {
  const search = page.getByLabel("Search by name or location");
  const bedrooms = page.getByLabel("Minimum bedrooms");

  await search.focus();
  await expect(search).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(bedrooms).toBeFocused();

  await page.keyboard.press("Tab");

  await expect(
    page.getByRole("button", { name: "Clear Filters" })
  ).toBeFocused();
});

test("Sponsor banner uses an accessible landmark", async ({ page }) => {
  await expect(
    page.getByRole("complementary", {
      name: "Neighborhood Sponsors",
    })
  ).toBeVisible();
});
