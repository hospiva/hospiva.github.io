/** Opens and closes the menu of small screens. The open menu covers the page, which is inert meanwhile. */
export function startMenu(header: HTMLElement): void {
  const button = header.querySelector("button");
  const menu = header.querySelector("nav");
  if (!button || !menu) throw new Error("The header needs a button and a menu");

  const root = document.documentElement;
  const isOpen = () => root.hasAttribute("data-menu-open");
  const set = (open: boolean) => {
    root.toggleAttribute("data-menu-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.textContent = (open ? button.dataset["close"] : button.dataset["open"]) ?? "";
    for (const node of document.body.children) if (node !== header && node instanceof HTMLElement) node.inert = open;
  };

  button.hidden = false;
  button.addEventListener("click", () => set(!isOpen()));
  menu.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) set(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !isOpen()) return;
    set(false);
    button.focus();
  });
  matchMedia("(min-width: 1000px)").addEventListener("change", (event) => {
    if (event.matches) set(false);
  });
  // The browser may bring the page back from its cache with the menu still open.
  window.addEventListener("pageshow", () => set(false));
}
