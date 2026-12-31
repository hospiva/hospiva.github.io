import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { holderText, visibilityOf } from "../../src/model/access.ts";

const elif = "Elif Kaya";
const deniz = "Deniz Yıldız";

test("interpreters see the pool and their own patients only", () => {
  expect(visibilityOf("interpreter", elif, null)).toBe("pool");
  expect(visibilityOf("interpreter", elif, elif)).toBe("owned");
  expect(visibilityOf("interpreter", elif, deniz)).toBe("hidden");
});

test("managers and admins see everybody", () => {
  for (const role of ["manager", "admin"] as const) {
    expect([null, elif, deniz].map((owner) => visibilityOf(role, elif, owner))).toEqual(["pool", "owned", "owned"]);
  }
});

test("the line below a patient names the interpreter in the right form", () => {
  const copy = { ...tr.home.access, interpreters: tr.interpreters };
  expect(holderText("pool", null, copy)).toBe("Havuzda");
  expect(holderText("owned", deniz, copy)).toBe("Deniz’in hastası");
  expect(holderText("owned", elif, copy)).toBe("Elif’in hastası");
  expect(holderText("hidden", deniz, copy)).toBe("Elif görmez");
  expect(() => holderText("owned", "Can Demir", copy)).toThrow("no interpreter");
});
