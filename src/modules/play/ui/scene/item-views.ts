import { Graphics, type Container, type Polygon } from "pixi.js";
import type { PlacedItemView } from "@/modules/cafe/client";
import { boxHitArea, drawFurniture, furnitureShape, topAnchor, type FurnitureShape } from "./draw-furniture";
import type { Point } from "./iso";

export type ItemView = {
  item: PlacedItemView;
  shape: FurnitureShape;
  graphics: Graphics;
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
    const graphics = new Graphics();
    drawFurniture(graphics, item, shape);
    graphics.zIndex = shape.depth * 10;
    graphics.alpha = item.id === fadedItemId ? 0.25 : 1;
    graphics.eventMode = "none";
    parent.addChild(graphics);
    views.push({ item, shape, graphics, hitArea: boxHitArea(shape.bounds), anchor: topAnchor(shape.bounds) });
  }
  return views;
}

const BUBBLE_HIT_RADIUS = 18;
const BUBBLE_OFFSET = 18;

/** Front-most item under a world point; status bubbles count as their item. */
export function itemAt(views: readonly ItemView[], point: Point): ItemView | null {
  const bubble = views.find(
    (view) =>
      (view.item.kind === "stove" || view.item.kind === "counter") &&
      Math.hypot(point.x - view.anchor.x, point.y - (view.anchor.y - BUBBLE_OFFSET)) < BUBBLE_HIT_RADIUS,
  );
  if (bubble) return bubble;
  const hits = views.filter((view) => view.hitArea.contains(point.x, point.y));
  return hits.reduce<ItemView | null>((front, view) => (!front || view.shape.depth >= front.shape.depth ? view : front), null);
}
