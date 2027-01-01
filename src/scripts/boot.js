/* Runs before the first paint: with script and without reduced motion the stages are pinned and lit by scroll. */
const root = document.documentElement;
root.classList.add("js", ...(matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : ["motion"]));

/* The main script runs before this event. When it did not arrive, the page stands there as without script. */
document.addEventListener("DOMContentLoaded", () => {
  if (!("started" in root.dataset)) root.classList.remove("js", "motion");
});

/*
 * Some phones draw every letter larger and leave everything else as it is. A style sheet cannot ask for that, so a
 * hidden letter of 100px is measured: `--grown` is the factor, and `larger` lets the page use other places for its
 * texts. One letter is enough, because such a phone enlarges all texts by one factor. Where a browser enlarges only long
 * texts, the letter keeps its size and the page stays as it is.
 */
const letter = document.createElement("span");
letter.className = "text-probe";
letter.textContent = "0";
letter.setAttribute("aria-hidden", "true");
// The style sheets are not there yet, and the line height makes the height the same in every font. A style of the
// visitor for every text, for example more line spacing, must not change the measure.
letter.style.cssText =
  "position: absolute; top: 0; left: 0; visibility: hidden; height: auto !important; padding: 0 !important; font-size: 100px !important; line-height: 1 !important";
root.append(letter);
const measure = () => {
  const grown = letter.getBoundingClientRect().height / 100;
  root.classList.toggle("larger", grown > 1.02);
  if (grown > 1.02) root.style.setProperty("--grown", grown.toFixed(3));
  else root.style.removeProperty("--grown");
};
measure();
new ResizeObserver(measure).observe(letter);
// Some apps enlarge only what stands in the body.
document.addEventListener("DOMContentLoaded", () => document.body.append(letter));
