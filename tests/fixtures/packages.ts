import type { PricePackage } from "../../src/model/pricing.ts";

/** Test values only. These are not prices of the product. */
export const testPackages: PricePackage[] = [
  {
    name: "Test Paketi A",
    audience: "Test satırı A",
    monthly: 1234,
    yearly: 12340,
    users: 3,
    extraUser: 111,
    features: ["Test özelliği 1", "Test özelliği 2"],
    whatsappText: "Merhaba, test paketi A için yazıyorum.",
    highlighted: false,
  },
  {
    name: "Test Paketi B",
    audience: "Test satırı B",
    monthly: 5678,
    yearly: 56780,
    users: 8,
    extraUser: 99,
    features: ["Test özelliği 3"],
    whatsappText: "Merhaba, test paketi B için yazıyorum.",
    highlighted: true,
  },
];
