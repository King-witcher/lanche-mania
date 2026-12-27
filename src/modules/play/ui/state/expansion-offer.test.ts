import { describe, expect, it } from "vitest";
import { EXPANSIONS } from "@/modules/catalog";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { expansionOffer } from "./expansion-offer";

const [, first] = EXPANSIONS;

const offerFor = ({ tier = 0, level = first.unlockLevel, coins = first.prices[0].amount }) =>
  expansionOffer({ cafe: { tier }, progress: { level }, wallet: { coins, premium: 0 } } as GameSnapshot);

describe("expansionOffer", () => {
  it("shows up at the level that unlocks the next expansion", () => {
    expect(offerFor({ level: first.unlockLevel - 1 })).toBeNull();
    expect(offerFor({})).toMatchObject({ tier: first.tier, size: first.size, affordable: true });
  });

  it("stays while the money is short, marked as such", () => {
    expect(offerFor({ coins: first.prices[0].amount - 1 })).toMatchObject({ affordable: false });
  });

  it("is gone at the biggest size", () => {
    expect(offerFor({ tier: EXPANSIONS.length - 1, level: 99, coins: 10_000_000 })).toBeNull();
  });
});
