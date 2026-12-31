import { expect, test } from "@playwright/test";
import { fixtureOrigin } from "./routes.ts";

test("packages show their prices with the tax note and lead to a conversation", async ({ page }) => {
  await page.goto(`${fixtureOrigin}/packages/`);
  const items = page.locator("[data-packages] > li");
  await expect(items).toHaveCount(2);
  const first = items.first();
  for (const price of ["1.234 TL / ay", "12.340 TL / yıl", "Ek kullanıcı: 111 TL / ay"])
    await expect(first.locator("p", { hasText: price })).toContainText("KDV hariç");
  await expect(first).toContainText("3 kullanıcı dahil");
  await expect(page.getByText("Önerilen")).toHaveCount(1);
  const link = first.getByRole("link", { name: "Demo isteyin, Test Paketi A" });
  expect(new URL((await link.getAttribute("href")) ?? "").searchParams.get("text")).toBe(
    "Merhaba, test paketi A için yazıyorum.",
  );
});

test("the note stands directly under the packages in the size of the body text", async ({ page }) => {
  await page.goto(`${fixtureOrigin}/packages/`);
  const note = page.locator("[data-packages] + p");
  await expect(note).toHaveText("Fiyatlar bilgi içindir. Kesin teklifi görüşmeden sonra yazılı veririz.");
  const size = (element: Element) => getComputedStyle(element).fontSize;
  expect(await note.evaluate(size)).toBe(await page.locator("body").evaluate(size));
});
