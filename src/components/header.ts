import { all, get } from "@/scripts/dom.ts";
import { wide } from "@/scripts/screen.ts";
import { addStage } from "@/scripts/stages.ts";

export function startHeader(header: HTMLElement): void {
  startMenu(header);
  followTone(header);
}

/** Opens and closes the menu of small screens. The open menu covers the page, which is inert meanwhile. */
function startMenu(header: HTMLElement): void {
  const button = get<HTMLButtonElement>(header, ".menu-btn");
  const menu = get(header, ".menu");
  const root = document.documentElement;
  const isOpen = () => root.classList.contains("menu-open");
  const set = (open: boolean) => {
    root.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = (open ? button.dataset["close"] : button.dataset["open"]) ?? "";
    for (const node of document.body.children) if (node !== header && node instanceof HTMLElement) node.inert = open;
  };

  button.addEventListener("click", () => set(!isOpen()));
  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) set(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    set(false);
    button.focus();
  });
  wide.addEventListener("change", (event) => {
    if (event.matches) set(false);
  });
  // The browser may bring the page back from its cache with the menu still open.
  window.addEventListener("pageshow", () => set(false));
}

/** The header takes the tone of the stage below it. */
function followTone(header: HTMLElement): void {
  const stages = all(document, "[data-tone]").filter((node) => node !== header);
  addStage(() => {
    const line = header.clientHeight / 2;
    const under = stages.find((node) => {
      const box = node.getBoundingClientRect();
      return box.top <= line && box.bottom > line;
    });
    if (!under) return header.classList.add("solid");
    // The film ends in light, and so does the ground below its frame.
    const frame = under.querySelector("[data-frame]");
    const day = frame && (under.classList.contains("ended") || frame.getBoundingClientRect().bottom <= line);
    header.dataset["tone"] = day ? "light" : under.dataset["tone"];
    // Over a pinned picture, and at the start of a page, the header has no ground of its own.
    const fillsScreen = under.getBoundingClientRect().bottom > innerHeight - 2;
    const pinned = under.matches(".act") || (wide.matches && under.matches(".case"));
    const atStart = under.matches(".pg-head, .text-head") && scrollY < 8;
    header.classList.toggle("solid", !(fillsScreen && pinned) && !atStart);
  });
}
