import { fill } from "./text.ts";
import { type Tone, toneOf } from "./waiting.ts";

export interface Lead {
  id: string;
  name: string;
  country: string;
  language: string;
  source: string;
  /** Waiting time when the page opened. */
  minutes: number;
  /** The responsible interpreter, or null while the lead is in the pool. */
  owner: string | null;
}

export interface LeadList {
  /** Leads that still wait for the first contact, longest wait first. */
  leads: readonly Lead[];
  /** The list as it began, for the fresh start. */
  initial: readonly Lead[];
  /** Minutes that have passed since then. */
  passed: number;
}

const stepMinutes = 10;
const lastStep = 20;

export function createLeadList(leads: readonly Lead[]): LeadList {
  const sorted = [...leads].sort((a, b) => b.minutes - a.minutes);
  return { leads: sorted, initial: sorted, passed: 0 };
}

function leadOf(list: LeadList, id: string): Lead {
  const lead = list.leads.find((one) => one.id === id);
  if (!lead) throw new Error(`No waiting lead ${id}`);
  return lead;
}

export const nextAction = (lead: Lead): "assign" | "contact" => (lead.owner === null ? "assign" : "contact");
export const waitedMinutes = (list: LeadList, lead: Lead): number => lead.minutes + list.passed;
export const tonesOf = (list: LeadList): Tone[] => list.leads.map((lead) => toneOf(waitedMinutes(list, lead)));

export function assignLead(list: LeadList, id: string, owner: string): LeadList {
  const lead = leadOf(list, id);
  return { ...list, leads: list.leads.map((one) => (one === lead ? { ...lead, owner } : one)) };
}

/** The first contact ends the wait, so the lead leaves the list. */
export function recordContact(list: LeadList, id: string): LeadList {
  const lead = leadOf(list, id);
  if (nextAction(lead) !== "contact") throw new Error(`Lead ${id} is not assigned`);
  return { ...list, leads: list.leads.filter((one) => one !== lead) };
}

/** What the time button does next. */
export function timeStep(list: LeadList): "first" | "more" | "restart" {
  if (list.leads.length === 0 || list.passed >= lastStep) return "restart";
  return list.passed === 0 ? "first" : "more";
}

export function passTime(list: LeadList): LeadList {
  return timeStep(list) === "restart" ? createLeadList(list.initial) : { ...list, passed: list.passed + stepMinutes };
}

export const waitingText = (list: LeadList, copy: { waitingCount: string; noneWaiting: string }): string =>
  list.leads.length > 0 ? fill(copy.waitingCount, { count: list.leads.length }) : copy.noneWaiting;
