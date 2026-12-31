import {
  canHandOver,
  chooseSuccessor,
  createHandover,
  type Handover,
  handOver,
  handoverText,
} from "@/model/handover.ts";
import { all, enable, focusOn, get, read, whenRestored } from "@/scripts/dom.ts";

export interface HandoverData {
  from: string;
  done: string;
}

/** An account can only be closed when somebody takes over the patients. */
export function startHandover(panel: HTMLElement): void {
  const { from, done } = read<HandoverData>(panel, "handover");
  const confirm = get<HTMLButtonElement>(panel, "[data-confirm]");
  const note = get(panel, "[data-note]");
  let state = createHandover(from);

  const show = (next: Handover) => {
    state = next;
    confirm.disabled = !canHandOver(state);
    for (const owner of all(panel, "[data-owner]")) owner.textContent = state.owner;
    const text = handoverText(state, done);
    note.hidden = text === null;
    note.textContent = text;
  };
  panel.addEventListener("change", (event) => {
    if (event.target instanceof HTMLInputElement) show(chooseSuccessor(state, event.target.value));
  });
  confirm.addEventListener("click", () => {
    show(handOver(state));
    focusOn(note);
  });
  enable(panel);
  whenRestored(() => {
    const kept = panel.querySelector<HTMLInputElement>("input:checked");
    if (kept && kept.value !== state.successor) show(chooseSuccessor(state, kept.value));
  });
}
