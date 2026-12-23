import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_FURNITURE, ALL_SURFACES, FURNITURE, STYLE_LINES, SURFACES, type Furniture, type Surface } from "..";
import { DOORS_AWAITING_ART, FURNITURE_AWAITING_ART } from "./awaiting-art";

const pieces = [...FURNITURE, ...SURFACES];
/** The improved stoves and the pieces of events too: they are not always on sale, but they are in the room. */
const everyPiece = [...ALL_FURNITURE, ...ALL_SURFACES];
const awaitingArt = [...FURNITURE_AWAITING_ART, ...DOORS_AWAITING_ART];

const artOf = (piece: Furniture | Surface): string[] => {
  switch (piece.kind) {
    case "door":
      return [piece.visual.sprite.leaf, piece.visual.sprite.frame];
    case "floor":
    case "wall":
      return piece.visual.texture ? [piece.visual.texture] : [];
    default:
      return [piece.visual.sprite?.front, piece.visual.sprite?.back].filter((url) => url !== undefined);
  }
};
const hasFile = (url: string) => existsSync(path.join(process.cwd(), "public", url));

describe("style lines", () => {
  // Not every kind: a stove, for one, may have a look of its own.
  it("have at least a table, a chair, decor, a floor and a wall", () => {
    for (const { key, name } of STYLE_LINES) {
      const kinds = new Set<string>(pieces.filter((piece) => piece.line === key).map((piece) => piece.kind));
      expect(
        ["table", "chair", "decor", "floor", "wall"].filter((kind) => !kinds.has(kind)),
        name,
      ).toEqual([]);
    }
  });
});

describe("style lines through the levels", () => {
  const levelsOf = (line: string, kind: string) => FURNITURE.filter((f) => f.line === line && f.kind === kind).map((f) => f.unlockLevel);

  it("bring every chair together with a table of its line", () => {
    for (const { key, name } of STYLE_LINES) {
      const tables = levelsOf(key, "table");
      expect(
        levelsOf(key, "chair").filter((level) => !tables.includes(level)),
        name,
      ).toEqual([]);
    }
  });

  it("never bring a whole line at once", () => {
    for (const { key, name } of STYLE_LINES) {
      const levels = pieces.filter((piece) => piece.line === key && piece.unlockLevel > 1).map((piece) => piece.unlockLevel);
      expect(Math.max(...levels.map((level) => levels.filter((l) => l === level).length)), name).toBeLessThanOrEqual(2);
    }
  });
});

describe("shop pieces", () => {
  it("never share a key", () => {
    const keys = [...everyPiece, ...awaitingArt].map((piece) => piece.key);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it("have all their art in public/", () => {
    const urls = [...everyPiece.flatMap(artOf), ...STYLE_LINES.map(({ photo }) => photo)];
    expect(urls.filter((url) => !hasFile(url))).toEqual([]);
  });

  it("go on sale as soon as their art is ready", () => {
    expect(awaitingArt.filter((piece) => artOf(piece).every(hasFile)).map((piece) => piece.key)).toEqual([]);
  });

  it("hang on the wall one tile deep", () => {
    for (const { key, kind, size } of ALL_FURNITURE) if (kind === "wall_decor") expect(size.depth, key).toBe(1);
  });
});
