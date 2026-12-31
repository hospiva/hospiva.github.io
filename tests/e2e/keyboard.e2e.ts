import { expect, type Page, test } from "@playwright/test";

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
