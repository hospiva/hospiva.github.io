/* Runs before the first paint: with script and without reduced motion the stages are pinned and lit by scroll. */
const root = document.documentElement;
root.classList.add("js", ...(matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : ["motion"]));

/* The main script runs before this event. When it did not arrive, the page stands there as without script. */
document.addEventListener("DOMContentLoaded", () => {
  if (!("started" in root.dataset)) root.classList.remove("js", "motion");
});
