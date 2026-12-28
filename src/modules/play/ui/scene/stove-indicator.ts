import { Container, Graphics, type Text } from "pixi.js";
import {
  cookProgress,
  stoveStatusAt,
  type StoveStatus,
  type StoveView,
} from "@/modules/kitchen/client";
import { SCENE_COLORS } from "./colors";
import { dishView } from "./dish-art";
import type { Point } from "./iso";
import { sceneText } from "./text-style";

const DISH_WIDTH = 26;
const BADGE = { x: 12, y: 10 };
/** With their outlines, narrower than half a tile: the bubbles of side-by-side stoves do not touch. */
const BUBBLE_RADIUS = 15;
const RING_RADIUS = 14;
/** Its edge moves less than a pixel from one to the next. */
const RING_STEPS = 180;

/**
 * Status bubble floating over one stove, always showing which dish is on it; none while it is empty.
 * Purely derived from the view + clock. The time left is in the tooltip: written
 * here, it ran into the bubble of the stove next to it.
 */
export class StoveIndicator {
  readonly container = new Container();
  private readonly shape = new Graphics();
  private readonly label: Text;
  private readonly dish = new Container();
  /** Drawn over the dish, unlike `shape`. */
  private readonly badge = new Graphics();
  private dishKey: string | null = null;
  private status: StoveStatus | null = null;
  private shown = "";

  constructor(anchor: Point) {
    this.container.position.set(anchor.x, anchor.y - 18);
    this.container.eventMode = "none";
    this.label = sceneText("");
    this.container.addChild(this.shape, this.dish, this.badge, this.label);
  }

  update(stove: StoveView, nowMs: number): void {
    const status = stoveStatusAt(stove, nowMs);
    const progress = status === "cooking" ? Math.round((cookProgress(stove, nowMs) ?? 0) * RING_STEPS) / RING_STEPS : 0;
    // The clock ticks a few times a second, and most of the time nothing here moved enough to be seen.
    const key = `${status}|${stove.recipeKey}|${progress}`;
    if (key === this.shown) return;
    this.shown = key;
    if (status !== this.status) this.container.scale.set(1);
    this.status = status;

    this.showDish(stove.recipeKey);
    this.shape.clear();
    this.badge.clear();
    this.container.visible = status !== "empty";

    switch (status) {
      case "empty":
        return;
      case "cooking":
        this.placeDish(22);
        this.progressRing(progress);
        this.setLabel("", 10, SCENE_COLORS.text);
        return;
      case "ready":
        this.dishBubble(SCENE_COLORS.ready);
        this.setLabel("✓", 10, 0xffffff, BADGE.x, BADGE.y);
        return;
    }
  }

  /** Ready dishes pulse to get the player's attention. */
  tick(elapsedMs: number): void {
    if (this.status !== "ready") return;
    this.container.scale.set(1 + 0.1 * Math.sin(elapsedMs / 160));
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }

  /** Icon of the dish on the stove, rebuilt only when the recipe changes. */
  private showDish(recipeKey: string | null): void {
    if (recipeKey === this.dishKey) return;
    this.dishKey = recipeKey;
    for (const child of this.dish.removeChildren()) child.destroy();
    if (!recipeKey) return;
    this.dish.addChild(dishView(recipeKey, DISH_WIDTH));
  }

  private placeDish(width: number): void {
    this.dish.scale.set(width / DISH_WIDTH);
  }

  /** The dish on a plate-like bubble, with the status as a small badge in its corner. */
  private dishBubble(color: number): void {
    this.shape.circle(0, 0, BUBBLE_RADIUS).fill(SCENE_COLORS.cream).stroke({ width: 3, color });
    this.placeDish(24);
    this.badge.circle(BADGE.x, BADGE.y, 7).fill(color).stroke({ width: 1.5, color: SCENE_COLORS.text });
  }

  /** The dish on a plate whose rim fills up clockwise, from the top, as it cooks. */
  private progressRing(progress: number): void {
    const top = -Math.PI / 2;
    this.shape.circle(0, 0, RING_RADIUS).fill(SCENE_COLORS.cream).stroke({ width: 5, color: SCENE_COLORS.barTrack });
    this.shape
      .moveTo(0, -RING_RADIUS)
      .arc(0, 0, RING_RADIUS, top, top + 2 * Math.PI * Math.max(0.02, progress))
      .stroke({ width: 3, color: SCENE_COLORS.barFill });
  }

  private setLabel(text: string, size: number, fill: number, dx = 0, dy = 0): void {
    // Text re-rasterizes on every style write, so only touch what changed.
    if (this.label.text !== text) this.label.text = text;
    if (this.label.style.fontSize !== size) this.label.style.fontSize = size;
    if (this.label.style.fill !== fill) this.label.style.fill = fill;
    this.label.position.set(dx, dy);
  }
}
