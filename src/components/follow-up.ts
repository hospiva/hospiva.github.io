import {
  canPostpone,
  chooseReason,
  confirmPostpone,
  createPostpone,
  type Postpone,
  postponeText,
  togglePostpone,
} from "@/model/follow-up.ts";
import { enable, get, read, whenRestored } from "@/scripts/dom.ts";

/** Postponing a follow-up asks for a reason. */
export function startFollowUp(task: HTMLElement): void {
  const { open, close, done } = read<{ open: string; close: string; done: string }>(task, "followUp");
  const toggle = get(task, "[data-toggle]");
  const confirm = get<HTMLButtonElement>(task, "[data-confirm]");
  const note = get(task, "[data-note]");
  let state = createPostpone();

  const show = (next: Postpone) => {
    state = next;
    get(task, "[data-reasons]").hidden = !state.open;
    toggle.setAttribute("aria-expanded", String(state.open));
    toggle.textContent = state.open ? close : open;
    confirm.disabled = !canPostpone(state);
    const text = postponeText(state, done);
    note.hidden = text === null;
    note.textContent = text;
  };
  toggle.addEventListener("click", () => show(togglePostpone(state)));
  task.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) show(chooseReason(state, event.target.value));
  });
  confirm.addEventListener("click", () => {
    show(confirmPostpone(state));
    toggle.focus({ preventScroll: true });
  });
  enable(task);
  whenRestored(() => {
    const kept = task.querySelector<HTMLInputElement>("input:checked");
    if (kept) show(chooseReason(state, kept.value));
  });
}
