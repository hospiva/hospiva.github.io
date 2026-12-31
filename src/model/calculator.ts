import { type PricePackage, type PriceTerms, withVat, yearlyPrice } from "./pricing.ts";
import { fill, wholeNumber } from "./text.ts";

/** Reads "30.000", "30000" or "1.234,50 TL". Everything else, and zero, is no amount. */
export function parseAmount(input: string): number | null {
  const text = input.trim().replace(/\s*TL$/i, "");
  if (!/^(\d+|\d{1,3}(\.\d{3})+)(,\d{0,2})?$/.test(text)) return null;
  const amount = Number(text.replaceAll(".", "").replace(",", "."));
  return amount > 0 ? amount : null;
}

/** Patients that cover the price, counted in the smallest coin so that no rounding error adds a patient. */
export const patientsNeeded = (price: number, amount: number): number =>
  Math.ceil(Math.round(price * 100) / Math.round(amount * 100));

/** Amounts of up to nine digits and two behind the comma, as the field writes them while the visitor types. */
export function formatAmount(input: string): string {
  const [whole = "", ...rest] = input.split(",").map((part) => part.replaceAll(/\D/g, ""));
  if (whole === "") return "";
  const coins = rest.length > 0 ? `,${rest.join("").slice(0, 2)}` : "";
  return wholeNumber(Number(whole.slice(0, 9))) + coins;
}

export interface CalculatorCopy {
  result: { before: string; patients: string; after: string };
}

/** The sentence below the field in three parts, or null while there is no amount. */
export function calculatorResult(
  input: string,
  one: Pick<PricePackage, "name" | "monthly">,
  terms: PriceTerms,
  { result }: CalculatorCopy,
): CalculatorCopy["result"] | null {
  const amount = parseAmount(input);
  if (amount === null) return null;
  const patients = patientsNeeded(withVat(yearlyPrice(one.monthly, terms), terms), amount);
  return {
    before: fill(result.before, { package: one.name }),
    patients: fill(result.patients, { patients: wholeNumber(patients) }),
    after: result.after,
  };
}
