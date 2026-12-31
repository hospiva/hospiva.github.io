import { type PricePackage, type PriceTerms, withVat, yearlyPrice } from "./pricing.ts";
import { fill, wholeNumber } from "./text.ts";

/** Reads "30.000", "30000" or "1.234,50 TL". Everything else, and zero, is no amount. */
export function parseAmount(input: string): number | null {
  const text = input.trim().replace(/\s*TL$/i, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{1,2})?$/.test(text)) return null;
  const amount = Number(text.replaceAll(".", "").replace(",", "."));
  return amount > 0 ? amount : null;
}

/** Patients that cover the price, counted in the smallest coin so that no rounding error adds a patient. */
export const patientsNeeded = (price: number, amount: number): number =>
  Math.ceil(Math.round(price * 100) / Math.round(amount * 100));

/** The sentence below the field, or null while there is no amount. */
export function calculatorText(
  input: string,
  one: PricePackage,
  terms: PriceTerms,
  copy: { result: string },
): string | null {
  const amount = parseAmount(input);
  if (amount === null) return null;
  const patients = patientsNeeded(withVat(yearlyPrice(one.monthly, terms), terms), amount);
  return fill(copy.result, { package: one.name, patients: wholeNumber(patients) });
}
