import { expect, test } from "@playwright/test";
import { tr } from "../../src/content/tr/index.ts";

for (const route of ["/", "/fiyatlar/"]) {
  test(`${route} shows the packages with net and gross prices, each with its own message`, async ({ page }) => {
    await page.goto(route);
    const items = page.locator("[data-packages] > li");
    await expect(items).toHaveCount(3);
    const team = items.nth(1);
    for (const price of [
      "10.900 TL + KDV / ay",
      "KDV dahil 13.080 TL",
      "Yıllık peşin: 109.000 TL + KDV",
      "KDV dahil 130.800 TL, kurulum dahil",
    ])
      await expect(team.getByText(price, { exact: true })).toBeVisible();
    for (const one of tr.pricing.packages) {
      const href = await page.getByRole("link", { name: one.action }).getAttribute("href");
      expect(new URL(href ?? "").searchParams.get("text")).toBe(one.whatsappText);
    }
  });

  test(`${route} shows the note directly under the packages in the size of the body text`, async ({ page }) => {
    await page.goto(route);
    const note = page.locator("[data-packages] + p");
    await expect(note).toHaveText("Fiyatlar bilgi içindir. Kesin teklifi görüşmeden sonra yazılı veririz.");
    const size = (element: Element) => getComputedStyle(element).fontSize;
    expect(await note.evaluate(size)).toBe(await page.locator("body").evaluate(size));
  });
}

test("the first screen leads to the packages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Paketleri ve fiyatları görün" }).click();
  await expect(page.locator("#paketler")).toBeInViewport();
});
