import { fill, money } from "./text.ts";

export interface PricePackage {
  name: string;
  /** One line about who the package is for. */
  audience: string;
  monthly: number;
  yearly: number;
  /** Users included in the price. */
  users: number;
  /** Monthly price of each further user. */
  extraUser: number;
  features: readonly string[];
  /** Text of the WhatsApp message that the package button opens. */
  whatsappText: string;
  highlighted: boolean;
}

interface PriceCopy {
  currency: string;
  monthly: string;
  yearly: string;
  users: string;
  extraUser: string;
}

export function priceLabels(one: PricePackage, copy: PriceCopy): Omit<PriceCopy, "currency"> {
  const price = (template: string, amount: number) => fill(template, { price: money(amount, copy.currency) });
  return {
    monthly: price(copy.monthly, one.monthly),
    yearly: price(copy.yearly, one.yearly),
    users: fill(copy.users, { count: one.users }),
    extraUser: price(copy.extraUser, one.extraUser),
  };
}
