import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { toneOf, waitingLabel } from "../../src/model/waiting.ts";

test("the tone changes at 15 minutes and after 60 minutes", () => {
  expect([0, 14, 15, 60, 61, 600].map(toneOf)).toEqual(["ok", "ok", "mid", "mid", "late", "late"]);
});

test("waiting time reads in hours and minutes", () => {
  const label = (minutes: number) => waitingLabel(minutes, tr.leads.units);
  expect([0, 6, 59, 60, 72, 125].map(label)).toEqual(["0 dk", "6 dk", "59 dk", "1 sa", "1 sa 12 dk", "2 sa 5 dk"]);
});
