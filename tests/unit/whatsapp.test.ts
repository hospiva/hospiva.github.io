import { expect, test } from "bun:test";
import { tr } from "../../src/content/tr/index.ts";
import { composeMessage, whatsappLink } from "../../src/model/whatsapp.ts";

const { phone, whatsappText, message } = tr.contact;
const textOf = (link: string) => new URL(link).searchParams.get("text");

test("the plain link opens a chat with the base text", () => {
  expect(whatsappLink(phone, composeMessage(whatsappText, {}, message))).toBe(
    "https://wa.me/905065229034?text=Merhaba%2C%20Hospiva%20demosu%20i%C3%A7in%20yaz%C4%B1yorum.",
  );
});

test("package and answers follow on their own lines in a fixed order", () => {
  const text = composeMessage(
    whatsappText,
    { bestTime: "Öğleden sonra", teamSize: "3-5 kişi", clinicType: "Ağız ve diş sağlığı", packageName: "Test Paketi" },
    message,
  );
  expect(text.split("\n")).toEqual([
    whatsappText,
    "Paket: Test Paketi",
    "Klinik türü: Ağız ve diş sağlığı",
    "Ekip: 3-5 kişi",
    "Uygun saat: Öğleden sonra",
  ]);
});

test("missing and blank answers leave no trace", () => {
  expect(composeMessage(whatsappText, { teamSize: "3-5 kişi", clinicType: "  " }, message)).toBe(
    `${whatsappText}\nEkip: 3-5 kişi`,
  );
});

test("Turkish letters and characters with a meaning in links survive", () => {
  const text = "ğüşıöç ĞÜŞİÖÇ & %20 + # ? = ’\n2. satır";
  const link = whatsappLink(phone, text);
  expect(textOf(link)).toBe(text);
  expect(link).toMatch(/^https:\/\/wa\.me\/905065229034\?text=[\w.%'()*!~-]+$/);
  expect(link).toContain("%C4%9F%C3%BC%C5%9F%C4%B1%C3%B6%C3%A7");
});
