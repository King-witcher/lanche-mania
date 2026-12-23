import { describe, expect, it } from "vitest";
import { FURNITURE, STYLE_LINES, styleLine } from "@/modules/catalog";
import { furnitureOf, isLineLocked, lineShelf, ownedShopKeys, summaryOf, surfacesOf } from "./line-shelf";

const HIGHEST_LEVEL = 999;
const order = (level: number, owned: string[] = []) => lineShelf(level, new Set(owned)).map(({ line }) => line.key);
const everyPieceOf = (line: Parameters<typeof furnitureOf>[0]) => [...furnitureOf(line), ...surfacesOf(line)].map(({ key }) => key);

describe("lineShelf", () => {
  it("shows what is unlocked and a peek at the next one, and nothing after it", () => {
    for (const level of [1, 10, 20]) {
      const locked = lineShelf(level, new Set()).filter((summary) => isLineLocked(summary, level));
      const later = STYLE_LINES.map((line) => summaryOf(line, new Set()).firstLevel).filter((first) => first > level);
      expect(new Set(locked.map(({ firstLevel }) => firstLevel)), `level ${level}`).toEqual(new Set([Math.min(...later)]));
    }
    expect(order(HIGHEST_LEVEL)).toHaveLength(STYLE_LINES.length);
  });

  it("puts the started ones first and the locked one last", () => {
    const shelf = lineShelf(10, new Set(["mesa_retro"]));
    expect(shelf[0].line.key).toBe("retro");
    expect(shelf.findIndex((summary) => isLineLocked(summary, 10))).toBe(shelf.length - 1);
  });

  it("keeps open the collection of a piece the player already has", () => {
    const [first] = lineShelf(1, new Set(["mesa_gala"]));
    expect(first.line.key).toBe("gala");
    expect(isLineLocked(first, 1)).toBe(false);
  });

  it("keeps a complete one behind those that still miss pieces", () => {
    expect(order(HIGHEST_LEVEL, [...everyPieceOf("moderna"), "mesa_gala"]).slice(0, 2)).toEqual(["gala", "moderna"]);
  });
});

describe("pieces of a collection the player has", () => {
  it("count once, in the room, in the chest or in any color", () => {
    const owned = ownedShopKeys({
      items: ["cadeira_madeira_azul", "cadeira_madeira"].map((furnitureKey, x) => ({
        id: `${x}`,
        furnitureKey,
        x,
        y: 0,
        rotation: 0 as const,
      })),
      stored: [{ furnitureKey: "balcao_madeira", quantity: 3 }],
      ownedSurfaceKeys: ["piso_madeira"],
    });
    expect(summaryOf(styleLine("caseira"), owned).owned).toBe(3);
  });

  it("are never more than the total", () => {
    const owned = new Set(FURNITURE.map(({ key }) => key));
    for (const { owned: count, total } of lineShelf(1, owned)) expect(count).toBeLessThanOrEqual(total);
  });
});
