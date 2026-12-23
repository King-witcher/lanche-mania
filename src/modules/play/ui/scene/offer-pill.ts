import { Container, Graphics } from "pixi.js";
import { SCENE_COLORS } from "./colors";
import type { Point } from "./iso";
import type { ItemView } from "./item-views";
import { sceneText } from "./text-style";

const HEIGHT = 18;
const PADDING = 8;

/** Above the bubble of a stove, or in the place of the servings of a counter: anywhere else it covers the item beside. */
export function offerSpot({ item, anchor }: Pick<ItemView, "item" | "anchor">): Point {
  return item.kind === "counter" ? { x: anchor.x + 16, y: anchor.y - 20 } : { x: anchor.x, y: anchor.y - 44 };
}

/** What the player would get by using what they hold on an item ("+2", "−1 h"): it looks like a button and pulses. */
export class OfferPill {
  readonly container = new Container();
  private readonly shape = new Graphics();
  private readonly label = sceneText("", 12, 0xffffff);

  constructor(spot: Point) {
    this.container.position.set(spot.x, spot.y);
    this.container.eventMode = "none";
    this.container.addChild(this.shape, this.label);
  }

  show(text: string): void {
    if (this.label.text === text) return;
    this.label.text = text;
    const width = this.label.width + 2 * PADDING;
    this.shape
      .clear()
      .roundRect(-width / 2, -HEIGHT / 2, width, HEIGHT, HEIGHT / 2)
      .fill(SCENE_COLORS.seasoned)
      .stroke({ width: 2, color: SCENE_COLORS.text });
  }

  tick(elapsedMs: number): void {
    this.container.scale.set(1 + 0.08 * Math.sin(elapsedMs / 160));
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}
