import { get } from "@/scripts/dom.ts";
import { wide } from "@/scripts/screen.ts";

/** A wide screen shows the first answer open, a phone shows only the questions. */
export function startQuestions(questions: HTMLElement): void {
  if (wide.matches) get<HTMLDetailsElement>(questions, "details").open = true;
}
