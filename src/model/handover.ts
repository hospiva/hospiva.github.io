import { fill } from "./text.ts";

export interface Handover {
  /** Who is responsible for the patients now. */
  owner: string;
  successor: string | null;
  done: boolean;
}

export const createHandover = (owner: string): Handover => ({ owner, successor: null, done: false });
export const chooseSuccessor = (state: Handover, successor: string): Handover => ({ ...state, successor, done: false });
export const canHandOver = (state: Handover): boolean => state.successor !== null && !state.done;

export function handOver(state: Handover): Handover {
  if (state.successor === null || state.done) throw new Error("Handing over needs a successor");
  return { ...state, owner: state.successor, done: true };
}

export const handoverText = (state: Handover, template: string): string | null =>
  state.done ? fill(template, { to: state.owner }) : null;
