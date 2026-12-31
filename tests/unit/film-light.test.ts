import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { filmLight } from "../../src/model/film-light.ts";

const { closesAt } = tr.film;
const at = (time: number, left = 0) => filmLight({ time, left, closesAt });

test("the film closes in light at 18 seconds and not when the file ends", () => {
  expect(closesAt).toBe(18);
  expect(at(17.99)).toEqual({ light: 0, words: 1, ended: false });
  expect(at(18.15).light).toBeCloseTo(0.5);
  expect(at(18.15).ended).toBe(false);
  expect(at(18.3)).toEqual({ light: 1, words: 1, ended: true });
  expect(at(22).ended).toBe(true);
});

test("the captions are gone before the light covers them", () => {
  expect(at(18.05).words).toBeCloseTo(0);
  expect(at(18.05).light).toBeLessThan(0.1);
});

test("scrolling on turns the picture into light too", () => {
  expect(at(3, 0.2).light).toBe(0);
  expect(at(3, 0.475).light).toBeCloseTo(0.5);
  expect(at(3, 0.75).ended).toBe(true);
});
