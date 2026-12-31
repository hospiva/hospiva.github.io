/* Runs before the first paint: with script and without reduced motion the stages are pinned and lit by scroll. */
document.documentElement.classList.add(
  "js",
  ...(matchMedia("(prefers-reduced-motion: reduce)").matches ? [] : ["motion"]),
);
