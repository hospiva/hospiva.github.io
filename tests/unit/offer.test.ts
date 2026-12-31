import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import {
  applyTreatment,
  clearSelection,
  createGuidedOffer,
  createOffer,
  foldText,
  offerPlay,
  removeLine,
  selectionText,
  selectVisit,
  toggleTooth,
  toothName,
  totalOf,
  treatmentsOf,
  visitsOf,
} from "../../src/model/offer.ts";
import { euro } from "../../src/model/text.ts";

const { plan, prices, guide, preselected } = tr.offer;
const start = () => createOffer(plan, preselected);

test("the sample plan costs 1.800 € in two visits", () => {
  expect(euro(totalOf(plan, prices))).toBe("1.800\u00a0€");
  expect(
    visitsOf(plan, prices).map(({ visit, total, lines }) => [visit, total, lines.map((line) => line.amount)]),
  ).toEqual([
    [1, 1160, [1000, 160]],
    [2, 640, [640]],
  ]);
});

test("teeth are selected and released by tapping", () => {
  const offer = toggleTooth(start(), 13);
  expect(offer.selection).toEqual([13, 14, 15]);
  expect(selectionText(offer, tr.offer)).toBe("Seçili dişler: 13, 14 ve 15");
  expect(selectionText(toggleTooth(toggleTooth(offer, 13), 14), tr.offer)).toBe("Seçili diş: 15");
  expect(selectionText(clearSelection(offer), tr.offer)).toBe("Dişlere dokunun, sonra tedaviyi seçin.");
});

test("a treatment joins the line of the same kind and visit and ends the selection", () => {
  const offer = applyTreatment(start(), "implant");
  expect(offer.lines[0]).toEqual({ kind: "implant", visit: 1, teeth: [14, 15, 16, 26] });
  expect(offer.selection).toEqual([]);
  expect(offer.fresh).toEqual({ kind: "implant", visit: 1 });
  expect(totalOf(offer.lines, prices)).toBe(2800);
  expect(totalOf(start().lines, prices)).toBe(1800);
});

test("another visit opens its own line, in the order of treatment", () => {
  const offer = applyTreatment(selectVisit(start(), 3), "implant");
  expect(offer.lines.map((line) => `${line.kind} ${line.visit}`)).toEqual([
    "implant 1",
    "implant 3",
    "rootCanal 1",
    "crown 2",
  ]);
  expect(offer.visit).toBe(3);
});

test("a tooth gets each treatment once, whatever the visit", () => {
  const offer = applyTreatment(createOffer(plan, [16], 3), "implant");
  expect(offer.lines).toEqual(plan);
  expect(offer.fresh).toBeNull();
  expect(offer.selection).toEqual([]);
});

test("without a selected tooth a treatment changes nothing", () => {
  const offer = createOffer(plan, []);
  expect(applyTreatment(offer, "crown")).toBe(offer);
});

test("treatments combine on a tooth, the first one leads", () => {
  expect(treatmentsOf(plan, 16)).toEqual(["implant", "crown"]);
  expect(treatmentsOf(plan, 34)).toEqual(["rootCanal", "crown"]);
  expect(treatmentsOf(plan, 11)).toEqual([]);
  const all = (["extraction", "crown", "rootCanal", "implant"] as const).reduce(
    (offer, kind) => applyTreatment(toggleTooth(offer, 11), kind),
    createOffer([], []),
  );
  expect(treatmentsOf(all.lines, 11)).toEqual(["implant", "rootCanal", "crown", "extraction"]);
});

test("removing lines lowers the total down to an empty offer", () => {
  let offer = removeLine(start(), { kind: "crown", visit: 2 });
  expect(totalOf(offer.lines, prices)).toBe(1160);
  offer = removeLine(removeLine(offer, { kind: "implant", visit: 1 }), { kind: "rootCanal", visit: 1 });
  expect(offer.lines).toEqual([]);
  expect(totalOf(offer.lines, prices)).toBe(0);
});

test("three guided taps lead to the sample plan", () => {
  let offer = createGuidedOffer(guide);
  expect(selectionText(offer, tr.offer)).toBe("16 ve 26 seçili. İmplanta dokunun.");
  offer = applyTreatment(offer, "implant");
  expect(offer.selection).toEqual([34, 44]);
  offer = applyTreatment(offer, "rootCanal");
  expect(offer.visit).toBe(2);
  offer = applyTreatment(offer, "crown");
  expect(offer.guide).toEqual([]);
  expect(offer.lines).toEqual(plan);
});

test("the guide ends as soon as the visitor goes another way", () => {
  const offer = createGuidedOffer(guide);
  expect(toggleTooth(offer, 11).guide).toEqual([]);
  expect(clearSelection(offer).guide).toEqual([]);
  expect(applyTreatment(offer, "crown").guide).toEqual([]);
  expect(applyTreatment(offer, "crown").selection).toEqual([]);
});

test("a tooth is named by number, place and treatments", () => {
  expect(toothName(16, plan, tr.offer)).toBe("Diş 16, üst sağ birinci büyük azı, implant, zirkonyum kron");
  expect(toothName(38, plan, tr.offer)).toBe("Diş 38, alt sol yirmi yaş dişi");
  expect(() => toothName(19, plan, tr.offer)).toThrow("19");
});

test("the fold tells how much is behind it", () => {
  expect(foldText(plan, tr.offer)).toBe("3 kalem, 2 geliş");
  expect(foldText(plan.slice(0, 1), tr.offer)).toBe("1 kalem, 1 geliş");
  expect(foldText([], tr.offer)).toBe("Henüz satır yok");
});

test("the offer writes itself: teeth are chosen, then their line is added", () => {
  const frames = offerPlay(plan);
  expect(frames.map(({ after, offer }) => [after, offer.selection.length, offer.lines.length])).toEqual([
    [350, 2, 0],
    [620, 0, 1],
    [420, 2, 1],
    [620, 0, 2],
    [420, 4, 2],
    [620, 0, 3],
  ]);
  expect(frames.at(-1)?.offer.lines).toEqual(plan);
  expect(frames[1]?.offer.fresh).toEqual({ kind: "implant", visit: 1 });
  // The switch stays on the first visit, where the visitor starts.
  expect(frames.every(({ offer }) => offer.visit === 1)).toBe(true);
});
