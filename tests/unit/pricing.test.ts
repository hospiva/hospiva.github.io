import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { priceLabels } from "../../src/model/pricing.ts";
import { testPackages } from "../fixtures/packages.ts";

test("prices use the Turkish number format and one currency", () => {
  const [first] = testPackages;
  if (!first) throw new Error("no test package");
  expect(priceLabels(first, { ...tr.pricing, currency: "TL" })).toEqual({
    monthly: "1.234 TL / ay",
    yearly: "12.340 TL / yıl",
    users: "3 kullanıcı dahil",
    extraUser: "Ek kullanıcı: 111 TL / ay",
  });
});

test("the shipped packages are complete and at most one is highlighted", () => {
  const { packages } = tr.pricing;
  expect(packages.filter((one) => one.highlighted).length).toBeLessThanOrEqual(1);
  expect(new Set(packages.map((one) => one.name)).size).toBe(packages.length);
  for (const one of packages) {
    expect(one.name).not.toStartWith("Test");
    expect(one.features.length).toBeGreaterThan(0);
    for (const amount of [one.monthly, one.yearly, one.users, one.extraUser]) expect(amount).toBeGreaterThanOrEqual(0);
  }
});
