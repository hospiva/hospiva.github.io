import { expect, test } from "bun:test";
import { visibilityOf } from "../../src/model/access.ts";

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
