import { expect, test } from "@playwright/test";
import { tr } from "../../src/content/tr/index.ts";

for (const route of ["/", "/fiyatlar/"]) {
  test(`${route} shows the packages with net and gross prices, each with its own message`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(route);
    const team = page.getByRole("article", { name: "Geniş Ekip" });
    const text = (await team.innerText()).replaceAll(/\s+/g, " ");
    for (const price of [
      "10.900 TL + KDV / ay KDV dahil 13.080 TL",
      "Yıllık peşin: 109.000 TL + KDV KDV dahil 130.800 TL, kurulum dahil",
    ])
      expect(text).toContain(price);
    for (const one of tr.pricing.packages) {
      const href = await page.getByRole("link", { name: one.action }).getAttribute("href");
      expect(new URL(href ?? "").searchParams.get("text")).toBe(one.whatsappText);
    }
  });

  test(`${route} shows the note under the packages in the size of the body text`, async ({ page }) => {
    await page.goto(route);
    const note = page.locator(".price-note");
    await expect(note).toHaveText("Fiyatlar bilgi içindir. Kesin teklifi görüşmeden sonra yazılı veririz.");
    const size = (element: Element) => parseFloat(getComputedStyle(element).fontSize);
    expect(await note.evaluate(size)).toBeGreaterThanOrEqual(await page.locator("body").evaluate(size));
  });
}

test("the first screen leads to the packages", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Paketleri ve fiyatları görün" }).click();
  await expect(page.locator("#fiyatlar")).toBeInViewport();
});

test("a phone shows one package at a time, a wide screen all of them", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/fiyatlar/");
  const visible = page.locator("article h2:visible");
  await expect(visible).toHaveText(["Tek Klinik"]);
  const choice = page.getByRole("group", { name: "Hangi paket?" });
  await choice.getByRole("button", { name: "Çok Şube" }).click();
  await expect(visible).toHaveText(["Çok Şube"]);
  await expect(choice.getByRole("button", { name: "Çok Şube" })).toHaveAttribute("aria-pressed", "true");
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(visible).toHaveText(["Tek Klinik", "Geniş Ekip", "Çok Şube"]);
  await expect(choice).toBeHidden();
});

test("on a phone the details of a package open on request", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const team = page.getByRole("article", { name: "Geniş Ekip" });
  const fold = team.getByRole("button", { name: /^Neler dahil/ });
  await expect(team.getByText("4 saat, çevrimiçi")).toBeHidden();
  await fold.click();
  await expect(fold).toHaveAttribute("aria-expanded", "true");
  await expect(team.getByText("4 saat, çevrimiçi")).toBeVisible();
  await fold.click();
  await expect(team.getByText("4 saat, çevrimiçi")).toBeHidden();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(team.getByText("4 saat, çevrimiçi")).toBeVisible();
  await expect(fold).toBeHidden();
});

test("the calculator counts patients from the figure of the visitor and the chosen package", async ({ page }) => {
  await page.goto("/fiyatlar/");
  const field = page.getByLabel("Tutar, TL");
  const result = page.locator(".calc-out");
  await expect(result).toBeEmpty();
  await field.pressSequentially("30000");
  await expect(field).toHaveValue("30.000");
  await expect(result).toHaveText("Yazdığınız tutarla, Geniş Ekip paketinin bir yılı KDV dahil 5 hastayla karşılanır.");
  await page.getByRole("group", { name: "Hangi paketle?" }).getByRole("button", { name: "Tek Klinik" }).click();
  await expect(result).toHaveText("Yazdığınız tutarla, Tek Klinik paketinin bir yılı KDV dahil 2 hastayla karşılanır.");
  await field.fill("");
  await expect(result).toBeEmpty();
});
