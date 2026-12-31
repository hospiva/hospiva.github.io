import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { act, actionsFor, approvalText, createApproval, netAmount, setDiscount } from "../../src/model/approval.ts";

const { rules, start, states } = tr.approval;
const create = () => createApproval(start, rules);
const text = (approval: ReturnType<typeof create>) => approvalText(approval, rules, states);

test("a discount above the limit waits for the manager", () => {
  const approval = create();
  expect(approval.status).toBe("waiting");
  expect(netAmount(approval)).toBe(1620);
  expect(actionsFor(approval)).toEqual(["approve", "reject"]);
  expect(text(approval)).toBe("Elif’in sınırını aşıyor (%10, sınır %8). Teklif sizi bekliyor.");
});

test("the limits decide between free, waiting and refused", () => {
  const status = (discount: number) => setDiscount(create(), discount, rules).status;
  expect([0, 8, 9, 20, 21].map(status)).toEqual(["free", "free", "waiting", "waiting", "over"]);
  expect(text(setDiscount(create(), 5, rules))).toBe("Elif’in sınırı içinde (%5, sınır %8). Teklif sizi beklemez.");
  expect(text(setDiscount(create(), 25, rules))).toBe("%20’nin üstü kabul edilmez. Bu tavanı da siz koyarsınız.");
  expect(actionsFor(setDiscount(create(), 25, rules))).toEqual([]);
});

test("an approved offer that changes its amount needs approval again", () => {
  const approved = act(create(), "approve", rules);
  expect(actionsFor(approved)).toEqual(["send", "addLine"]);
  const dropped = act(approved, "addLine", rules);
  expect(dropped).toMatchObject({ status: "dropped", gross: 1960 });
  expect(text(dropped)).toBe("Tutar 1.960\u00a0€ oldu, onay düştü. Teklif yeniden sizi bekliyor.");
  expect(act(dropped, "approve", rules).status).toBe("approved");
});

test("a sent version is locked and changes open the next one", () => {
  const sent = act(act(create(), "approve", rules), "send", rules);
  expect(text(sent)).toBe("v1 kilitlendi. Değişiklik için yeni sürüm açılır.");
  expect(actionsFor(sent)).toEqual(["revise"]);
  expect(act(sent, "revise", rules)).toMatchObject({ status: "waiting", version: 2 });
  expect(setDiscount(sent, 5, rules)).toMatchObject({ status: "free", version: 2 });
});

test("a rejected offer has no action left, and impossible actions are errors", () => {
  const rejected = act(create(), "reject", rules);
  expect(actionsFor(rejected)).toEqual([]);
  expect(() => act(rejected, "send", rules)).toThrow("send");
  expect(setDiscount(rejected, 5, rules)).toMatchObject({ status: "free", version: 1 });
});
