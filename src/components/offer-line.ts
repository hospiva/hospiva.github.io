import type { SiteCopy } from "@/content/index.ts";
import type { PlanLine } from "@/model/offer.ts";
import { euro, fill } from "@/model/text.ts";

type LineCopy = Pick<SiteCopy["offer"], "prices" | "treatments" | "lineTeeth" | "lineAmount" | "removeLine">;
export type OfferLineView = Record<"name" | "teeth" | "count" | "amount" | "remove", string>;

/** The texts of one line, the same for the page and the script. */
export function offerLine({ kind, teeth }: PlanLine, copy: LineCopy): OfferLineView {
  const name = copy.treatments[kind];
  const price = copy.prices[kind];
  return {
    name,
    teeth: fill(copy.lineTeeth, { teeth: teeth.join(", ") }),
    count: fill(copy.lineAmount, { count: teeth.length, price: euro(price) }),
    amount: euro(teeth.length * price),
    remove: fill(copy.removeLine, { treatment: name }),
  };
}
