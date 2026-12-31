import { all, clicked, get, press } from "@/scripts/dom.ts";

/** A phone shows one package at a time. */
export function startPriceBoard(board: HTMLElement): void {
  const choose = get(board, "[data-choose]");
  const show = (chosen: string | undefined) => {
    for (const column of all(board, "[data-column]"))
      column.classList.toggle("shown", column.dataset["column"] === chosen);
    press(all(choose, "button"), (button) => button.dataset["package"] === chosen);
  };
  choose.addEventListener("click", (event) => {
    const button = clicked(event, "[data-package]");
    if (button) show(button.dataset["package"]);
  });
  show("0");
}
