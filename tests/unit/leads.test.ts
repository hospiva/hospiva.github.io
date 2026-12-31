import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import {
  assignLead,
  createLeadList,
  nextAction,
  passTime,
  recordContact,
  timeStep,
  tonesOf,
  waitedMinutes,
  waitingText,
} from "../../src/model/leads.ts";

const start = () => createLeadList(tr.leads.sample);
const find = (list: ReturnType<typeof start>, id: string) => {
  const lead = list.leads.find((one) => one.id === id);
  if (!lead) throw new Error(`no lead ${id}`);
  return lead;
};

test("the longest wait stands on top", () => {
  const list = createLeadList(tr.leads.sample.toReversed());
  expect(list.leads.map((lead) => lead.id)).toEqual(["sophie", "lukas", "maria"]);
  expect(tonesOf(list)).toEqual(["late", "mid", "ok"]);
});

test("a lead in the pool is assigned first and contacted afterwards", () => {
  const list = start();
  expect(nextAction(find(list, "sophie"))).toBe("assign");
  expect(() => recordContact(list, "sophie")).toThrow("not assigned");
  const assigned = assignLead(list, "sophie", "Elif Kaya");
  expect(find(assigned, "sophie").owner).toBe("Elif Kaya");
  expect(nextAction(find(assigned, "sophie"))).toBe("contact");
  expect(find(list, "sophie").owner).toBeNull();
  expect(recordContact(assigned, "sophie").leads.map((lead) => lead.id)).toEqual(["lukas", "maria"]);
  expect(() => assignLead(list, "nobody", "Elif Kaya")).toThrow("nobody");
});

test("time passes twice by ten minutes and then starts again with everybody", () => {
  let list = assignLead(start(), "sophie", "Elif Kaya");
  expect(timeStep(list)).toBe("first");
  list = passTime(list);
  expect(waitedMinutes(list, find(list, "maria"))).toBe(16);
  expect(tonesOf(list)).toEqual(["late", "late", "mid"]);
  expect(timeStep(list)).toBe("more");
  list = passTime(list);
  expect(timeStep(list)).toBe("restart");
  expect(passTime(list)).toEqual(start());
});

test("an empty list offers a fresh start and says that nobody waits", () => {
  let list = assignLead(start(), "sophie", "Deniz Yıldız");
  expect(waitingText(list, tr.leads)).toBe("3 lead ilk temas bekliyor.");
  for (const id of ["sophie", "lukas", "maria"]) list = recordContact(list, id);
  expect(waitingText(list, tr.leads)).toBe("Bekleyen lead yok.");
  expect(timeStep(list)).toBe("restart");
  expect(passTime(list)).toEqual(start());
});
