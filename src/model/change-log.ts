import type { Approval, ApprovalAction, ApprovalRules } from "./approval.ts";
import { euro, fill } from "./text.ts";

export interface LogEntry {
  time: string;
  who: string;
  role: string;
  item: string;
  from: string;
  to: string;
}

interface Change {
  item: string;
  from: string;
  to: string;
}
type LoggedApproval = Exclude<ApprovalAction, "revise">;
export type VisitorChange = "assigned" | "contacted" | LoggedApproval;
type VisitorCopy = { who: string; role: string } & Record<VisitorChange, Change>;
type Values = Record<string, string>;

/** A row for something the visitor did on this page. The values fill the placeholders of the change. */
export function visitorEntry(
  copy: VisitorCopy,
  change: VisitorChange,
  values: Values,
  now: Date,
  timeZone?: string,
): LogEntry {
  const text = (template: string) =>
    fill(template, Object.fromEntries(Object.entries(values).filter(([key]) => template.includes(`{${key}}`))));
  const { item, from, to } = copy[change];
  return {
    time: now.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", ...(timeZone && { timeZone }) }),
    who: copy.who,
    role: copy.role,
    item: text(item),
    from: text(from),
    to: text(to),
  };
}

/** Values of an approval step, taken from the state before the step. */
export function approvalValues(
  approval: Approval,
  action: LoggedApproval,
  copy: { offerVersion: string; rules: ApprovalRules },
): Values {
  const offer = fill(copy.offerVersion, { version: approval.version });
  if (action !== "addLine") return { offer };
  return { offer, before: euro(approval.gross), after: euro(approval.gross + copy.rules.extraLine) };
}

/** Newest first, limited to the rows that fit. */
export const addEntry = (entries: readonly LogEntry[], entry: LogEntry, limit = 4): LogEntry[] =>
  [entry, ...entries].slice(0, limit);
