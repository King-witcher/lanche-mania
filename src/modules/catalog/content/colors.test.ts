import { describe, expect, it } from "vitest";
import { ALL_FURNITURE, ALL_SURFACES, colorsOf, FURNITURE, SURFACES, shopKeyOf } from "..";

const forSale = [...FURNITURE, ...SURFACES];
const colored = [...ALL_FURNITURE, ...ALL_SURFACES].filter((piece) => piece.color);

describe("pieces in more than one color", () => {
  it("are one card in the shop, with the first color on it", () => {
    const models = new Set(colored.map(({ color }) => color!.modelKey));
    expect(models.size).toBeGreaterThan(0);
    for (const model of models) {
      const piece = forSale.find(({ key }) => key === model)!;
      expect(colorsOf(piece)[0], model).toBe(piece);
      expect(colorsOf(piece).length, model).toBeGreaterThan(1);
    }
    expect(forSale.filter(({ key }) => shopKeyOf(key) !== key)).toEqual([]);
  });

  it("differ only in color", () => {
    for (const { key, price, unlockLevel, decorScore, color } of colored) {
      const model = forSale.find((piece) => piece.key === color!.modelKey)!;
      expect({ price, unlockLevel, decorScore }, key).toEqual({
        price: model.price,
        unlockLevel: model.unlockLevel,
        decorScore: model.decorScore,
      });
    }
  });

  // Decor counts up to 2 equal pieces: each color would count as another one.
  it("are never decor", () => {
    expect(colored.filter(({ kind }) => kind === "decor" || kind === "wall_decor")).toEqual([]);
  });

  it("have a name of their own for each color", () => {
    for (const piece of forSale) {
      const names = colorsOf(piece).map(({ color }) => color!.name);
      expect(new Set(names).size, piece.key).toBe(names.length);
    }
  });
});
