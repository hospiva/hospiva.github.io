import { expect, test } from "@playwright/test";

test("how it works: Sophie is assigned, called, and leaves the list", async ({ page }) => {
  await page.goto("/nasil-calisir/");
  const [, assignment, call] = await page.locator("[data-leads]").all();
  if (!assignment || !call) throw new Error("The lists are missing");
  await assignment.getByRole("button", { name: "Elif Kaya" }).click();
  await expect(assignment.getByRole("status")).toHaveText("Sophie Martin, Elif Kaya adlı tercümana atandı.");
  await call.getByRole("button", { name: "Kaydet ve Hastalar’a taşı" }).click();
  await expect(call.getByRole("status")).toHaveText("Sophie Martin Hastalar’a geçti. Sonraki takip: 2 gün sonra.");
  await expect(call.getByText("Hepsiyle ilk temas kuruldu")).toBeVisible();
});

test("how it works: the preselected follow-up is the day on which the story goes on", async ({ page }) => {
  await page.goto("/nasil-calisir/");
  const day = (id: string) => page.locator(".mo", { has: page.locator(`#${id}`) }).locator(".when i");
  await expect(day("an-3")).toHaveText("Salı");
  await expect(day("an-4")).toHaveText("Perşembe");
  for (const id of ["an-2", "an-3"])
    await expect(page.locator(`[name^="${id}-"][name$="-next"]:checked`)).toHaveValue("2 gün sonra");
});

test("how it works: postponing needs a reason", async ({ page }) => {
  await page.goto("/nasil-calisir/");
  const task = page.locator("[data-follow-up]");
  const toggle = task.locator("[data-toggle]");
  await toggle.click();
  await expect(toggle).toHaveText("Vazgeç");
  const confirm = task.locator("[data-confirm]");
  await expect(confirm).toBeDisabled();
  await task.getByRole("radio", { name: "Belge bekleniyor" }).check();
  await confirm.click();
  await expect(task.getByRole("status")).toHaveText(
    "Yarın 10:00’a ertelendi. Neden: Belge bekleniyor. Geçmişe yazıldı.",
  );
  await expect(toggle).toHaveText("Ertele");
  await expect(toggle).toBeFocused();
});

test("how it works: three marked taps write the offer", async ({ page }) => {
  await page.goto("/nasil-calisir/");
  const offer = page.locator("[data-offer]");
  const total = offer.locator("output");
  await expect(total).toHaveText("0 €");
  await expect(offer.locator("[data-selection]")).toHaveText("16 ve 26 seçili. İmplanta dokunun.");
  for (const [treatment, sum] of [
    ["İmplant", "1.000 €"],
    ["Kanal tedavisi", "1.160 €"],
    ["Zirkonyum kron", "1.800 €"],
  ] as const) {
    await expect(offer.locator(".treat.next")).toContainText(treatment);
    await offer.locator(".treat.next").click();
    await expect(total).toHaveText(sum);
  }
  await expect(offer.locator(".treat.next")).toHaveCount(0);
});

test("patient data: each role sees its own room", async ({ page }) => {
  await page.goto("/hasta-verisi/");
  const head = page.locator(".pg-role");
  const lukas = head.locator("[data-seat=lukas]");
  await expect(lukas).toContainText("Elif görmez");
  await expect(head).toHaveAttribute("data-look", "interpreter");
  for (const role of ["Yönetici", "Admin"]) {
    await head.getByRole("button", { name: role }).click();
    await expect(lukas).toContainText("Deniz’in hastası");
  }
  await expect(head).toHaveAttribute("data-look", "admin");
});

test("patient data: an account closes only when somebody takes over", async ({ page }) => {
  await page.goto("/hasta-verisi/");
  const panel = page.locator("[data-handover]");
  const confirm = panel.getByRole("button", { name: "Devret ve pasife al" });
  await expect(confirm).toBeDisabled();
  await panel.getByRole("radio", { name: "Can Demir" }).check();
  await confirm.click();
  await expect(panel.getByRole("status")).toHaveText("İki hasta Can Demir adına geçti. Elif Kaya’nın hesabı pasif.");
  await expect(panel.locator("[data-owner]")).toHaveText(["Can Demir", "Can Demir"]);
  await expect(confirm).toBeDisabled();
});
