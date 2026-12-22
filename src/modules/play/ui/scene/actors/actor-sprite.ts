import { Container, Graphics } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { depthOf, tileToWorld, type Point } from "../iso";

/** `order`: the dish the customer is waiting for, in that dish's color. */
export type Bubble = { kind: "sad" } | { kind: "order"; color: number } | { kind: "happy" } | null;

/** Placeholder person: shadow, body and head. `pos` is in fractional tiles. */
export class ActorSprite {
  readonly container = new Container();
  private readonly bubble = new Graphics();
  private readonly tray = new Graphics();
  private bubbleKey = "";
  private trayColor: number | null = null;

  constructor(bodyColor: number, headColor = 0xf1c9a5, apron = false) {
    this.container.eventMode = "none";
    const body = new Graphics()
      .ellipse(0, 0, 10, 5).fill({ color: 0x000000, alpha: 0.18 })
      .roundRect(-6, -24, 12, 20, 5).fill(bodyColor)
      .circle(0, -29, 6).fill(headColor);
    if (apron) body.roundRect(-4, -18, 8, 12, 2).fill(0xffffff);
    this.container.addChild(body, this.tray, this.bubble);
  }

  place(pos: Point, lift = 0): void {
    const world = tileToWorld(pos.x, pos.y);
    this.container.position.set(world.x, world.y - lift);
    // +5 so a person in a tile is drawn over the furniture of that same tile (a seated customer).
    this.container.zIndex = depthOf(Math.floor(pos.x), Math.floor(pos.y)) * 10 + 5;
  }

  setBubble(bubble: Bubble): void {
    const key = bubble ? `${bubble.kind}:${"color" in bubble ? bubble.color : ""}` : "";
    if (key === this.bubbleKey) return;
    this.bubbleKey = key;
    this.bubble.clear();
    if (!bubble) return;
    this.bubble.roundRect(-9, -56, 18, 16, 6).fill(0xffffff).stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.4 });
    if (bubble.kind === "sad") this.bubble.rect(-1.5, -53, 3, 7).fill(SCENE_COLORS.ghostBad).circle(0, -44, 1.5).fill(SCENE_COLORS.ghostBad);
    if (bubble.kind === "order") drawPlate(this.bubble, 0, -48, bubble.color);
    if (bubble.kind === "happy") {
      this.bubble.circle(-2.5, -50, 2.5).circle(2.5, -50, 2.5).fill(SCENE_COLORS.terracotta);
      this.bubble.poly([-5, -49, 5, -49, 0, -43]).fill(SCENE_COLORS.terracotta);
    }
  }

  /** A plate held in front of the body (waiter bringing a dish), or nothing. */
  setCarrying(color: number | null): void {
    if (color === this.trayColor) return;
    this.trayColor = color;
    this.tray.clear();
    if (color !== null) drawPlate(this.tray, 0, -16, color);
  }

  set alpha(value: number) {
    this.container.alpha = value;
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }
}

/** Small plate seen from above with the dish's color on it. */
export function drawPlate(g: Graphics, x: number, y: number, color: number): void {
  g.ellipse(x, y, 7, 3.5).fill(0xffffff).stroke({ width: 1, color: SCENE_COLORS.outline, alpha: 0.5 });
  g.ellipse(x, y - 1, 4, 2).fill(color);
}
