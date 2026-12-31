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

test("the national days are closed in every year", () => {
  for (const year of [2027, 2029, 2035])
    for (const day of ["01-01", "04-23", "05-01", "05-19", "07-15", "08-30", "10-29"]) {
      const everyDay = { ...tr.contact.officeHours, days: [0, 1, 2, 3, 4, 5, 6] };
      expect(isOfficeOpen(new Date(`${year}-${day}T10:00:00+03:00`), everyDay), `${year}-${day}`).toBe(false);
    }
  expect(open("2027-04-22T10:00:00")).toBe(true);
});

test("the religious holidays are closed on their dates", () => {
  for (const day of [
    "2027-03-09",
    "2027-03-10",
    "2027-03-11",
    "2027-05-17",
    "2027-05-18",
    "2028-02-28",
    "2028-05-05",
    "2028-05-08",
  ])
    expect(open(`${day}T10:00:00`), day).toBe(false);
  expect(open("2027-03-12T10:00:00")).toBe(true);
  expect(open("2027-05-20T10:00:00")).toBe(true);
  expect(open("2028-02-29T10:00:00")).toBe(true);
  expect(open("2028-05-09T10:00:00")).toBe(true);
  // The weekend covers two of these days, so they are looked up in a week without one.
  const everyDay = { ...tr.contact.officeHours, days: [0, 1, 2, 3, 4, 5, 6] };
  for (const day of ["2028-02-26", "2028-02-27"])
    expect(isOfficeOpen(new Date(`${day}T10:00:00+03:00`), everyDay), day).toBe(false);
});

test("the day before closes at 13", () => {
  for (const day of ["2027-03-08", "2027-10-28", "2028-02-25", "2028-05-04", "2030-10-28"]) {
    expect(open(`${day}T12:59:59`), day).toBe(true);
    expect(open(`${day}T13:00:00`), day).toBe(false);
  }
});
