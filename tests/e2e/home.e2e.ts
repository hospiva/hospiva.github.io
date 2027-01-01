import { expect, type Page, test } from "./browser.ts";
import { faintWords } from "./pixels.ts";

const log = (page: Page) => page.locator("#yetki .log-row");

/** Scrolls to a share of the pinned act. */
const scrollAct = (page: Page, share: number) =>
  page.evaluate((to) => {
    const act = document.querySelector<HTMLElement>("#salon");
    if (act) scrollTo({ top: (act.offsetHeight - innerHeight) * to, behavior: "instant" });
  }, share);

for (const [device, width, height] of [
  ["phone", 390, 844],
  ["laptop", 1440, 900],
] as const) {
  test(`the first act leads from the room to the person who waits, on a ${device}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const clock = page.locator("[data-clock]");
    await expect(clock).toHaveText("6 dk");
    await expect(page.locator(".sophie")).toHaveClass(/gone/);
    await scrollAct(page, 0.9);
    await expect(clock).toHaveText("1 sa 12 dk");
    await expect(page.getByRole("heading", { name: "Bir saat geçti, kimse aramadı." })).toBeVisible();
    await expect(page.locator(".hero")).toHaveClass(/gone/);
    await scrollAct(page, 0);
    await expect(clock).toHaveText("6 dk");
    await expect(page.locator(".sophie")).toHaveClass(/gone/);
  });
}

test("the header takes the tone of the stage below it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const header = page.locator("[data-header]");
  await expect(header).toHaveAttribute("data-tone", "dark");
  await expect(header).not.toHaveClass(/solid/);
  await page.locator("#fiyatlar").evaluate((stage) => stage.scrollIntoView({ behavior: "instant" }));
  await expect(header).toHaveAttribute("data-tone", "light");
  await expect(header).toHaveClass(/solid/);
});

test("leads: assign, contact, let time pass and start again, all of it in the change log", async ({ page }) => {
  await page.goto("/");
  const row = (name: string) => page.locator(".row", { hasText: name });
  const status = page.locator("#ekran [role=status]");
  await row("Sophie Martin").getByRole("button", { name: "Sophie Martin, Ata" }).click();
  await row("Sophie Martin").getByRole("button", { name: "Deniz Yıldız" }).click();
  await expect(status).toHaveText("Sophie Martin, Deniz Yıldız adlı tercümana atandı.");
  await expect(row("Sophie Martin")).toContainText("Sorumlu: Deniz Yıldız");
  await expect(row("Sophie Martin").getByRole("button", { name: "Sophie Martin, İlk temas" })).toBeFocused();
  await expect(log(page).first()).toContainText("Sophie Martin, sorumlu tercüman");
  await expect(log(page)).toHaveCount(3);

  await row("Lukas Schneider").getByRole("button", { name: "Lukas Schneider, İlk temas" }).click();
  await row("Lukas Schneider").getByRole("radio", { name: "2 gün sonra" }).check();
  await row("Lukas Schneider").getByRole("button", { name: "Kaydet ve Hastalar’a taşı" }).click();
  await expect(status).toHaveText("Lukas Schneider Hastalar’a geçti. Sonraki takip: 2 gün sonra.");
  await expect(row("Lukas Schneider")).toHaveCount(0);
  await expect(page.locator("[data-count]")).toHaveText("2 lead ilk temas bekliyor.");

  await page.getByRole("button", { name: "10 dakika geçsin" }).click();
  await expect(row("Maria Ionescu")).toContainText("16 dk");
  await expect(row("Maria Ionescu")).toContainText("Bekliyor");
  await page.getByRole("button", { name: "10 dakika daha" }).click();
  await page.getByRole("button", { name: "Başa al" }).click();
  await expect(page.locator("[data-count]")).toHaveText("3 lead ilk temas bekliyor.");
  await expect(row("Sophie Martin")).toContainText("Havuz, atanmamış");
  await expect(row("Maria Ionescu")).toContainText("6 dk");
});

test("an assigned patient leaves the pool in the role view as well", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const seat = page.locator("#yetki [data-seat=sophie]");
  await expect(seat).toContainText("Havuzda");
  await page.getByRole("button", { name: "Sophie Martin, Ata" }).click();
  await page.locator("[data-lead=sophie]").getByRole("button", { name: "Deniz Yıldız" }).click();
  await expect(seat).toContainText("Elif görmez");
  await expect(seat).toHaveClass(/unseen/);
  await page.getByRole("button", { name: "Yönetici Can" }).click();
  await expect(seat).toContainText("Deniz’in hastası");
  await expect(page.locator("#yetki .unseen")).toHaveCount(0);
});

test("the role view plays once: the manager sees all three, then one light goes out", async ({ page }) => {
  await page.goto("/");
  const room = page.locator("#yetki [data-seats]");
  await expect(room.locator(".unseen")).toHaveCount(0);
  await room.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(room.locator(".unseen")).toHaveCount(1);
  await expect(room.locator(".unseen")).toContainText("Lukas");
});

for (const ending of ["pointerup", "pointercancel", "keyup", "contextmenu", "blur"])
  test(`the offer writes itself, and any touch leaves the finished plan, also one that ends with ${ending}`, async ({
    page,
  }) => {
    await page.goto("/");
    const total = page.locator("#teklif output");
    await expect(total).toHaveText("1.800 €");
    await page.locator("#teklif .chart-box").evaluate((node) => {
      node.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await expect(total).toHaveText("0 €");
    await expect(total).toHaveText("1.000 €");
    await page.locator("#teklif .corner").first().dispatchEvent("pointerdown");
    await page.evaluate((type) => dispatchEvent(new Event(type)), ending);
    await expect(total).toHaveText("1.800 €");
  });

test("the offer: teeth, visit and treatment make a line, and the lines open on a phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const offer = page.locator("#teklif .offer");
  const fold = offer.getByRole("button", { name: "3 kalem, 2 geliş" });
  await expect(offer.locator(".ln")).toHaveCount(3);
  await expect(offer.locator(".ln").first()).toBeHidden();
  await fold.click();
  await expect(offer.locator(".ln").first()).toBeVisible();

  const region = offer.getByRole("group", { name: "Şemanın görünen bölümü" });
  await expect(offer.locator("[data-tooth='11']")).toBeHidden();
  await region.getByRole("button", { name: "Ön", exact: true }).click();
  await expect(offer.locator("[data-tooth='11']")).toBeVisible();
  await expect(offer.locator("[data-tooth='16']")).toBeHidden();

  await offer.getByRole("button", { name: "Seçimi temizle" }).click();
  await offer.locator(".treat", { hasText: "Diş çekimi" }).click();
  await expect(offer.locator("[data-selection]")).toHaveText("Önce bir dişe dokunun, sonra tedaviyi seçin.");
  await offer.locator("[data-tooth='11']").click();
  await offer.getByRole("radio", { name: "3. geliş" }).check();
  await offer.locator(".treat", { hasText: "Diş çekimi" }).click();
  await expect(offer.locator("output")).toHaveText("1.840 €");
  await expect(offer.locator("[data-tooth='11']")).toHaveAccessibleName("Diş 11, üst sağ orta kesici, diş çekimi");
  await expect(offer.getByText("4 kalem, 3 geliş")).toBeVisible();
  await offer.getByRole("button", { name: "Diş çekimi satırını kaldır" }).click();
  await expect(offer.locator("output")).toHaveText("1.800 €");
});

test("approval: the door follows the decision, and a later change takes it back", async ({ page }) => {
  await page.goto("/");
  const gate = page.locator("#onay");
  const act = (name: string) => gate.getByRole("button", { name }).click();
  const note = gate.getByRole("status");
  await expect(gate).toHaveAttribute("data-at", "seat");
  // The next button takes the focus over for the keyboard. Safari gives a button no focus on a click.
  await gate.getByRole("button", { name: "Onayla" }).press("Enter");
  await expect(gate).toHaveAttribute("data-at", "door");
  await expect(gate.getByRole("button", { name: "Gönderildi olarak işaretle" })).toBeFocused();
  await act("Kron ekle, 160 €");
  await expect(note).toHaveText("Tutar 1.960 € oldu, onay düştü. Teklif yeniden sizi bekliyor.");
  await expect(gate).toHaveAttribute("data-at", "seat");
  await act("Onayla");
  await act("Gönderildi olarak işaretle");
  await act("Revize et, v2");
  await expect(gate.locator("[data-version]")).toHaveText("v2");
  await expect(log(page)).toHaveCount(4);
  await gate.getByRole("radio", { name: "%25" }).check();
  await expect(note).toHaveText("%20’nin üstü kabul edilmez. Bu tavanı da siz koyarsınız.");
  await expect(gate.locator("[data-actions]")).toBeHidden();
  await gate.getByRole("radio", { name: "%5", exact: true }).check();
  await expect(gate).toHaveAttribute("data-at", "door");
});

test("the rules after an approval open on a phone on request", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const rule = page.getByText("Onaydan sonra tutar değişirse onay düşer, yeniden istenir.");
  await expect(rule).toBeHidden();
  await page.getByRole("button", { name: "Onaydan sonra ne olur?" }).click();
  await expect(rule).toBeVisible();
});

test("a wide screen shows the first answer, a phone only the questions", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("#sorular details[open]")).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await expect(page.locator("#sorular details[open]")).toHaveCount(0);
});

test("the visitor’s own phone counts the minutes on the page", async ({ page }) => {
  await page.clock.install();
  await page.goto("/");
  const stage = page.locator("#iletisim");
  await expect(stage.getByRole("heading", { level: 2 })).toHaveText("Bu sayfayı yeni açtınız.");
  await page.clock.fastForward("04:06");
  await expect(stage.getByRole("heading", { level: 2 })).toHaveText("Bu sayfayı açalı 4 dakika oldu.");
  await expect(stage.locator(".dawn-tag")).toContainText("4 dk");
  await page.clock.fastForward("01:01:00");
  await expect(stage.getByRole("heading", { level: 2 })).toHaveText("Bu sayfayı açalı 1 sa 5 dk oldu.");
});

const closing = [
  [930, 640],
  [1000, 700],
  [1024, 690],
  [1080, 715],
  [1100, 720],
  [1112, 735],
  [1133, 650],
  [1180, 745],
  [1220, 860],
  [1280, 768],
  [1366, 1024],
] as const;
for (const balanced of [true, false])
  test(`the closing sentence ends before the time above the visitor’s phone, ${balanced ? "with" : "without"} balanced lines`, async ({
    page,
  }) => {
    if (!balanced)
      // Older tablets do not know text-wrap.
      await page.route("**/*.css", async (route) => {
        const response = await route.fetch();
        const css = await response.text();
        await route.fulfill({ response, body: css.replaceAll("text-wrap:", "unknown-wrap:") });
      });
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const stage = page.locator("#iletisim");
    if (!balanced)
      expect(
        await stage
          .locator(".dawn-copy p")
          .first()
          .evaluate((node) => getComputedStyle(node).textWrap),
      ).toMatch(/^wrap/);
    // Without balanced lines the narrowest window leaves less room than this, no tablet is that small.
    const sizes = balanced ? [[900, 600] as const, ...closing] : closing;
    for (const [waited, wait, least, windows] of [
      ["0 dk", "00", 16, sizes],
      ["12 dk", "12:06", 16, sizes],
      [
        "1 sa 5 dk",
        "53:00",
        16,
        [
          [900, 600],
          [932, 430],
          [1024, 690],
          [1080, 715],
          [1280, 768],
        ],
      ],
      // Two digits make the time wider, so less room is left.
      [
        "1 sa 48 dk",
        "43:00",
        4,
        [
          [1001, 600],
          [1024, 701],
        ],
      ],
    ] as const) {
      await page.clock.fastForward(wait);
      await expect(stage.locator("[data-waited]")).toHaveText(waited);
      for (const [width, height] of windows) {
        await page.setViewportSize({ width, height });
        const { gap, rows } = await stage.evaluate((node) => {
          const linesOf = (selector: string) =>
            [...node.querySelectorAll(selector)].flatMap((part) => {
              const range = document.createRange();
              range.selectNodeContents(part);
              return [...range.getClientRects()];
            });
          const text = linesOf(".dawn-copy [data-text]");
          const tag = linesOf(".dawn-tag > *");
          const gaps = text.flatMap((line) =>
            tag.map((part) => Math.max(part.left - line.right, part.top - line.bottom, line.top - part.bottom)),
          );
          return { gap: Math.round(Math.min(...gaps)), rows: text.length };
        });
        expect.soft(gap, `${width}x${height}, ${waited}: gap`).toBeGreaterThanOrEqual(least);
        // A third line would stand on the chairs.
        expect.soft(rows, `${width}x${height}, ${waited}: lines`).toBe(2);
      }
    }
  });

test("the closing sentence can be read above the chairs in low windows", async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  const stage = page.locator("#iletisim");
  const sentence = stage.locator(".dawn-copy [data-text]");
  for (const [waited, wait] of [
    ["0 dk", "00"],
    ["12 dk", "12:06"],
  ] as const) {
    await page.clock.fastForward(wait);
    await expect(stage.locator("[data-waited]")).toHaveText(waited);
    for (const [width, height] of [
      [932, 430],
      [956, 440],
      [1100, 600],
    ] as const) {
      await page.setViewportSize({ width, height });
      await sentence.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(stage.locator(".dawn-pic img")).toHaveJSProperty("complete", true);
      await stage.locator(".dawn-pic img").evaluate((image: HTMLImageElement) => image.decode());
      expect.soft(await faintWords(page, sentence, 4.5), `${width}x${height}, ${waited}`).toEqual({});
    }
  }
});

for (const route of ["/", "/nasil-calisir/"])
  test(`${route}: a click on the middle of a tooth reaches this tooth`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(route);
    // The room that a classic scroll bar takes from the page, it counts into the width of the window.
    await page.evaluate(() => document.documentElement.style.setProperty("margin-right", "17px"));
    const chart = page.locator(".chart");
    for (const width of [768, 1000, 1024, 1084, 1085, 1086, 1101, 1102, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const missed = await chart.evaluate((node) => {
        node.scrollIntoView({ block: "center", behavior: "instant" });
        return [...node.querySelectorAll<HTMLElement>("[data-tooth]")]
          .filter((tooth) => {
            const box = tooth.querySelector(".box")?.getBoundingClientRect();
            if (!box) return true;
            return !tooth.contains(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2));
          })
          .map((tooth) => tooth.dataset["tooth"]);
      });
      expect.soft(missed, `${width}px`).toEqual([]);
    }
  });
