
import { test, expect } from "@playwright/test";

test("Favorites persist after page refresh", async ({ page }) => {
  await page.goto("http://localhost:3000");

  const favorite = page.getByRole("button", {
    name: "Favorite Sample Family Home",
  });

  await expect(favorite).toHaveAttribute("aria-pressed", "false");

  await favorite.click();

  await expect(favorite).toHaveAttribute("aria-pressed", "true");

  await page.reload();

  await expect(favorite).toHaveAttribute("aria-pressed", "true");

  await favorite.click();

  await page.reload();

  await expect(favorite).toHaveAttribute("aria-pressed", "false");
});

test("Search filters persist after page refresh", async ({ page }) => {
  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", {
      name: "Sample Family Home",
    })
  ).toBeVisible();

  const search = page.getByLabel("Search by name or location");
  const bedrooms = page.getByLabel("Minimum bedrooms");

  await search.fill("Sample");

  await expect(page).toHaveURL(/search=Sample/);

  await bedrooms.selectOption("3");

  await expect(page).toHaveURL(/bedrooms=3/);
  await expect(page).toHaveURL(/search=Sample/);

  await page.reload();

  await expect(search).toHaveValue("Sample");
  await expect(bedrooms).toHaveValue("3");
});

test("Server-side search returns matching properties", async ({ request }) => {
  const response = await request.get(
    "http://localhost:3000/api/listings?search=Sample"
  );

  expect(response.status()).toBe(200);

  const data = await response.json();

  expect(data.listings.length).toBeGreaterThan(0);

  expect(
    data.listings.every(
      (property: {
        title: string;
        city: string;
        state: string;
      }) =>
        [property.title, property.city, property.state].some(
          (value) => value.toLowerCase().includes("sample")
        )
    )
  ).toBe(true);
});

test("Invalid bedroom filter is rejected", async ({ request }) => {
  const response = await request.get(
    "http://localhost:3000/api/listings?bedrooms=abc"
  );

  expect(response.status()).toBe(400);
});

test("Favorites persist when search filters change", async ({ page }) => {
  await page.goto("http://localhost:3000");

  const favorite = page.getByRole("button", {
    name: "Favorite Sample Family Home",
  });

  await expect(favorite).toHaveAttribute("aria-pressed", "false");

  await favorite.click();

  await expect(favorite).toHaveAttribute("aria-pressed", "true");

  await page.getByLabel("Search by name or location").fill("zzzzz");

  await expect(
    page.getByText("No properties match your search.")
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Clear Filters",
  }).click();

  await expect(favorite).toHaveAttribute("aria-pressed", "true");
});
