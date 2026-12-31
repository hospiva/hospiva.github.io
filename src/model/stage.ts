/** Small helpers for everything that follows the scroll position. Progress runs from 0 to 1. */
export const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));
export const mix = (from: number, to: number, progress: number): number => from + (to - from) * progress;
export const ease = (progress: number): number => progress * progress * (3 - 2 * progress);

/** Progress of the section between `from` and `to` inside a longer way. */
export const part = (progress: number, from: number, to: number): number => clamp((progress - from) / (to - from));

/** How far a stage has come up the screen. `from` and `to` are shares of the screen height. */
export const passed = (stage: { top: number; screen: number; from: number; to: number }): number =>
  clamp((stage.from - stage.top / stage.screen) / (stage.from - stage.to));

/** The examination lamp over the suitcase: two short flickers, then it stays on. */
export function lampLight(progress: number): number {
  if (progress < 0.2) return 0;
  if (progress < 0.26) return 0.55;
  if (progress < 0.3) return 0.3;
  return 0.3 + 0.7 * ease(part(progress, 0.3, 0.5));
}
