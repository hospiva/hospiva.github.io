import { expect, test } from "bun:test";
import { resolveSiteOrigin } from "../../site-origin.ts";

test("the site origin follows the Pages host and is always https", () => {
  expect(resolveSiteOrigin(undefined)).toBe("https://hospiva.github.io");
  expect(resolveSiteOrigin("")).toBe("https://hospiva.github.io");
  expect(resolveSiteOrigin("http://hospiva.net")).toBe("https://hospiva.net");
  expect(() => resolveSiteOrigin("https://example.com")).toThrow("Unexpected site host");
});
