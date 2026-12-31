import { type CalculatorCopy, calculatorResult, formatAmount } from "@/model/calculator.ts";
import type { PricePackage, PriceTerms } from "@/model/pricing.ts";
import { all, clicked, create, get, press, read, whenRestored } from "@/scripts/dom.ts";

export interface CalculatorData extends CalculatorCopy {
  terms: PriceTerms;
  packages: Pick<PricePackage, "name" | "monthly">[];
  preselected: number;
}

/** How many patients pay for one year, from the visitor's own figure. Nothing leaves the page. */
export function startCalculator(calculator: HTMLElement): void {
  const { terms, packages, preselected, result } = read<CalculatorData>(calculator, "calculator");
  const input = get<HTMLInputElement>(calculator, "input");
  const choose = get(calculator, "[data-packages]");
  let chosen = preselected;

  const draw = () => {
    const one = packages[chosen];
    if (!one) throw new Error(`There is no package ${chosen}`);
    input.value = formatAmount(input.value);
    const sentence = calculatorResult(input.value, one, terms, { result });
    get(calculator, "[data-result]").replaceChildren(
      ...(sentence ? [`${sentence.before} `, create("strong", "", sentence.patients), ` ${sentence.after}`] : []),
    );
  };
  input.addEventListener("input", draw);
  choose.addEventListener("click", (event) => {
    const button = clicked(event, "[data-package]");
    if (!button) return;
    chosen = Number(button.dataset["package"]);
    press(all(choose, "button"), (other) => other === button);
    draw();
  });
  whenRestored(draw);
}
