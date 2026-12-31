import { fill } from "./text.ts";

export interface Postpone {
  open: boolean;
  reason: string | null;
  /** The reason that was written to the history, or null while nothing is postponed. */
  postponed: string | null;
}

export const createPostpone = (): Postpone => ({ open: false, reason: null, postponed: null });
export const togglePostpone = (state: Postpone): Postpone => ({ ...state, open: !state.open });
export const chooseReason = (state: Postpone, reason: string): Postpone => ({ ...state, reason });
export const canPostpone = (state: Postpone): boolean => state.open && state.reason !== null;

export function confirmPostpone(state: Postpone): Postpone {
  if (!canPostpone(state)) throw new Error("Postponing needs a reason");
  return { ...state, open: false, postponed: state.reason };
}

export const postponeText = (state: Postpone, template: string): string | null =>
  state.postponed === null ? null : fill(template, { reason: state.postponed });
