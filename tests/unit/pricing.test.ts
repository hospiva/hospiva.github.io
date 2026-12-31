import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { priceLabels, withVat, yearlyPrice } from "../../src/model/pricing.ts";

const { packages, terms, labels, rows, questions } = tr.pricing;

test("net and gross amounts of all packages", () => {
  expect(
    packages.map((one) => [
      one.name,
      one.users,
      one.monthly,
      withVat(one.monthly, terms),
      yearlyPrice(one.monthly, terms),
      withVat(yearlyPrice(one.monthly, terms), terms),
      one.setupFee,
      withVat(one.setupFee, terms),
    ]),
  ).toEqual([
    ["Tek Klinik", 3, 4900, 5880, 49000, 58800, 15000, 18000],
    ["Geniş Ekip", 8, 10900, 13080, 109000, 130800, 15000, 18000],
    ["Çok Şube", 20, 23900, 28680, 239000, 286800, 30000, 36000],
  ]);
});

test("prices read in the Turkish number format, net first and gross below", () => {
  expect(packages.map((one) => priceLabels(one, labels, terms))[1]).toEqual({
    monthly: "10.900 TL + KDV / ay",
    monthlyGross: "KDV dahil 13.080 TL",
    yearly: "Yıllık peşin: 109.000 TL + KDV",
    yearlyGross: "KDV dahil 130.800 TL, kurulum dahil",
    users: "8 kullanıcı",
  });
});

test("the sentences below the packages carry the same amounts", () => {
  expect(rows.monthly).toEndWith(
    "Tek Klinik ve Geniş Ekip’te 15.000 TL + KDV (KDV dahil 18.000 TL), Çok Şube’de 30.000 TL + KDV (KDV dahil 36.000 TL).",
  );
  expect(rows.extraUser).toStartWith(
    "Ek kullanıcı: ayda 1.200 TL + KDV (KDV dahil 1.440 TL), yıllık peşin 12.000 TL + KDV (KDV dahil 14.400 TL).",
  );
  expect(questions[3]?.answer).toStartWith(
    "Tek Klinik’e bir kullanıcı eklersiniz: ayda 6.100 TL + KDV, KDV dahil 7.320 TL.",
  );
});

test("eight people cost the same in the first two packages, as the answer says", () => {
  const [small, team] = packages;
  if (!small || !team) throw new Error("a package is missing");
  expect(small.monthly + (8 - small.users) * terms.extraUser).toBe(team.monthly);
  expect(team.users).toBe(8);
});

test("one package is recommended, by fit and not by popularity", () => {
  expect(packages.flatMap((one) => one.label ?? [])).toEqual(["Birden çok tercümanınız varsa"]);
});
