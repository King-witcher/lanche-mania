import { describe, expect, it } from "vitest";
import { DECOR_SETS, findFurniture, FURNITURE } from "..";

describe("decor sets", () => {
  it("are made of two or more different pieces of decor that are on sale", () => {
    for (const { key, pieces } of DECOR_SETS) {
      expect(new Set(pieces).size, key).toBe(pieces.length);
      expect(pieces.length, key).toBeGreaterThanOrEqual(2);
      for (const piece of pieces) {
        expect(FURNITURE, piece).toContain(findFurniture(piece));
        expect(["decor", "wall_decor"], piece).toContain(findFurniture(piece)!.kind);
      }
    }
  });
});
