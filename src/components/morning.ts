import { minutesSince, type VisitorCopy, visitorText } from "@/model/visitor.ts";
import { all, get, read } from "@/scripts/dom.ts";

const interval = 5000;

/** The visitor's own phone in the room: whole minutes since the page opened, kept in this tab only. */
export function startMorning(stage: HTMLElement): void {
  const { copy, units } = read<{ copy: VisitorCopy; units: { hour: string; minute: string } }>(stage, "morning");
  const start = Date.now();
  let shown = 0;
  setInterval(() => {
    const minutes = minutesSince(start, Date.now());
    if (minutes === shown) return;
    shown = minutes;
    const view = visitorText(minutes, copy, units);
    stage.classList.toggle("hours", minutes >= 60);
    get(stage, "[data-waited]").textContent = view.waited;
    for (const [index, line] of all(stage, "#h-you span").entries()) line.textContent = view.heading[index] ?? "";
    get(stage, ".dawn-copy [data-text]").textContent = view.text;
  }, interval);
}
