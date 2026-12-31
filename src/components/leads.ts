import {
  assignLead,
  createLeadList,
  type Lead,
  type LeadList,
  nextAction,
  passTime,
  recordContact,
  timeStep,
  tonesOf,
  waitedMinutes,
  waitingText,
} from "@/model/leads.ts";
import { fill, lowerCase } from "@/model/text.ts";
import { toneOf, waitingLabel } from "@/model/waiting.ts";
import { all, clicked, create, enable, focusOn, get, read } from "@/scripts/dom.ts";
import type { LeadsData } from "./leads-data.ts";

interface Listeners {
  assigned: (lead: Lead, owner: string) => void;
  contacted: (lead: Lead) => void;
  restarted: () => void;
}

/** The list of waiting leads: assign, record the first contact, let time pass. */
export function startLeads(panel: HTMLElement, listeners: Listeners): void {
  const { leads, copy } = read<LeadsData>(panel, "leads");
  const rows = get(panel, "[data-rows]");
  const status = get(panel, "[data-status]");
  const spread = panel.querySelector("[data-spread]");
  const later = panel.querySelector<HTMLButtonElement>("[data-later]");
  const nodes = new Map(all(rows, "[data-lead]").map((row) => [row.dataset["lead"], row]));
  let list: LeadList = createLeadList(leads);

  const rowOf = (lead: Lead): HTMLElement => {
    const row = nodes.get(lead.id);
    if (!row) throw new Error(`No row for ${lead.id}`);
    return row;
  };

  const setSheet = (lead: Lead, open: boolean) => {
    const row = rowOf(lead);
    const toggle = row.querySelector<HTMLElement>("[data-toggle]");
    if (!toggle) return;
    const action = nextAction(lead);
    for (const sheet of all(row, "[data-sheet]")) sheet.hidden = !open || sheet.dataset["sheet"] !== action;
    const label = open ? copy.cancel : copy[action];
    toggle.textContent = label;
    toggle.setAttribute("aria-label", `${lead.name}, ${label}`);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.classList.toggle("alt", open);
    row.classList.toggle("is-open", open);
  };

  const draw = () => {
    rows.replaceChildren(...list.leads.map(rowOf));
    for (const lead of list.leads) {
      const row = rowOf(lead);
      const minutes = waitedMinutes(list, lead);
      const tone = toneOf(minutes);
      row.classList.remove("t-ok", "t-mid", "t-late");
      row.classList.add(`t-${tone}`);
      get(row, "[data-waited]").textContent = waitingLabel(minutes, copy.units);
      get(row, "[data-tone-name]").textContent = copy.tones[tone];
      const [before = "", after = ""] = copy.owner.split("{name}");
      get(row, "[data-holder]").replaceChildren(
        ...(lead.owner === null ? [copy.unassigned] : [before, create("strong", "", lead.owner), after]),
      );
    }
    get(panel, "[data-count]").textContent = waitingText(list, copy);
    get(panel, "[data-done]").hidden = list.leads.length > 0;
    spread?.replaceChildren(
      ...tonesOf(list)
        .toReversed()
        .map((tone) => create("i", `t-${tone}`)),
    );
    if (later) later.textContent = copy.time[timeStep(list)];
  };

  const close = (lead: Lead) => {
    setSheet(lead, false);
    get(rowOf(lead), "[data-toggle]").focus({ preventScroll: true });
  };

  rows.addEventListener("click", (event) => {
    const row = clicked(event, "[data-lead]");
    const lead = list.leads.find(({ id }) => id === row?.dataset["lead"]);
    if (!row || !lead) return;
    const toggle = clicked(event, "[data-toggle]");
    const owner = clicked(event, "[data-owner]")?.dataset["owner"];
    if (toggle) {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      for (const other of list.leads) setSheet(other, other === lead && open);
    } else if (clicked(event, "[data-cancel]")) close(lead);
    else if (owner !== undefined) {
      list = assignLead(list, lead.id, owner);
      draw();
      for (const one of list.leads) if (one.id === lead.id) close(one);
      status.textContent = fill(copy.assigned, { name: lead.name, owner });
      listeners.assigned(lead, owner);
    } else if (clicked(event, "[data-save]")) {
      const day = get<HTMLInputElement>(row, "[data-next] :checked").value;
      const at = list.leads.indexOf(lead);
      list = recordContact(list, lead.id);
      draw();
      status.textContent = fill(copy.contacted, { name: lead.name, next: lowerCase(day) });
      listeners.contacted(lead);
      const next = list.leads[Math.min(at, list.leads.length - 1)];
      focusOn(next ? get(rowOf(next), "[data-toggle]") : status);
    }
  });

  later?.addEventListener("click", () => {
    const restart = timeStep(list) === "restart";
    list = passTime(list);
    draw();
    for (const lead of list.leads) setSheet(lead, false);
    if (!restart) return;
    status.textContent = "";
    for (const input of all<HTMLInputElement>(rows, "input")) input.checked = input.defaultChecked;
    listeners.restarted();
  });

  enable(panel);
}
