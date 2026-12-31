import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { cueAt } from "../../src/model/cues.ts";

const { cues, posterCue } = tr.film;
const text = (time: number) => cueAt(cues, time)?.text;

test("a cue is shown from its start until just before its end", () => {
  expect(text(0)).toBeUndefined();
  expect(text(0.3)).toBe("Salon boş görünüyor.");
  expect(text(2.4)).toBeUndefined();
  expect(text(7.8)).toBe("İyi akşamlar, martta gelebilir miyim?");
  expect(text(12)).toBe("Önce en uzun bekleyen: Sophie, 1 saat 12 dakika.");
  expect(text(20)).toBeUndefined();
});

test("the cues are in order, never overlap and one of them belongs to the poster", () => {
  for (const [index, cue] of cues.entries()) {
    expect(cue.to).toBeGreaterThan(cue.from);
    expect(cue.from).toBeGreaterThanOrEqual(cues[index - 1]?.to ?? 0);
  }
  expect(cues[posterCue]?.voice?.lang).toBe("ro");
});
