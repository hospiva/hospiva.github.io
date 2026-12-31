import { fill, money, wholeNumber } from "./text.ts";

export interface PriceTerms {
  currency: string;
  vatPercent: number;
  /** Months that a year costs when it is paid in advance. */
  monthsPerYear: number;
  /** Net monthly price of each further user. */
  extraUser: number;
}

export type PackageFeature = "branches" | "setup" | "import" | "form" | "training";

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
  features: Record<PackageFeature, string>;
  action: string;
  whatsappText: string;
}

export const withVat = (net: number, { vatPercent }: Pick<PriceTerms, "vatPercent">): number =>
  Math.round(net * (100 + vatPercent)) / 100;

export const yearlyPrice = (monthly: number, { monthsPerYear }: Pick<PriceTerms, "monthsPerYear">): number =>
  monthly * monthsPerYear;

interface LabelCopy {
  net: string;
  gross: string;
  yearly: string;
  yearlyGross: string;
  users: string;
}

/** The net monthly amount comes without its unit, because the page shows it in large figures. */
export function priceLabels(one: PricePackage, copy: LabelCopy, terms: PriceTerms) {
  const net = (amount: number) => fill(copy.net, { price: money(amount, terms.currency) });
  const gross = (amount: number) => fill(copy.gross, { price: money(withVat(amount, terms), terms.currency) });
  const yearly = yearlyPrice(one.monthly, terms);
  return {
    monthly: wholeNumber(one.monthly),
    monthlyGross: gross(one.monthly),
    yearly: fill(copy.yearly, { net: net(yearly) }),
    yearlyGross: fill(copy.yearlyGross, { gross: gross(yearly) }),
    setup: net(one.setupFee),
    setupGross: gross(one.setupFee),
    users: fill(copy.users, { count: one.users }),
  };
}
