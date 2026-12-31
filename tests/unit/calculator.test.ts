import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { calculatorResult, formatAmount, parseAmount, patientsNeeded } from "../../src/model/calculator.ts";

test("amounts are read the way they are written in Turkish", () => {
  expect(["30000", "30.000", " 30.000 TL ", "1.234.567,50", "0,5"].map(parseAmount)).toEqual([
    30000, 30000, 30000, 1234567.5, 0.5,
  ]);
  expect(["", "  ", "0", "0,00", "-5", "abc", "1.5", "12,345", "1e5"].map(parseAmount)).toEqual(
    Array.from({ length: 9 }, () => null),
  );
});

test("the field shows whole amounts in groups of three while the visitor types", () => {
  expect(["3", "3000", "30.0005", "1234,50", "12a3", "00", "", "-5", "12345678901"].map(formatAmount)).toEqual([
    "3",
    "3.000",
    "300.005",
    "1.234,50",
    "123",
    "0",
    "",
    "5",
    "123.456.789",
  ]);
  expect(formatAmount("7000,505,1")).toBe("7.000,50");
});

test("an amount with a comma stays the same amount while it is typed", () => {
  const typed = "7000,50".split("").reduce((field, key) => formatAmount(field + key), "");
  expect(typed).toBe("7.000,50");
  expect(parseAmount(typed)).toBe(7000.5);
  expect(parseAmount("7.000,")).toBe(7000);
});

test("the number of patients is rounded up", () => {
  expect(patientsNeeded(130800, 130800)).toBe(1);
  expect(patientsNeeded(130800, 130799)).toBe(2);
  expect(patientsNeeded(130800, 43600)).toBe(3);
  expect(patientsNeeded(130800, 200000)).toBe(1);
  expect(patientsNeeded(58800, 0.1)).toBe(588000);
});

test("the result names the package, and there is none without an amount", () => {
  const text = (amount: string, index = 1) => {
    const one = tr.pricing.packages[index];
    if (!one) throw new Error("no package");
    const result = calculatorResult(amount, one, tr.pricing.terms, tr.pricing.calculator);
    return result && [result.before, result.patients, result.after].join(" ");
  };
  expect(text("130.800")).toBe("Yazdığınız tutarla, Geniş Ekip paketinin bir yılı KDV dahil 1 hastayla karşılanır.");
  expect(text("30.000")).toBe("Yazdığınız tutarla, Geniş Ekip paketinin bir yılı KDV dahil 5 hastayla karşılanır.");
  expect(text("30.000", 0)).toContain("Tek Klinik paketinin bir yılı KDV dahil 2 hastayla");
  expect(text("100", 2)).toContain("2.868 hastayla");
  expect(text("")).toBeNull();
  expect(text("0")).toBeNull();
});
