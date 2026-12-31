import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { composeMessage, whatsappLink } from "../../src/model/whatsapp.ts";

const { phone, messages } = tr.contact;
const compose = (who: number | null, wish: number | null) => composeMessage({ who, wish }, tr.helper, messages.general);

test("two choices make one message", () => {
  expect(compose(0, 0)).toBe(
    "Merhaba, Hospiva’yı tek şubede en çok 3 kişi kullanacağız. Önce canlı demo görmek istiyoruz.",
  );
  expect(compose(2, 1)).toBe(
    "Merhaba, Hospiva’yı birden çok şubede kullanacağız. Bize uyan paket için yazılı teklif rica ediyoruz.",
  );
});

test("without a choice the general message is sent, and it opens a message that only has a wish", () => {
  expect(compose(null, null)).toBe("Merhaba, Hospiva demosu için yazıyorum.");
  expect(compose(1, null)).toBe("Merhaba, Hospiva’yı tek şubede 4 veya daha fazla kişi kullanacağız.");
  expect(compose(null, 2)).toBe(
    "Merhaba, Hospiva demosu için yazıyorum. Telefonla görüşmek istiyoruz, size uyan saati yazar mısınız?",
  );
  expect(() => compose(3, null)).toThrow("answer 3");
});

test("the plain link opens a chat with the general message", () => {
  expect(whatsappLink(phone, messages.general)).toBe(
    "https://wa.me/905065229034?text=Merhaba%2C%20Hospiva%20demosu%20i%C3%A7in%20yaz%C4%B1yorum.",
  );
});

test("Turkish letters and characters with a meaning in links survive", () => {
  const text = "ğüşıöç ĞÜŞİÖÇ & %20 + # ? = ’\n2. satır";
  const link = whatsappLink(phone, text);
  expect(new URL(link).searchParams.get("text")).toBe(text);
  expect(link).toMatch(/^https:\/\/wa\.me\/905065229034\?text=[\w.%'()*!~-]+$/);
  expect(link).toContain("%C4%9F%C3%BC%C5%9F%C4%B1%C3%B6%C3%A7");
});

test("every message is a question and never an order", () => {
  const all = [...Object.values(messages), ...tr.pricing.packages.map((one) => one.whatsappText)];
  expect(new Set(all).size).toBe(all.length);
  for (const text of all) {
    expect(text).toStartWith("Merhaba, ");
    expect(text).not.toMatch(/satın al|onaylıyorum|sipariş/i);
  }
});
