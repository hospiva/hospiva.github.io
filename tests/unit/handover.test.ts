import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { canHandOver, chooseSuccessor, createHandover, handOver, handoverText } from "../../src/model/handover.ts";

const { from, done } = tr.patientData.handover;

test("an account closes only after somebody takes over the patients", () => {
  const start = createHandover(from);
  expect(canHandOver(start)).toBe(false);
  expect(() => handOver(start)).toThrow("successor");
  const chosen = chooseSuccessor(start, "Deniz Yıldız");
  expect(chosen.owner).toBe("Elif Kaya");
  expect(canHandOver(chosen)).toBe(true);
  expect(handoverText(chosen, done)).toBeNull();
  const handed = handOver(chosen);
  expect(handed.owner).toBe("Deniz Yıldız");
  expect(canHandOver(handed)).toBe(false);
  expect(handoverText(handed, done)).toBe("İki hasta Deniz Yıldız adına geçti. Elif Kaya’nın hesabı pasif.");
});
