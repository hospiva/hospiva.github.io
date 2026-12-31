import { clamp, ease, part } from "./stage.ts";

const fadeSeconds = 0.3;

export interface FilmLight {
  /** Opacity of the light over the picture. */
  light: number;
  /** Opacity of the words and buttons. */
  words: number;
  /** The light covers the picture and the closing line stands on it. */
  ended: boolean;
}

/**
 * The film turns into plain light, either by its own time or because the visitor scrolls on.
 * `left` is the share of the picture that has left the screen below the header.
 */
export function filmLight({ time, left, closesAt }: { time: number; left: number; closesAt: number }): FilmLight {
  const progress = Math.max(part(time, closesAt, closesAt + fadeSeconds), part(left, 0.2, 0.75));
  const ended = progress > 0.96;
  return { light: ease(progress), words: ended ? 1 : 1 - clamp(progress * 6), ended };
}
