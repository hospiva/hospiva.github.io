export interface OfficeHours {
  /** As in Date.getDay(): 0 is Sunday. */
  days: readonly number[];
  opensAt: number;
  closesAt: number;
  timeZone: string;
  /** Dates as "2027-03-09", or as "10-29" when they return every year. */
  closedOn: readonly string[];
  /** Days that end early, with dates in the same form. */
  shortDays: { dates: readonly string[]; closesAt: number };
}

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function isOfficeOpen(now: Date, office: OfficeHours): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: office.timeZone,
    weekday: "short",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((one) => one.type === type)?.value ?? "";
  const yearly = `${part("month")}-${part("day")}`;
  const isOneOf = (dates: readonly string[]) => dates.includes(yearly) || dates.includes(`${part("year")}-${yearly}`);

  if (!office.days.includes(weekdays.indexOf(part("weekday"))) || isOneOf(office.closedOn)) return false;
  const hour = Number(part("hour"));
  return (
    hour >= office.opensAt && hour < (isOneOf(office.shortDays.dates) ? office.shortDays.closesAt : office.closesAt)
  );
}
