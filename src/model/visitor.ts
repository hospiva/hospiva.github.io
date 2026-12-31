import { fill } from "./text.ts";
import { toneOf, waitingLabel } from "./waiting.ts";

interface VisitorMessage {
  heading: readonly string[];
  text: string;
}
export interface VisitorText extends VisitorMessage {
  /** The waiting time as the product writes it. */
  waited: string;
}

export interface VisitorCopy {
  justOpened: VisitorMessage;
  later: VisitorMessage;
  minutes: string;
  waitingFor: string;
  waitingLong: string;
}

/** Whole minutes between two times in milliseconds. */
export const minutesSince = (start: number, now: number): number => Math.floor((now - start) / 60_000);

export function visitorText(minutes: number, copy: VisitorCopy, units: { hour: string; minute: string }): VisitorText {
  const waited = waitingLabel(minutes, units);
  if (minutes === 0) return { waited, ...copy.justOpened };
  const short = toneOf(minutes) !== "late";
  const duration = short ? fill(copy.minutes, { minutes }) : waited;
  return {
    waited,
    heading: copy.later.heading.map((line) => line.replace("{duration}", duration)),
    text: fill(copy.later.text, { duration: short ? fill(copy.waitingFor, { minutes }) : copy.waitingLong }),
  };
}
