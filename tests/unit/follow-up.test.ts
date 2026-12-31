import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import {
  chooseReason,
  confirmPostpone,
  createPostpone,
  postponeText,
  togglePostpone,
} from "../../src/model/follow-up.ts";

const { reasons, done } = tr.howItWorks.task.postpone;

test("a follow-up is postponed only with a reason", () => {
  const open = togglePostpone(createPostpone());
  expect(open).toEqual({ open: true, reason: null, postponed: null });
  expect(() => confirmPostpone(open)).toThrow("reason");
  const confirmed = confirmPostpone(chooseReason(open, reasons[2] ?? ""));
  expect(confirmed.open).toBe(false);
  expect(postponeText(confirmed, done)).toBe("Yarın 10:00’a ertelendi. Neden: Belge bekleniyor. Geçmişe yazıldı.");
});

test("closing without confirming leaves the follow-up as it is", () => {
  const closed = togglePostpone(chooseReason(togglePostpone(createPostpone()), reasons[0] ?? ""));
  expect(closed.open).toBe(false);
  expect(postponeText(closed, done)).toBeNull();
});
