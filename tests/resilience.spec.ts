import { test, expect } from "@playwright/test";

test("Broken property image displays an accessible fallback", async ({ page }) => {
  await page.route(
    (url) =>
      url.pathname === "/images/property-01.jpg" ||
      (
        url.pathname === "/_next/image" &&
        url.searchParams.get("url") === "/images/property-01.jpg"
      ),
    async (route) => {
      await route.abort("failed");
    }
  );

  await page.goto("http://localhost:3000");

  const card = page.locator("article").filter({
    has: page.getByRole("heading", {
      name: "Sample Family Home",
      exact: true,
    }),
  });

  await expect(card).toBeVisible();

  const image = card.locator("figure img");

  await expect(image).toHaveAttribute(
    "src",
    "/images/property-placeholder.svg"
  );

  await expect.poll(async () =>
    image.evaluate((element: HTMLImageElement) =>
      element.complete && element.naturalWidth > 0
    )
  ).toBe(true);

  await expect(
    card.getByText("Property Photo Unavailable", {
      exact: true,
    })
  ).toBeVisible();

  await expect(image).toHaveAttribute("alt", "");

  const dimensions = await image.boundingBox();

  expect(dimensions).not.toBeNull();

  if (dimensions) {
    expect(dimensions.width / dimensions.height)
      .toBeCloseTo(16 / 9, 1);
  }

  await card.scrollIntoViewIfNeeded();

  await page.screenshot({
    path: "docs/resilience/evidence/broken-image-fallback.png",
  });
});
