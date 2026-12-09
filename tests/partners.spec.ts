import { test, expect } from "@playwright/test";

const baseURL = "http://localhost:3000";

const plans = [
  { name: "Header Showcase Sponsorship", price: 500 },
  { name: "Property Detail Exclusive", price: 300 },
  { name: "Featured Property Listing", price: 99 },
  { name: "Premium Agent Profile", price: 150 },
];

test("Homepage links to partnership pricing page", async ({ page }) => {
  await page.goto(baseURL);

  await page.getByRole("link", {
    name: "Partner With Us",
    exact: true,
  }).click();

  await expect(page).toHaveURL(`${baseURL}/partners`);

  await expect(
    page.getByRole("heading", {
      name: "Partner With Us",
      exact: true,
    })
  ).toBeVisible();
});

test("Partnership page displays all four monthly packages", async ({ page }) => {
  await page.goto(`${baseURL}/partners`);

  await expect(page.getByRole("article")).toHaveCount(4);

  for (const plan of plans) {
    const card = page.getByRole("article").filter({
      has: page.getByRole("heading", {
        name: plan.name,
        exact: true,
      }),
    });

    await expect(card).toBeVisible();

    await expect(card).toContainText(`$${plan.price}`);
    await expect(card).toContainText("/ month");
  }

  await expect(
    page.getByText("University Project - Demonstration Only")
  ).toBeVisible();
});

test("Partnership checkout uses sandbox links or safe fallback", async ({ page }) => {
  await page.goto(`${baseURL}/partners`);

  for (const plan of plans) {
    const card = page.getByRole("article").filter({
      has: page.getByRole("heading", {
        name: plan.name,
        exact: true,
      }),
    });

    const link = card.getByRole("link", {
      name: /Test Subscribe/,
    });

    if (
      process.env.REQUIRE_STRIPE_TEST_LINKS === "1" ||
      await link.count() > 0
    ) {
      await expect(link).toHaveAttribute(
        "href",
        /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/
      );

      await expect(link).toHaveAttribute("target", "_blank");
    } else {
      await expect(
        card.getByText("Test checkout unavailable")
      ).toBeVisible();
    }
  }
});
