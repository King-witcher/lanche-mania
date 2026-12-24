import { describe, expect, it } from "vitest";
import type { Price } from "@/modules/catalog";
import { canAfford, missingText } from "./afford";

const room: Price[] = [
  { currency: "coins", amount: 4_000_000 },
  { currency: "premium", amount: 30 },
];

describe("a price in coins and Diamonds", () => {
  it("needs both", () => {
    expect(canAfford({ coins: 4_000_000, premium: 30 }, ...room)).toBe(true);
    expect(canAfford({ coins: 9_000_000, premium: 29 }, ...room)).toBe(false);
    expect(canAfford({ coins: 3_999_999, premium: 99 }, ...room)).toBe(false);
  });

  it("says what is missing of each", () => {
    expect(missingText({ coins: 4_000_000, premium: 29 }, room)).toBe("Falta 1 Diamante.");
    expect(missingText({ coins: 3_000_000, premium: 12 }, room)).toBe("Faltam 1.000.000 moedas e 18 Diamantes.");
  });
});
