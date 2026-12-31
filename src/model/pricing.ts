import { fill, money } from "./text.ts";

export interface PriceTerms {
  currency: string;
  vatPercent: number;
  /** Months that a year costs when it is paid in advance. */
  monthsPerYear: number;
  /** Net monthly price of each further user. */
  extraUser: number;
}

/** All amounts are net. Yearly and gross amounts are computed, so that a price stands in one place. */
export interface PricePackage {
  name: string;
  /** One line about who the package is for. */
  audience: string;
  /** Set on the highlighted package only. It says whom it fits, not how popular it is. */
  label: string | null;
  monthly: number;
  /** Paid once with monthly payment, included in the yearly price. */
  setupFee: number;
  users: number;
  features: readonly string[];
  action: string;
  whatsappText: string;
}

export const withVat = (net: number, { vatPercent }: Pick<PriceTerms, "vatPercent">): number =>
  Math.round(net * (100 + vatPercent)) / 100;

export const yearlyPrice = (monthly: number, { monthsPerYear }: Pick<PriceTerms, "monthsPerYear">): number =>
  monthly * monthsPerYear;

type LabelKey = "monthly" | "monthlyGross" | "yearly" | "yearlyGross" | "users";

export function priceLabels(
  one: PricePackage,
  copy: Record<LabelKey, string>,
  terms: PriceTerms,
): Record<LabelKey, string> {
  const price = (template: string, amount: number) => fill(template, { price: money(amount, terms.currency) });
  const yearly = yearlyPrice(one.monthly, terms);
  return {
    monthly: price(copy.monthly, one.monthly),
    monthlyGross: price(copy.monthlyGross, withVat(one.monthly, terms)),
    yearly: price(copy.yearly, yearly),
    yearlyGross: price(copy.yearlyGross, withVat(yearly, terms)),
    users: fill(copy.users, { count: one.users }),
  };
}
