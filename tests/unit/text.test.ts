import { expect, test } from "bun:test";
import { dateLabel, euro, fill, joinWords, splitAtPlaces } from "../../src/model/text.ts";

test("templates are filled, and a missing or unknown value is an error", () => {
  expect(fill("{name}, {owner} için, {name}", { name: "Sophie", owner: "Elif" })).toBe("Sophie, Elif için, Sophie");
  expect(() => fill("{name} {next}", { name: "Sophie" })).toThrow("next");
  expect(() => fill("{name}", { name: "Sophie", owner: "Elif" })).toThrow("owner");
});

test("a text is split where its links stand, and a missing link is an error", () => {
  expect(splitAtPlaces("Write to {email}.", { email: 1 })).toEqual(["Write to ", 1, "."]);
  expect(splitAtPlaces("No link", {})).toEqual(["No link"]);
  expect(() => splitAtPlaces("{email}", {})).toThrow("email");
});

test("amounts use the Turkish number format", () => {
  expect(euro(0)).toBe("0\u00a0€");
  expect(euro(640)).toBe("640\u00a0€");
  expect(euro(1800)).toBe("1.800\u00a0€");
  expect(euro(1234567)).toBe("1.234.567\u00a0€");
});

test("lists end with a word", () => {
  expect(joinWords([], "ve")).toBe("");
  expect(joinWords([14], "ve")).toBe("14");
  expect(joinWords([14, 15], "ve")).toBe("14 ve 15");
  expect(joinWords([14, 15, 26], "ve")).toBe("14, 15 ve 26");
});

test("dates are written out in Turkish", () => {
  expect(dateLabel("2026-12-31")).toBe("31 Aralık 2026");
});
