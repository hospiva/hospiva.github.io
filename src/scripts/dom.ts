/** The first match. A missing part is a mistake in the markup, so it is an error. */
export function get<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(`Missing ${selector}`);
  return node;
}

export const all = <T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] => [
  ...root.querySelectorAll<T>(selector),
];

/** Data that the component wrote into its markup for the script. */
export const read = <T>(node: HTMLElement, name: string): T => JSON.parse(node.dataset[name] ?? "") as T;

export const create = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  ...content: (string | Node)[]
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  node.append(...content);
  return node;
};

/** A copy of the one element inside a template. */
export function copyOf(template: HTMLTemplateElement): HTMLElement {
  const node = template.content.firstElementChild?.cloneNode(true);
  if (!(node instanceof HTMLElement)) throw new Error("The template is empty");
  return node;
}

/** Product controls are disabled in the markup, because they do nothing before the script runs. */
export function enable(root: ParentNode): void {
  for (const control of all<HTMLButtonElement | HTMLInputElement>(root, "button:disabled, input:disabled"))
    if (!control.hasAttribute("data-confirm")) control.disabled = false;
}

/** Takes the focus to a place that only the script goes to, so that it does not fall back to the start of the page. */
export function focusOn(node: HTMLElement): void {
  if (node.tabIndex < 0) node.tabIndex = -1;
  node.focus({ preventScroll: true });
}

/** Marks one button of a group as chosen. */
export function press(buttons: readonly HTMLElement[], chosen: (button: HTMLElement) => boolean): void {
  for (const button of buttons) button.setAttribute("aria-pressed", String(chosen(button)));
}

/** The button inside `root` that was clicked, if it carries the attribute. */
export const clicked = (event: Event, selector: string): HTMLElement | null =>
  event.target instanceof Element ? event.target.closest<HTMLElement>(selector) : null;

/**
 * Going back, the browser puts the visitor's choices into the form again, but without an event and only after the
 * scripts have started. What was drawn from the choices has to be drawn again then.
 */
export const whenRestored = (draw: () => void): void => addEventListener("pageshow", draw);

/** Runs now and again while the page stays open, for everything that depends on the time of day. */
export function everyHalfMinute(update: () => void): void {
  update();
  setInterval(update, 30_000);
}
