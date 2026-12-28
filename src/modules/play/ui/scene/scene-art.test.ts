import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ALL_FURNITURE, ALL_RECIPES, ALL_SURFACES, CUSTOMERS, RECIPES, WAITERS } from "@/modules/catalog";
import { actorUrls, artOf } from "./actor-art";
import { sceneArt } from "./scene-art";
import type { SceneSnapshot } from "./types";

const chair = ALL_FURNITURE.find(({ visual }) => visual.sprite?.back)!;
const other = ALL_FURNITURE.find(({ visual, key }) => visual.sprite && key !== chair.key)!;
const [cooking, sold] = RECIPES;

const cafe = {
  cafe: { items: [{ furnitureKey: chair.key }], floorKey: "?", wallKey: "?", doorKey: "?" },
  kitchen: { stoves: [{ recipeKey: cooking.key }, { recipeKey: null }], counters: [] },
  dining: { waiters: [{ name: WAITERS[0].name }] },
  guests: [{ recipeKey: sold.key }],
  people: [],
} as unknown as SceneSnapshot;

describe("sceneArt", () => {
  it("asks for what is in the café, and not for the rest of the catalog", () => {
    const urls = sceneArt(cafe, null);

    expect(urls).toEqual(
      expect.arrayContaining([
        chair.visual.sprite!.front,
        chair.visual.sprite!.back,
        cooking.visual.sprite,
        sold.visual.sprite,
        artOf(WAITERS[0]).front.idle,
      ]),
    );
    expect(urls).not.toContain(other.visual.sprite!.front);
    expect(urls).not.toContain(artOf(CUSTOMERS[0]).front.idle);
  });

  it("includes the piece in the player's hand", () => {
    const ghost = { furnitureKey: other.key, x: 0, y: 0, rotation: 0, valid: true, idleChair: false } as const;
    expect(sceneArt(cafe, ghost)).toContain(other.visual.sprite!.front);
  });

  it("finds every picture in public/ (a new PNG in art/sprites needs `npm run art:webp`)", () => {
    const urls = [
      ...sceneArt(cafe, null),
      ...ALL_FURNITURE.flatMap(({ visual: { sprite } }) =>
        sprite ? [sprite.front, sprite.back ?? [], ...(sprite.blink ?? [])].flat() : [],
      ),
      ...ALL_RECIPES.flatMap(({ visual }) => visual.sprite ?? []),
      ...ALL_SURFACES.flatMap((surface) =>
        surface.kind === "door" ? Object.values(surface.visual.sprite) : (surface.visual.texture ?? []),
      ),
      ...[...CUSTOMERS, ...WAITERS].map(artOf).flatMap(actorUrls),
    ];
    expect([...new Set(urls)].filter((url) => !existsSync(path.join(process.cwd(), "public", url)))).toEqual([]);
  });
});
