import type { SiteCopy } from "@/content/index.ts";
import { addEntry, type LogEntry, type VisitorChange, visitorEntry } from "@/model/change-log.ts";
import { copyOf, get, read } from "@/scripts/dom.ts";

export type Logger = (change: VisitorChange, values: Record<string, string>) => void;

/** What the visitor does on this page is written here, newest first. Nothing leaves the page. */
export function startChangeLog(log: HTMLElement): Logger {
  const { visitor, rows } = read<{ visitor: SiteCopy["changeLog"]["visitor"]; rows: LogEntry[] }>(log, "changeLog");
  const list = get(log, "[data-log-rows]");
  const template = get<HTMLTemplateElement>(log, "template");
  let entries: readonly LogEntry[] = rows;

  return (change, values) => {
    const entry = visitorEntry(visitor, change, values, new Date());
    entries = addEntry(entries, entry);
    const row = copyOf(template);
    get(row, "time").textContent = entry.time;
    get(row, "[data-item]").textContent = entry.item;
    get(row, "del").textContent = entry.from;
    get(row, "ins").textContent = entry.to;
    list.prepend(row);
    while (list.children.length > entries.length) list.lastElementChild?.remove();
  };
}
