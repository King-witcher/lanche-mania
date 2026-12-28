import { Sprite, type Container } from "pixi.js";
import type { PlacedItemView } from "@/modules/cafe/client";
import { furnitureShape, furnitureView, type FurnitureShape } from "./draw-furniture";
import { zIndexOf, type Point } from "./iso";
import { offerSpot } from "./offer-pill";
import { isOnSprite } from "./sprites";
import type { SceneView } from "./types";

export type ItemView = {
  item: PlacedItemView;
  shape: FurnitureShape;
  display: Container;
  /** An empty stove has nothing over it to click. */
  hasBubble: boolean;
} & Pick<FurnitureShape, "hitArea" | "anchor">;

/** Draws every placed item into `parent`, depth-sorted through zIndex. */
export function buildItemViews(
  parent: Container,
  items: readonly PlacedItemView[],
  fadedItemId: string | null,
): ItemView[] {
  const views: ItemView[] = [];
  for (const item of items) {
    const shape = furnitureShape(item);
    if (!shape) continue;
    const display = furnitureView(item, shape);
    display.zIndex = zIndexOf(shape.depth);
    display.alpha = item.id === fadedItemId ? 0.25 : 1;
    display.eventMode = "none";
    parent.addChild(display);
    views.push({ item, shape, display, hitArea: shape.hitArea, anchor: shape.anchor, hasBubble: item.kind === "stove" || item.kind === "counter" });
  }
  return views;
}

const BUBBLE_HIT_RADIUS = 18;
/** What floats over a stove can be a pill ("−1 h"), about twice as wide as tall. */
const STOVE_BUBBLE_STRETCH = 2;
const BUBBLE_OFFSET = 18;

type HitOptions = { bubbles: boolean; offers?: SceneView["offers"] };

/**
 * The item under a world point: the front-most whose drawing is right there,
 * so a table shows through the gaps of a chair; otherwise the front-most whose
 * box is near.
 */
export function itemAt(views: readonly ItemView[], point: Point, options: HitOptions): ItemView | null {
  return itemDrawnAt(views, point, options) ?? frontMost(views.filter((view) => isOnItem(view, point)));
}

/** Only what is drawn right there. With `bubbles`, a status bubble counts as its item, and so does an offer over it. */
export function itemDrawnAt(views: readonly ItemView[], point: Point, { bubbles, offers }: HitOptions): ItemView | null {
  const bubble = bubbles && bubbleAt(views, point, offers);
  return bubble || frontMost(views.filter(({ display }) => display instanceof Sprite && isOnSprite(display, point)));
}

/** The nearest bubble under the point: those of side-by-side stoves overlap. */
function bubbleAt(views: readonly ItemView[], point: Point, offers: SceneView["offers"] = {}): ItemView | null {
  let nearest: ItemView | null = null;
  let nearestDistance = BUBBLE_HIT_RADIUS;
  for (const view of views) {
    const stretch = view.item.kind === "stove" ? STOVE_BUBBLE_STRETCH : 1;
    const bubble = { x: view.anchor.x, y: view.anchor.y - BUBBLE_OFFSET };
    const spots = [...(view.hasBubble ? [bubble] : []), ...(view.item.id in offers ? [offerSpot(view)] : [])];
    const distance = Math.min(...spots.map((spot) => Math.hypot((point.x - spot.x) / stretch, point.y - spot.y)));
    if (distance >= nearestDistance) continue;
    nearest = view;
    nearestDistance = distance;
  }
  return nearest;
}

/** Generous: the whole box around the item, even where another one covers it. */
export const isOnItem = (view: ItemView, point: Point) => view.hitArea.contains(point.x, point.y);

function frontMost(views: readonly ItemView[]): ItemView | null {
  return views.reduce<ItemView | null>((front, view) => (!front || view.shape.depth >= front.shape.depth ? view : front), null);
}
