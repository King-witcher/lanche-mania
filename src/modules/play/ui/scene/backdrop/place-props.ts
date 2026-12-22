import { Sprite, type Container, type Graphics } from "pixi.js";
import { areaPolygon, tileToWorld } from "../iso";
import { spriteTexture } from "../sprites";
import { BACKDROP_ART, BACKDROP_SPRITE_SCALE, type PropKind } from "./backdrop-art";
import { footprintOf, type Prop } from "./city-props";
import { BACKDROP_COLORS as C } from "./colors";

/** `flat` things never cover anything; `standing` ones are sorted with cars and people. */
export type PropLayers = { flat: Container; standing: Container; shadows: Graphics };

/** Shadow radius on the ground, in world px. */
const SHADOW: Partial<Record<PropKind, number>> = { tree: 30, bush: 24, lamp: 9 };
/** How far below its center the art of a wide, low piece reaches, in world px. */
const BASE_DROP: Partial<Record<PropKind, number>> = { fountain: 34, bench: 16 };

/** Same scale as the actors: depth in tiles × 10. */
export const zIndexAt = (x: number, y: number) => (x + y) * 10;

/** Puts the props on the ground. One whose art failed to load is left out: it is only scenery. */
export function placeProps({ flat, standing, shadows }: PropLayers, props: readonly Prop[]): Sprite[] {
  shadows.clear();
  return props.flatMap((prop) => {
    const urls = BACKDROP_ART[prop.kind];
    const texture = spriteTexture(urls[prop.variant % urls.length]);
    if (!texture) return [];
    const sprite = new Sprite({ texture, anchor: { x: 0.5, y: 1 }, scale: BACKDROP_SPRITE_SCALE });
    if (prop.kind === "building") placeBuilding(sprite, prop);
    else placeStanding(sprite, shadows, prop);
    (prop.kind === "tuft" || prop.kind === "flowers" ? flat : standing).addChild(sprite);
    return [sprite];
  });
}

/** The art spans the footprint, with its bottom on the front corner. */
export function placeBuilding(sprite: Sprite, prop: Prop): void {
  const { x, y } = prop;
  const { width, depth } = footprintOf(prop);
  const left = tileToWorld(x, y + depth);
  const right = tileToWorld(x + width, y);
  sprite.position.set((left.x + right.x) / 2, tileToWorld(x + width, y + depth).y);
  if (prop.mirrored) sprite.scale.x *= -1;
  // Between what stands beside its far sides and what passes in front of the near ones.
  sprite.zIndex = zIndexAt(x, y) + 40;
}

function placeStanding(sprite: Sprite, shadows: Graphics, { kind, x, y, variant, planted, mirrored }: Prop): void {
  const at = tileToWorld(x, y);
  if (planted) shadows.poly(areaPolygon(x - 0.45, y - 0.45, 0.9, 0.9)).fill(C.soil).stroke({ width: 1.5, color: C.curb });
  const radius = SHADOW[kind];
  if (radius) shadows.ellipse(at.x + 3, at.y, radius, radius / 2).fill({ color: C.shadow, alpha: 0.12 });
  // Mirrored copies keep a row of trees from looking stamped.
  const flip = kind === "tree" || kind === "bush" ? variant % 2 === 1 : mirrored;
  if (flip) sprite.scale.x *= -1;
  sprite.position.set(at.x, at.y + (BASE_DROP[kind] ?? 4));
  sprite.zIndex = zIndexAt(x, y);
}
