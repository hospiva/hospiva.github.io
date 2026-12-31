import { isOfficeOpen, type OfficeHours } from "@/model/office-hours.ts";
import { read } from "@/scripts/dom.ts";

export interface OfficeNowData {
  hours: OfficeHours;
  copy: { open: string; closed: string };
}

/** Says whether somebody answers the phone right now. */
export function startOfficeNow(line: HTMLElement): void {
  const { hours, copy } = read<OfficeNowData>(line, "officeNow");
  line.textContent = isOfficeOpen(new Date(), hours) ? copy.open : copy.closed;
  line.hidden = false;
}
