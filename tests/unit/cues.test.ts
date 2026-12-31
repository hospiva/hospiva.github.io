import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { cueAt } from "../../src/model/cues.ts";

const { closesAt, cues, posterCue } = tr.film;
const text = (time: number) => cueAt(cues, time)?.text;

test("a cue is shown from its start until just before its end", () => {
  expect(text(0)).toBeUndefined();
  expect(text(0.5)).toBe("Merhaba, röntgenim size ulaştı mı?");
  expect(text(2.5)).toBeUndefined();
  expect(text(5.1)).toBe("İyi akşamlar, martta gelebilir miyim?");
  expect(text(12.5)).toBeUndefined();
  expect(text(15.85)).toBeUndefined();
});

test("the cues are in order, never overlap and end before the closing line", () => {
  for (const [index, cue] of cues.entries()) {
    expect(cue.to).toBeGreaterThan(cue.from);
    expect(cue.from).toBeGreaterThanOrEqual(cues[index - 1]?.to ?? 0);
  }
  expect(cues.at(-1)?.to).toBeLessThan(closesAt);
});

test("one cue belongs to the poster", () => {
  expect(cues[posterCue]?.text).toBe("İyi akşamlar Sophie, sizi dinliyorum.");
});
