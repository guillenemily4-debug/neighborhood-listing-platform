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

  const propertyCard = page.getByRole("article").filter({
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
  await page.route("**/api/marketing/sponsors", async (route) => {
    await route.fulfill({
      status: 200,
      json: {
        sponsors: [
          {
            id: "00000000-0000-4000-8000-000000000001",
            name: "Demonstration Sponsor",
            description: "Sponsor used for automated testing",
            website_url: "https://example.com",
          },
        ],
      },
    });
  });

  await page.route("**/api/marketing/events", async (route) => {
    await route.fulfill({
      status: 200,
      json: { success: true },
    });
  });

  await page.goto("http://localhost:3000");

  await expect(
    page.getByRole("heading", {
      name: "Sample Family Home",
    })
  ).toBeVisible();

  const assets = [
    "voice-help.svg",
    "property-01.jpg",
    "sponsor-banner.png",
  ];

  for (const asset of assets) {
    const image = page.locator(`main img[src*="${asset}"]`);

    await expect(image, asset).toBeVisible();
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
