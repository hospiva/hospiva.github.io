export interface OfficeHours {
  /** As in Date.getDay(): 0 is Sunday. */
  days: readonly number[];
  opensAt: number;
  closesAt: number;
  timeZone: string;
}

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function isOfficeOpen(now: Date, { days, opensAt, closesAt, timeZone }: OfficeHours): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((one) => one.type === type)?.value ?? "";
  const hour = Number(part("hour"));
  return days.includes(weekdays.indexOf(part("weekday"))) && hour >= opensAt && hour < closesAt;
}
