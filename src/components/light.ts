import { clamp, lampLight, passed } from "@/model/stage.ts";
import { all } from "@/scripts/dom.ts";
import { wide } from "@/scripts/screen.ts";
import { addStage, motion } from "@/scripts/stages.ts";

/** Stages that get brighter on their way up the screen, with the variable their styles use. */
const lights = [
  { selector: ".desk-set", name: "--p", from: 1, to: 0.12 },
  { selector: ".spill", name: "--p", from: 1, to: 0.25 },
  { selector: ".dawn", name: "--l", from: 0.92, to: 0.4 },
];

export function startLight(root: ParentNode): void {
  if (!motion) return;
  for (const { selector, name, from, to } of lights)
    for (const node of all(root, selector))
      addStage(() => {
        const { top, bottom } = node.getBoundingClientRect();
        if (bottom < -innerHeight || top > innerHeight * 1.5) return;
        node.style.setProperty(name, passed({ top, screen: innerHeight, from, to }).toFixed(3));
      });

  for (const suitcase of all(root, ".case"))
    addStage(() => {
      const { top, bottom, height } = suitcase.getBoundingClientRect();
      if (bottom < 0 || top > innerHeight) return;
      // Pinned on wide screens, passing by on small ones.
      const progress = wide.matches
        ? clamp(-top / Math.max(1, height - innerHeight))
        : clamp((innerHeight * 0.75 - top) / height);
      suitcase.style.setProperty("--p", progress.toFixed(3));
      suitcase.style.setProperty("--l", lampLight(progress).toFixed(3));
    });
}
