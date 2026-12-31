import { fill } from "./text.ts";
import { type Tone, toneOf, waitingLabel } from "./waiting.ts";

export interface VisitorText {
  light: string;
  bold: string;
  text: string;
}

interface VisitorCopy extends VisitorText {
  justOpened: VisitorText;
  minutes: string;
  waitingFor: string;
  waitingLong: string;
  colours: Record<Tone, string>;
}

/** Whole minutes between two times in milliseconds. */
export const minutesSince = (start: number, now: number): number => Math.floor((now - start) / 60_000);

export function visitorText(minutes: number, copy: VisitorCopy, units: { hour: string; minute: string }): VisitorText {
  if (minutes === 0) return copy.justOpened;
  const short = toneOf(minutes) !== "late";
  return {
    light: copy.light,
    bold: fill(copy.bold, { duration: short ? fill(copy.minutes, { minutes }) : waitingLabel(minutes, units) }),
    text: fill(copy.text, {
      duration: short ? fill(copy.waitingFor, { minutes }) : copy.waitingLong,
      colour: copy.colours[toneOf(minutes)],
    }),
  };
}
