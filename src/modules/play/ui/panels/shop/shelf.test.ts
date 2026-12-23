import { describe, expect, it } from "vitest";
import { shopShelf } from "./shelf";

const ITEMS = [
  { key: "simple", unlockLevel: 1 },
  { key: "steel", unlockLevel: 10 },
  { key: "enamel", unlockLevel: 10 },
  { key: "gala", unlockLevel: 24 },
];
const keys = (...args: [playerLevel: number, ownedKeys?: string[]]) => shopShelf(ITEMS, ...args).map((item) => item.key);

describe("shopShelf", () => {
  it("shows what is unlocked, newest first, then the next news of the section, however far", () => {
    expect(keys(1)).toEqual(["simple", "steel", "enamel"]);
    expect(keys(10)).toEqual(["steel", "enamel", "simple", "gala"]);
  });

  it("shows everything once nothing is locked", () => {
    expect(keys(24)).toHaveLength(ITEMS.length);
  });

  it("keeps what the player owns, without taking the place of the next news", () => {
    expect(keys(1, ["gala"])).toEqual(["gala", "simple", "steel", "enamel"]);
  });
});
