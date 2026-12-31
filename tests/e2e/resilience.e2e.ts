import { expect, type Page, test } from "./browser.ts";

const parts = (page: Page) => page.evaluate(() => document.documentElement.className);

test("without its main script a page stands there as without any script", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(/_astro\/Page\..*\.js$/, (route) => route.abort());
  await page.goto("/fiyatlar/");
  expect(await parts(page)).toBe("");
  for (const name of ["Tek Klinik", "Geniş Ekip", "Çok Şube"])
    await expect(page.getByRole("article", { name }).first()).toBeVisible();
  await page.goto("/");
  expect(await parts(page)).toBe("");
  await expect(page.locator(".menu-btn")).toBeHidden();
  const act = await page.locator("#salon .pin").evaluate((pin) => getComputedStyle(pin).position);
  expect(act).not.toBe("sticky");
});

test("a part that fails stays alone and reports its error", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route(
    (url) => url.pathname === "/",
    async (route) => {
      const response = await route.fetch();
      const html = await response.text();
      await route.fulfill({ response, body: html.replace(/data-offer="[^"]*"/, 'data-offer="broken"') });
    },
  );
  const errors: Error[] = [];
  page.on("pageerror", (error) => errors.push(error));
  await page.goto("/");
  await expect.poll(() => errors.map(({ name }) => name)).toEqual(["SyntaxError"]);
  await expect(page.locator("#teklif [data-tooth]").first()).toBeDisabled();
  // What starts after the offer works, and so do the scenes that follow the scroll position.
  await expect(page.locator("#film [data-play]")).toBeEnabled();
  const helper = page.locator(".helper");
  await helper.getByRole("radio", { name: "Yazılı teklif" }).check();
  await expect(helper.locator(".helper-msg")).not.toHaveText("Merhaba, Hospiva demosu için yazıyorum.");
  await page.evaluate(() => {
    const act = document.querySelector<HTMLElement>("#salon");
    if (act) scrollTo({ top: (act.offsetHeight - innerHeight) * 0.9, behavior: "instant" });
  });
  await expect(page.locator("[data-clock]")).toHaveText("1 sa 12 dk");
});

test("a scene that fails while scrolling reports once and leaves the other scenes running", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors: string[] = [];
  page.on("pageerror", ({ message }) => errors.push(message));
  await page.goto("/");
  const header = page.locator("[data-header]");
  await expect(header).toHaveAttribute("data-tone", "dark");
  await page.locator("#salon .pin").evaluate((pin) => {
    Object.defineProperty(pin, "clientHeight", {
      get() {
        throw new Error("broken scene");
      },
    });
  });
  await page.mouse.wheel(0, 100);
  await expect.poll(() => errors).toEqual(["broken scene"]);
  await page.locator("#fiyatlar").evaluate((stage) => stage.scrollIntoView({ behavior: "instant" }));
  await expect(header).toHaveAttribute("data-tone", "light");
  expect(errors).toEqual(["broken scene"]);
});

test("the choices a browser restores and the result belong together", async ({ page }) => {
  await page.goto("/");
  const helper = page.locator(".helper");
  const gate = page.locator("#onay");
  await helper.getByRole("radio", { name: "Birden çok şube" }).check();
  await helper.getByRole("radio", { name: "Yazılı teklif" }).check();
  const message = await helper.locator(".helper-msg").innerText();
  await gate.getByRole("radio", { name: "%25" }).check();
  await page.goto("/gizlilik/");
  await page.goBack();
  const chosen = helper.getByRole("radio", { name: "Birden çok şube" });
  await expect(helper.locator(".helper-msg")).toBeAttached();
  await page.waitForLoadState("load");
  if (await chosen.isChecked()) await expect(helper.locator(".helper-msg")).toHaveText(message);
  else await expect(helper.locator(".helper-msg")).toHaveText("Merhaba, Hospiva demosu için yazıyorum.");
  const over = await gate.getByRole("radio", { name: "%25" }).isChecked();
  await expect(gate.locator("[data-discount]")).toContainText(over ? "25" : "10");
  test.info().annotations.push({ type: "restored", description: String(over) });

  await page.goto("/hasta-verisi/");
  const panel = page.locator("[data-handover]");
  await panel.getByRole("radio", { name: "Can Demir" }).check();
  await page.goto("/gizlilik/");
  await page.goBack();
  await page.waitForLoadState("load");
  const restored = await panel.getByRole("radio", { name: "Can Demir" }).isChecked();
  await expect(panel.locator("[data-confirm]")).toBeEnabled({ enabled: restored });
});

for (const reducedMotion of ["no-preference", "reduce"] as const)
  test(`a treatment goes to the visit that a browser restores, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto("/");
    const offer = page.locator("#teklif");
    const third = offer.getByRole("radio", { name: "3. geliş" });
    await third.check();
    await page.goto("/gizlilik/");
    await page.goBack();
    await page.waitForLoadState("load");
    const restored = await third.isChecked();
    test.info().annotations.push({ type: "restored", description: String(restored) });
    await offer.locator('[data-tooth="11"]').press("Enter");
    await offer.locator('[data-treatment="extraction"]').press("Enter");
    await expect(third).toBeChecked({ checked: restored });
    await expect(offer.locator(".visit-head.v-3")).toHaveCount(restored ? 1 : 0);
  });
