import { expect, test } from "bun:test";
import { roomView } from "../../src/model/room.ts";

const clock = { from: 6, to: 72 };
const wide = (progress: number) =>
  roomView({ progress, width: 1440, height: 900, rest: { x: -112, y: 0 }, unit: 900 / 1530, upright: false, clock });
const upright = (progress: number) =>
  roomView({ progress, width: 390, height: 844, rest: { x: -370, y: 57 }, unit: 0.45, upright: true, clock });

test("the act begins in the room and ends with the person behind the first phone", () => {
  for (const view of [wide, upright]) {
    expect(view(0)).toMatchObject({ scale: 1, fade: 0, roomGone: false, personGone: true, minutes: 6 });
    expect(view(1)).toMatchObject({
      portal: "none",
      glow: 0,
      brightness: 1,
      roomGone: true,
      personGone: false,
      minutes: 72,
    });
  }
});

test("the camera starts where the style sheet puts the room", () => {
  expect(wide(0)).toMatchObject({ x: -112, y: 0 });
  expect(upright(0)).toMatchObject({ x: -370, y: 57 });
});

test("the opening grows at every step until it fills the screen", () => {
  const covered = (progress: number) => {
    const [top = 0, right = 0, bottom = 0, left = 0] = (wide(progress).portal.match(/-?[\d.]+(?=px)/g) ?? []).map(
      Number,
    );
    return (1440 - left - right) * (900 - top - bottom);
  };
  const steps = [0.05, 0.1, 0.2, 0.3, 0.39].map(covered);
  expect(steps).toEqual(steps.toSorted((a, b) => a - b));
  expect(steps.at(-1)).toBeGreaterThan(1440 * 900);
});

test("a phone walks to the door before the door opens", () => {
  expect(upright(0.2)).toMatchObject({ door: 0, scale: 1 });
  expect(upright(0.34)).toMatchObject({ door: 1, scale: 1 });
  expect(upright(0.12).empty).toBe(1);
  expect(upright(0.3).empty).toBe(0);
  expect(wide(0.3).door).toBe(1);
});

test("the clock runs only while the person is there", () => {
  expect(wide(0.38).minutes).toBe(6);
  expect(wide(0.84).minutes).toBe(72);
  expect(upright(0.57).minutes).toBe(6);
});
