import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { addEntry, approvalValues, visitorEntry } from "../../src/model/change-log.ts";
import { createApproval } from "../../src/model/approval.ts";

const { visitor, homeRows } = tr.changeLog;
const now = new Date("2026-12-31T07:05:00Z");

test("what the visitor does is written with name, role and old and new value", () => {
  const entry = visitorEntry(
    visitor,
    "assigned",
    { name: "Sophie Martin", owner: "Elif Kaya" },
    now,
    "Europe/Istanbul",
  );
  expect(entry).toEqual({
    time: "10:05",
    who: "Siz",
    role: "Yönetici",
    item: "Sophie Martin, sorumlu tercüman",
    from: "Havuz",
    to: "Elif Kaya",
  });
  expect(visitorEntry(visitor, "contacted", { name: "Sophie Martin" }, now, "Europe/Istanbul")).toMatchObject({
    item: "Sophie Martin, aşama",
    from: "Yeni lead",
    to: "İletişimde",
  });
});

test("approval steps name the offer version, a new line also both amounts", () => {
  const approval = createApproval(tr.approval.start, tr.approval.rules);
  const values = (action: "approve" | "addLine") => approvalValues(approval, action, tr.approval);
  expect(visitorEntry(visitor, "approve", values("approve"), now, "Europe/Istanbul")).toMatchObject({
    item: "TK-2026-0150 v1, indirim onayı",
    from: "Bekliyor",
    to: "Onaylandı",
  });
  expect(visitorEntry(visitor, "addLine", values("addLine"), now, "Europe/Istanbul")).toMatchObject({
    item: "TK-2026-0150 v1, tutar",
    from: "1.800\u00a0€",
    to: "1.960\u00a0€",
  });
});

test("the newest row stands on top and the list keeps four rows", () => {
  const entry = (item: string) => ({ time: "10:05", who: "Siz", role: "Yönetici", item, from: "", to: "" });
  let rows = addEntry(homeRows, entry("a"));
  expect(rows.map((row) => row.item)).toEqual(["a", ...homeRows.map((row) => row.item)]);
  rows = addEntry(addEntry(rows, entry("b")), entry("c"));
  expect(rows.map((row) => row.item).slice(0, 3)).toEqual(["c", "b", "a"]);
  expect(rows).toHaveLength(4);
});
