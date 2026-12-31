import type { SiteCopy } from "@/content/index.ts";
import type { Lead } from "@/model/leads.ts";

type LeadsCopy = SiteCopy["leads"];
type UsedTexts =
  | "waitingCount"
  | "noneWaiting"
  | "units"
  | "tones"
  | "unassigned"
  | "owner"
  | "assign"
  | "contact"
  | "cancel"
  | "assigned"
  | "contacted"
  | "time";

export interface LeadsData {
  leads: readonly Lead[];
  copy: Pick<LeadsCopy, UsedTexts>;
}

/** What the script of a lead list needs, for data-leads. */
export function leadsData(copy: LeadsCopy, leads: readonly Lead[]): string {
  const {
    waitingCount,
    noneWaiting,
    units,
    tones,
    unassigned,
    owner,
    assign,
    contact,
    cancel,
    assigned,
    contacted,
    time,
  } = copy;
  const data: LeadsData = {
    leads,
    copy: {
      waitingCount,
      noneWaiting,
      units,
      tones,
      unassigned,
      owner,
      assign,
      contact,
      cancel,
      assigned,
      contacted,
      time,
    },
  };
  return JSON.stringify(data);
}
