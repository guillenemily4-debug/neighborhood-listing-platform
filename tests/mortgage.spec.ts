import { test, expect } from "@playwright/test";

test("Mortgage calculator computes payments correctly", async ({ page }) => {
  const response = await page.request.get("http://localhost:3000/api/listings");

  expect(response.ok()).toBeTruthy();

  const data = await response.json();

  const property = data.listings.find(
    (item: { title: string }) =>
      item.title === "Sample Family Home"
  );

  expect(property).toBeTruthy();

  await page.goto(`http://localhost:3000/properties/${property.id}`);

  await expect(
    page.getByRole("heading", {
      name: "Mortgage Payment Calculator",
    })
  ).toBeVisible();

  await page.getByLabel("Down payment (%)").fill("20");
  await page.getByLabel("Interest rate (%)").fill("0");
  await page.getByLabel("Loan term").selectOption("30");

  const expected = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(property.price) * 0.8 / 360);

  await expect(
    page.getByTestId("mortgage-payment")
  ).toHaveText(expected);

  await page.getByLabel("Down payment (%)").fill("100");

  await expect(
    page.getByTestId("mortgage-payment")
  ).toHaveText("$0.00");

  await page.getByLabel("Down payment (%)").fill("101");

  await expect(
    page.getByText("Enter a down payment between", {
      exact: false,
    })
  ).toBeVisible();
});
