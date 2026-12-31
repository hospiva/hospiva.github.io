import { expect, test } from "bun:test";
import { clamp, ease, lampLight, mix, part, passed } from "../../src/model/stage.ts";

test("a part of the way runs from nothing to one and stays there", () => {
  expect([0, 0.25, 0.375, 0.5, 1].map((progress) => part(progress, 0.25, 0.5))).toEqual([0, 0, 0.5, 1, 1]);
  expect([ease(0), ease(0.5), ease(1)]).toEqual([0, 0.5, 1]);
  expect(mix(6, 72, 0.5)).toBe(39);
  expect([clamp(-1), clamp(0.4), clamp(2)]).toEqual([0, 0.4, 1]);
});

test("a stage gets brighter on its way up the screen", () => {
  const upTo = (top: number) => passed({ top, screen: 1000, from: 0.92, to: 0.4 });
  expect(upTo(920)).toBe(0);
  expect(upTo(660)).toBeCloseTo(0.5);
  expect(upTo(400)).toBe(1);
  expect(upTo(-300)).toBe(1);
});

test("the lamp flickers before it stays on", () => {
  expect(lampLight(0.1)).toBe(0);
  expect(lampLight(0.22)).toBe(0.55);
  expect(lampLight(0.28)).toBe(0.3);
  expect(lampLight(0.3)).toBeCloseTo(0.3);
  expect(lampLight(0.5)).toBe(1);
});
