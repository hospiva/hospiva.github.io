import { expect, test } from "@playwright/test";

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
