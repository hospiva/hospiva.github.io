import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { priceLabels, withVat, yearlyPrice } from "../../src/model/pricing.ts";

const { packages, terms, labels, payment, questions } = tr.pricing;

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

const plain = (text: string | undefined) => text?.replaceAll("\u00a0", " ");

test("prices read in the Turkish number format, net first and gross below", () => {
  const [, team] = packages;
  if (!team) throw new Error("a package is missing");
  const one = priceLabels(team, labels, terms);
  expect(Object.fromEntries(Object.entries(one).map(([key, text]) => [key, plain(text)]))).toEqual({
    monthly: "10.900",
    monthlyGross: "KDV dahil 13.080 TL",
    yearly: "Yıllık peşin: 109.000 TL + KDV",
    yearlyGross: "KDV dahil 130.800 TL, kurulum dahil",
    setup: "15.000 TL + KDV",
    setupGross: "KDV dahil 18.000 TL",
    users: "8 kullanıcı",
  });
  expect(one.yearly).toContain("109.000\u00a0TL\u00a0+\u00a0KDV");
});

test("the sentences about payment carry the same amounts", () => {
  const rows = Object.fromEntries(payment.rows.map(({ title, text }) => [title, plain(text)]));
  expect(rows["Aylık"]).toEndWith(
    "Tek Klinik ve Geniş Ekip’te 15.000 TL + KDV (KDV dahil 18.000 TL), Çok Şube’de 30.000 TL + KDV (KDV dahil 36.000 TL).",
  );
  expect(rows["Ek kullanıcı"]).toStartWith(
    "Ayda 1.200 TL + KDV (KDV dahil 1.440 TL), yıllık peşin 12.000 TL + KDV (KDV dahil 14.400 TL).",
  );
  expect(plain(questions[3]?.answer)).toStartWith(
    "Tek Klinik’e bir kullanıcı eklersiniz: ayda 6.100 TL + KDV, KDV dahil 7.320 TL.",
  );
});

test("titles and descriptions of the pages name no price", () => {
  for (const { meta } of [tr.home, tr.howItWorks, tr.patientData, tr.pricing, tr.demo, tr.privacy, tr.notFound])
    expect(`${meta.title} ${meta.description}`).not.toMatch(/TL|\d\.\d{3}|€/);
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
