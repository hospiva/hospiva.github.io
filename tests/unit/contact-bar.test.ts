import { expect, test } from "bun:test";
import { contactBar } from "../../src/model/contact-bar.ts";

test("the bar is there only while no primary contact button is on screen", () => {
  expect(contactBar({ atStart: false, primaryButtonsOnScreen: 0, officeOpen: true }).visible).toBe(true);
  expect(contactBar({ atStart: false, primaryButtonsOnScreen: 1, officeOpen: true }).visible).toBe(false);
  expect(contactBar({ atStart: false, primaryButtonsOnScreen: 2, officeOpen: false }).visible).toBe(false);
});

test("the first screen has buttons of its own", () => {
  expect(contactBar({ atStart: true, primaryButtonsOnScreen: 0, officeOpen: true }).visible).toBe(false);
});

test("outside office hours nobody is asked to call", () => {
  expect(contactBar({ atStart: false, primaryButtonsOnScreen: 0, officeOpen: true })).toEqual({
    visible: true,
    call: true,
    note: false,
  });
  expect(contactBar({ atStart: false, primaryButtonsOnScreen: 0, officeOpen: false })).toEqual({
    visible: true,
    call: false,
    note: true,
  });
});
