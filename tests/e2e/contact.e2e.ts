import { expect, type Page, test } from "./browser.ts";

const messageOf = async (page: Page, link: string) =>
  new URL((await page.locator(link).getAttribute("href")) ?? "").searchParams.get("text");

for (const route of ["/", "/demo/"]) {
  test(`${route}: two choices write the message`, async ({ page }) => {
    await page.goto(route);
    const helper = page.locator(".helper");
    const message = helper.locator(".helper-msg");
    await expect(message).toHaveText("Merhaba, Hospiva demosu için yazıyorum.");
    await helper.getByRole("radio", { name: "Yazılı teklif" }).check();
    await expect(message).toHaveText(
      "Merhaba, Hospiva için yazıyorum. Bize uyan paket için yazılı teklif rica ediyoruz.",
    );
    await helper.getByRole("radio", { name: "Birden çok şube" }).check();
    const text =
      "Merhaba, Hospiva’yı birden çok şubede kullanacağız. Bize uyan paket için yazılı teklif rica ediyoruz.";
    await expect(message).toHaveText(text);
    expect(await messageOf(page, "[data-send]")).toBe(text);
  });
}

test("the pages open WhatsApp with the message that fits them", async ({ page }) => {
  await page.goto("/hasta-verisi/");
  expect(await messageOf(page, ".top-cta")).toContain("hasta verisini kimin gördüğü");
  expect(await messageOf(page, ".close [data-primary]")).toContain("hasta verisini kimin gördüğü");
  await page.goto("/nasil-calisir/");
  expect(await messageOf(page, ".close [data-primary]")).toContain("Sophie örneğini inceledim");
});

test.describe("the bar of small screens", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const bar = (page: Page) => page.getByRole("complementary", { name: "Hızlı iletişim" });

  test("comes after the first screen and leaves for the buttons of the page", async ({ page }) => {
    await page.goto("/");
    await expect(bar(page)).toBeHidden();
    await page.locator("#ekran").evaluate((stage) => stage.scrollIntoView({ behavior: "instant" }));
    await expect(bar(page)).toBeVisible();
    await page.locator(".helper [data-send]").evaluate((button) => {
      button.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await expect(bar(page)).toBeHidden();
  });

  for (const [time, open] of [
    ["2026-12-30T10:00:00+03:00", true],
    ["2026-12-30T19:00:00+03:00", false],
    ["2027-01-02T10:00:00+03:00", false],
  ] as const) {
    test(`offers ${open ? "a call" : "only a message"} on ${time}`, async ({ page }) => {
      await page.clock.install({ time: new Date(time) });
      await page.goto("/demo/");
      await expect(page.locator(".now")).toHaveText(
        open
          ? "Şu an mesai saati, arayabilirsiniz."
          : "Şu an mesai dışı. WhatsApp’tan yazın, mesai içinde cevaplayalım.",
      );
      await page.locator(".order").evaluate((stage) => stage.scrollIntoView({ behavior: "instant" }));
      await expect(bar(page)).toBeVisible();
      await expect(bar(page).getByRole("link", { name: /Telefonla arayın/ })).toBeVisible({ visible: open });
      await expect(bar(page).getByText("Mesai içinde cevaplarız.")).toBeVisible({ visible: !open });
    });
  }

  test("stays away from wide screens and from the pages without it", async ({ page }) => {
    await page.goto("/gizlilik/");
    await expect(page.locator("[data-contact-bar]")).toHaveCount(0);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/fiyatlar/");
    await page.locator(".every").evaluate((stage) => stage.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator("[data-contact-bar]")).toBeHidden();
  });
});

test("on a public holiday the site offers the message and no call", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-01-01T10:00:00+03:00"));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/");
  await expect(page.locator("[data-office-now]")).toHaveText(
    "Şu an mesai dışı. WhatsApp’tan yazın, mesai içinde cevaplayalım.",
  );
  await expect(page.locator("[data-contact-bar] [data-call]")).toBeHidden();
  await expect(page.locator("[data-contact-bar] [data-note]")).toHaveText("Mesai içinde cevaplarız.");
});

test("an open page notices the end of the office hours", async ({ page }) => {
  await page.clock.install({ time: new Date("2027-01-04T17:59:30+03:00") });
  await page.goto("/demo/");
  const now = page.locator("[data-office-now]");
  const call = page.locator("[data-contact-bar] [data-call]");
  await expect(now).toHaveText("Şu an mesai saati, arayabilirsiniz.");
  await expect(call).not.toHaveAttribute("hidden");
  await page.clock.runFor(60_000);
  await expect(now).toHaveText("Şu an mesai dışı. WhatsApp’tan yazın, mesai içinde cevaplayalım.");
  await expect(call).toHaveAttribute("hidden");
});

for (const route of ["/", "/demo/"])
  test(`${route}: the message is not written again while the page loads`, async ({ page }) => {
    await page.addInitScript(() => {
      new MutationObserver((changes) => {
        for (const { target, removedNodes } of changes)
          if (removedNodes.length > 0 && target instanceof HTMLElement && target.matches("[data-text]"))
            target.dataset["again"] = "";
      }).observe(document, { childList: true, subtree: true });
    });
    await page.goto(route);
    const message = page.locator(".helper [data-text]");
    await expect(message).toHaveText("Merhaba, Hospiva demosu için yazıyorum.");
    await expect(message).not.toHaveAttribute("data-again");
    await page.locator(".helper").getByRole("radio", { name: "Yazılı teklif" }).check();
    await expect(message).toHaveAttribute("data-again");
  });
