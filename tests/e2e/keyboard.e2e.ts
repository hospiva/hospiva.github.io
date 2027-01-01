import { expect, type Locator, type Page, test } from "./browser.ts";

/** Where the focus stands, or nothing when it fell back to the page. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const node = document.activeElement;
    if (!node || node === document.body || node.matches("main")) return "";
    return (node.getAttribute("aria-label") ?? node.textContent ?? "").trim();
  });

test("after a lead leaves the list the focus goes to the next one", async ({ page }) => {
  await page.goto("/");
  const row = (name: string) => page.locator("#ekran .row", { hasText: name });
  const open = async (name: string) => row(name).locator("[data-toggle]").press("Enter");
  await open("Lukas Schneider");
  await row("Lukas Schneider").locator("[data-save]").press("Enter");
  await expect(row("Lukas Schneider")).toHaveCount(0);
  expect(await focused(page)).toBe("Maria Ionescu, İlk temas");
  await open("Maria Ionescu");
  await row("Maria Ionescu").locator("[data-save]").click();
  expect(await focused(page)).toBe("Sophie Martin, Ata");
  await open("Sophie Martin");
  await row("Sophie Martin").getByRole("button", { name: "Deniz Yıldız" }).click();
  await open("Sophie Martin");
  await row("Sophie Martin").locator("[data-save]").press("Enter");
  expect(await focused(page)).toContain("Sophie Martin");
});

test("after a line leaves the offer the focus goes to the next one", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const remove = page.locator("#teklif [data-remove]");
  await expect(remove).toHaveCount(3);
  await remove.first().press("Enter");
  expect(await focused(page)).toContain("Kanal tedavisi");
  await remove.last().click();
  expect(await focused(page)).toContain("Kanal tedavisi");
  await remove.first().press("Enter");
  expect(await focused(page)).toContain("Teklifte satır yok");
});

test("after the handover the focus stands on the result", async ({ page }) => {
  await page.goto("/hasta-verisi/");
  const panel = page.locator("[data-handover]");
  await panel.getByRole("radio", { name: "Can Demir" }).check();
  await panel.locator("[data-confirm]").press("Enter");
  await expect(panel.locator("[data-note]")).toBeFocused();
});

test("while the offer writes itself a tap counts and nothing is announced", async ({ page }) => {
  // The offer draws its lines anew several times a second, so its clock stands still while the test looks and presses.
  await page.clock.install({ time: 0 });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.clock.pauseAt(60_000);
  const offer = page.locator("#teklif");
  const remove = offer.locator("[data-remove]");
  await offer.locator(".chart-box").evaluate((box) => box.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect
    .poll(
      async () => {
        await page.clock.runFor(50);
        return remove.count();
      },
      { intervals: [20] },
    )
    .toBe(1);
  for (const live of ["[data-total]", "[data-selection]"])
    await expect(offer.locator(live)).toHaveAttribute("aria-live", "off");
  await remove.hover();
  await page.mouse.down();
  // Without the press the lines would be drawn anew now. A slow finger rests longer than a second.
  await page.clock.runFor(1500);
  await page.mouse.up();
  await expect(remove).toHaveCount(2);
  await expect(offer.getByRole("button", { name: "İmplant satırını kaldır" })).toHaveCount(0);
  await expect(offer.locator("[data-total]")).toHaveAttribute("aria-live", "polite");
});

/** The offer of the home page while it writes itself, with its first line written. */
async function playing(page: Page): Promise<Locator> {
  await page.goto("/");
  const offer = page.locator("#teklif");
  await offer.locator(".chart-box").evaluate((box) => box.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(offer.locator("[data-remove]")).toHaveCount(1);
  return offer;
}

for (const width of [390, 1440])
  test(`a visit chosen while the offer writes itself stays at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const offer = await playing(page);
    await offer.getByRole("radio", { name: "3. geliş" }).check();
    await expect(offer.locator("[data-remove]")).toHaveCount(3);
    await expect(offer.getByRole("radio", { name: "3. geliş" })).toBeChecked();
    await offer.locator('[data-tooth="15"]').press("Enter");
    await offer.locator('[data-treatment="extraction"]').press("Enter");
    await expect(offer.locator(".visit-head.v-3")).toHaveCount(1);
    await expect(offer.getByRole("radio", { name: "3. geliş" })).toBeChecked();
  });

test("the offer is announced again after it has written itself", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const offer = await playing(page);
  await expect(offer.locator("[data-remove]")).toHaveCount(3);
  for (const live of ["[data-total]", "[data-selection]"])
    await expect(offer.locator(live)).toHaveAttribute("aria-live", "polite");
});

test("a press without pointer or key counts and is announced while the offer writes itself", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const offer = await playing(page);
  await offer.locator('[data-tooth="11"]').evaluate((tooth: HTMLElement) => tooth.click());
  await expect(offer.locator('[data-tooth="11"]')).toHaveAttribute("aria-pressed", "true");
  for (const live of ["[data-total]", "[data-selection]"])
    await expect(offer.locator(live)).toHaveAttribute("aria-live", "polite");
});
