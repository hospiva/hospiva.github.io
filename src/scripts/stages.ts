/** Everything that follows the scroll position is a function in this list, and all of them run in one frame. */
const stages: (() => void)[] = [];
let asked = false;

/** False when the visitor asked for less motion: nothing is pinned then and nothing plays by itself. */
export const motion = document.documentElement.classList.contains("motion");

export const addStage = (stage: () => void): void => void stages.push(stage);

function paint(): void {
  asked = false;
  for (const stage of stages) stage();
}

function ask(): void {
  if (!asked) requestAnimationFrame(paint);
  asked = true;
}

export function startStages(): void {
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", ask);
  addEventListener("load", ask);
  paint();
}

/** Calls back once, when the node comes into view. */
export function whenSeen(node: Element, options: IntersectionObserverInit, callback: () => void): () => void {
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, options);
  observer.observe(node);
  return () => observer.disconnect();
}
