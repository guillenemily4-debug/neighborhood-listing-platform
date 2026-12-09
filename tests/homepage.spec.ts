
import { test, expect } from "@playwright/test";

test("Homepage loads successfully", async ({ page }) => {
  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", {
      name: "Neighborhood Listing Platform",
      exact: true,
    })
  ).toBeVisible();
});

test("Property listing displays correctly", async ({ page, request }) => {
  const response = await request.get(
    "http://localhost:3000/api/listings"
  );

  expect(response.status()).toBe(200);

  const data = await response.json();

  const property = data.listings.find(
    (item: { title: string }) =>
      item.title === "Sample Family Home"
  );

  expect(property).toBeDefined();
  expect(Number(property.price)).toBeGreaterThan(0);

  const expectedPrice =
    "$" + Number(property.price).toLocaleString("en-US");

  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", {
      name: "Available Properties",
    })
  ).toBeVisible();

  const propertyCard = page
    .getByRole("article")
    .filter({
      has: page.getByRole("heading", {
        name: "Sample Family Home",
        exact: true,
      }),
    });

  await expect(propertyCard).toBeVisible();

  await expect(
    propertyCard.getByText(expectedPrice, {
      exact: true,
    })
  ).toBeVisible();
});

test("All three image assets load successfully", async ({ page }) => {
  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", {
      name: "Sample Family Home",
    })
  ).toBeVisible();

  const images = page.locator("main img");

  await expect(images).toHaveCount(3);

  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();

    await expect.poll(async () => {
      return image.evaluate((img: HTMLImageElement) => {
        return img.complete && img.naturalWidth > 0;
      });
    }).toBe(true);
  }
});

test("Listing API responds successfully", async ({ request }) => {
  const response = await request.get(
    "http://localhost:3000/api/listings"
  );

  expect(response.status()).toBe(200);

  const data = await response.json();

  expect(Array.isArray(data.listings)).toBe(true);

  expect(
    data.listings.some(
      (property: { title: string }) =>
        property.title === "Sample Family Home"
    )
  ).toBe(true);
});
