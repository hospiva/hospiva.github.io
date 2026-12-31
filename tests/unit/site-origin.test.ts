import { expect, test } from "bun:test";
import { isPublicOrigin, resolveSiteOrigin } from "../../site-origin.ts";

test("the site origin follows the Pages host and is always https", () => {
  expect(resolveSiteOrigin(undefined)).toBe("https://hospiva.github.io");
  expect(resolveSiteOrigin("")).toBe("https://hospiva.github.io");
  expect(resolveSiteOrigin("http://hospiva.net")).toBe("https://hospiva.net");
  expect(() => resolveSiteOrigin("https://example.com")).toThrow("Unexpected site host");
});

test("search engines are welcome on the product domain only", () => {
  expect(isPublicOrigin("https://hospiva.net")).toBe(true);
  expect(isPublicOrigin("https://hospiva.github.io")).toBe(false);
});
