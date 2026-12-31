import { isOfficeOpen, type OfficeHours } from "@/model/office-hours.ts";
import { everyHalfMinute, read } from "@/scripts/dom.ts";

export interface OfficeNowData {
  hours: OfficeHours;
  copy: { open: string; closed: string };
}

/** Says whether somebody answers the phone right now. */
export function startOfficeNow(line: HTMLElement): void {
  const { hours, copy } = read<OfficeNowData>(line, "officeNow");
  everyHalfMinute(() => {
    const text = isOfficeOpen(new Date(), hours) ? copy.open : copy.closed;
    if (line.textContent !== text) line.textContent = text;
  });
  line.hidden = false;
}
