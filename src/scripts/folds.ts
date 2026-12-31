import { all } from "./dom.ts";

/** Details that a phone shows on request. On wide screens they are always open and the button is gone. */
export function startFolds(root: ParentNode): void {
  for (const button of all(root, "[data-fold]")) {
    const target = document.getElementById(button.getAttribute("aria-controls") ?? "");
    if (!target) throw new Error("The fold has nothing to open");
    button.addEventListener("click", () => {
      const open = target.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
    });
  }
}
