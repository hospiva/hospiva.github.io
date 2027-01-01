import { create } from "./dom.ts";

const size = 100;

/**
 * Some phones enlarge the letters and leave everything else as it is. A style sheet cannot ask for that, so a hidden
 * letter is measured. `--grown` says how many times larger it is than asked for, and `larger` allows the page to use
 * other places for its texts. At the normal size nothing is set.
 */
export function startTextSize(): void {
  const root = document.documentElement;
  const probe = create("span", "text-probe", "0");
  probe.setAttribute("aria-hidden", "true");
  document.body.append(probe);
  const measure = () => {
    const grown = probe.getBoundingClientRect().height / size;
    const larger = grown > 1.02;
    root.classList.toggle("larger", larger);
    if (larger) root.style.setProperty("--grown", grown.toFixed(3));
    else root.style.removeProperty("--grown");
  };
  measure();
  new ResizeObserver(measure).observe(probe);
}
