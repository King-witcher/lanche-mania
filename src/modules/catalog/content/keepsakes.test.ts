import { describe, expect, it } from "vitest";
import { DECOR_SETS, eventCollectionOf, FURNITURE, KEEPSAKES, NEIGHBOR_TALK_LEVEL, resaleOf } from "..";

describe("keepsakes", () => {
  it("never give an advantage nor carry coins between accounts", () => {
    const onSale = new Set(FURNITURE.map(({ key }) => key));
    for (const piece of KEEPSAKES) {
      expect(onSale.has(piece.key), piece.key).toBe(false);
      expect(["decor", "wall_decor"], piece.key).toContain(piece.kind);
      expect(piece.line, piece.key).toBeNull();
      expect(eventCollectionOf(piece.key), piece.key).toBeUndefined();
      expect(DECOR_SETS.some(({ pieces }) => pieces.includes(piece.key)), piece.key).toBe(false);
      expect(resaleOf(piece).amount, piece.key).toBe(0);
    }
  });

  it("are there to give as soon as the player can write to the neighbors", () => {
    expect(KEEPSAKES.some(({ unlockLevel }) => unlockLevel <= NEIGHBOR_TALK_LEVEL)).toBe(true);
  });
});
