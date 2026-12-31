import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { minutesSince, visitorText } from "../../src/model/visitor.ts";

const text = (minutes: number) => visitorText(minutes, tr.home.visitor, tr.leads.units);

test("only whole minutes count", () => {
  expect([0, 59_999, 60_000, 239_999].map((passed) => minutesSince(1000, 1000 + passed))).toEqual([0, 0, 1, 3]);
});

test("the text follows the minutes on the page", () => {
  expect(text(0)).toEqual({
    waited: "0 dk",
    heading: ["Bu sayfayı", "yeni açtınız."],
    text: "Şu anda yazan bir hastanın bekleme süresi de yeni başladı.",
  });
  expect(text(4)).toEqual({
    waited: "4 dk",
    heading: ["Bu sayfayı açalı", "4 dakika oldu."],
    text: "O anda yazan bir hasta da 4 dakikadır cevap bekliyor olurdu.",
  });
  expect(text(65)).toEqual({
    waited: "1 sa 5 dk",
    heading: ["Bu sayfayı açalı", "1 sa 5 dk oldu."],
    text: "O anda yazan bir hasta da bir saatten uzun süredir cevap bekliyor olurdu.",
  });
});

test("exactly one hour is not longer than one hour", () => {
  expect(text(60).text).toContain("60 dakikadır");
  expect(text(60).heading).toEqual(["Bu sayfayı açalı", "60 dakika oldu."]);
});
