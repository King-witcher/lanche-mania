import { Sprite, type Container, type Polygon } from "pixi.js";
import type { PlacedItemView } from "@/modules/cafe/client";
import { boxHitArea, furnitureShape, furnitureView, topAnchor, type FurnitureShape } from "./draw-furniture";
import type { Point } from "./iso";
import { isOnSprite } from "./sprites";

export type ItemView = {
  item: PlacedItemView;
  shape: FurnitureShape;
  display: Container;
  hitArea: Polygon;
  /** Where status bubbles and floating texts appear. */
  anchor: Point;
};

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
    display.zIndex = shape.depth * 10;
    display.alpha = item.id === fadedItemId ? 0.25 : 1;
    display.eventMode = "none";
    parent.addChild(display);
    views.push({ item, shape, display, hitArea: boxHitArea(shape.bounds), anchor: topAnchor(shape.bounds) });
  }
  return views;
}

const BUBBLE_HIT_RADIUS = 18;
/** Stove bubbles can be pills ("etapa 1/2", "Ajudar"), about twice as wide as tall. */
const STOVE_BUBBLE_STRETCH = 2;
const BUBBLE_OFFSET = 18;

/**
 * The item under a world point: the front-most whose drawing is right there,
 * so a table shows through the gaps of a chair; otherwise the front-most whose
 * box is near. With `bubbles`, a status bubble counts as its item.
 */
export function itemAt(views: readonly ItemView[], point: Point, { bubbles }: { bubbles: boolean }): ItemView | null {
  const bubble = bubbles && bubbleAt(views, point);
  if (bubble) return bubble;
  return (
    frontMost(views.filter(({ display }) => display instanceof Sprite && isOnSprite(display, point))) ??
    frontMost(views.filter((view) => isOnItem(view, point)))
  );
}

/** The nearest bubble under the point: those of side-by-side stoves overlap. */
function bubbleAt(views: readonly ItemView[], point: Point): ItemView | null {
  let nearest: ItemView | null = null;
  let nearestDistance = BUBBLE_HIT_RADIUS;
  for (const view of views) {
    if (view.item.kind !== "stove" && view.item.kind !== "counter") continue;
    const stretch = view.item.kind === "stove" ? STOVE_BUBBLE_STRETCH : 1;
    const distance = Math.hypot((point.x - view.anchor.x) / stretch, point.y - (view.anchor.y - BUBBLE_OFFSET));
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
