import { Container, Graphics, type Text } from "pixi.js";
import { findRecipe } from "@/modules/catalog";
import {
  cookProgress,
  currentPrepStep,
  formatDuration,
  msUntilReady,
  stoveStatusAt,
  type StoveStatus,
  type StoveView,
} from "@/modules/kitchen/client";
import { SCENE_COLORS } from "./colors";
import type { Point } from "./iso";
import { sceneText } from "./text-style";

const BAR_WIDTH = 46;

/** Status bubble floating over one stove. Purely derived from the view + clock. */
export class StoveIndicator {
  readonly container = new Container();
  private readonly shape = new Graphics();
  private readonly label: Text;
  private status: StoveStatus | null = null;

  constructor(anchor: Point) {
    this.container.position.set(anchor.x, anchor.y - 18);
    this.container.eventMode = "none";
    this.label = sceneText("");
    this.container.addChild(this.shape, this.label);
  }

  update(stove: StoveView, nowMs: number): void {
    const status = stoveStatusAt(stove, nowMs);
    const statusChanged = status !== this.status;
    this.status = status;
    if (statusChanged) this.container.scale.set(1);

    const dish = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;
    const dishColor = dish?.visual.color ?? SCENE_COLORS.terracotta;
    this.shape.clear();
    this.container.alpha = 1;

    switch (status) {
      case "empty":
        this.container.alpha = 0.7;
        this.bubble(SCENE_COLORS.mint, 9);
        this.setLabel("+", 14, SCENE_COLORS.text);
        return;
      case "preparing": {
        const step = currentPrepStep(stove);
        this.pill(62, SCENE_COLORS.cream, SCENE_COLORS.terracotta);
        this.shape.circle(-22, 0, 4).fill(dishColor);
        this.setLabel(step ? `etapa ${step.number}/${step.total}` : "preparar", 10, SCENE_COLORS.text, 5);
        return;
      }
      case "cooking": {
        const progress = cookProgress(stove, nowMs) ?? 0;
        this.shape
          .roundRect(-BAR_WIDTH / 2 - 2, 2, BAR_WIDTH + 4, 10, 5)
          .fill(SCENE_COLORS.barTrack)
          .roundRect(-BAR_WIDTH / 2, 4, Math.max(2, BAR_WIDTH * progress), 6, 3)
          .fill(SCENE_COLORS.barFill);
        this.setLabel(formatDuration(msUntilReady(stove, nowMs) ?? 0), 10, SCENE_COLORS.text, 0, -8);
        return;
      }
      case "ready":
        this.bubble(SCENE_COLORS.ready, 12);
        this.setLabel("✓", 15, 0xffffff);
        return;
      case "spoiled":
        this.bubble(SCENE_COLORS.spoiled, 12);
        this.setLabel("✕", 13, 0x2b2b2b);
        return;
    }
  }

  /** Ready dishes pulse to call the player's attention. */
  tick(elapsedMs: number): void {
    if (this.status !== "ready") return;
    this.container.scale.set(1 + 0.1 * Math.sin(elapsedMs / 160));
  }

  destroy(): void {
    this.container.destroy({ children: true });
  }

  private bubble(color: number, radius: number): void {
    this.shape.circle(0, 0, radius).fill(color).stroke({ width: 2, color: 0xffffff });
  }

  private pill(width: number, fill: number, border: number): void {
    this.shape.roundRect(-width / 2, -9, width, 18, 9).fill(fill).stroke({ width: 2, color: border });
  }

  private setLabel(text: string, size: number, fill: number, dx = 0, dy = 0): void {
    // Text re-rasterizes on every style write, so only touch what changed.
    if (this.label.text !== text) this.label.text = text;
    if (this.label.style.fontSize !== size) this.label.style.fontSize = size;
    if (this.label.style.fill !== fill) this.label.style.fill = fill;
    this.label.position.set(dx, dy);
  }
}
