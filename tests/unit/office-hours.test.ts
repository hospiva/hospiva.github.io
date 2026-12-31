import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { isOfficeOpen } from "../../src/model/office-hours.ts";

const open = (time: string) => isOfficeOpen(new Date(`${time}+03:00`), tr.contact.officeHours);

test("the office is open on weekdays from 9 to 18 in Istanbul", () => {
  expect(open("2026-12-31T08:59:59")).toBe(false);
  expect(open("2026-12-31T09:00:00")).toBe(true);
  expect(open("2026-12-31T17:59:59")).toBe(true);
  expect(open("2026-12-31T18:00:00")).toBe(false);
  expect(open("2026-12-31T00:30:00")).toBe(false);
});

test("the weekend is closed, counted in Istanbul and not in UTC", () => {
  expect(open("2027-01-02T12:00:00")).toBe(false);
  expect(open("2027-01-03T12:00:00")).toBe(false);
  expect(open("2027-01-04T09:00:00")).toBe(true);
  const allDay = { ...tr.contact.officeHours, opensAt: 0, closesAt: 24 };
  expect(isOfficeOpen(new Date("2027-01-03T21:30:00Z"), allDay)).toBe(true);
});
