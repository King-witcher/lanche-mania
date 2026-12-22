import { Container, type Text } from "pixi.js";
import type { Point } from "./iso";
import { sceneText } from "./text-style";

const LIFETIME_MS = 1400;
const RISE_PX = 36;

type Floater = { label: Text; startY: number; ageMs: number };

/** Short-lived feedback texts ("+1 etapa", "+10 porções") that rise and fade. */
export class FloatingTexts {
  readonly container = new Container();
  private floaters: Floater[] = [];

  constructor() {
    this.container.eventMode = "none";
  }

  spawn(at: Point, text: string, color: number): void {
    const label = sceneText(text, 13, color);
    label.style.stroke = { color: 0xffffff, width: 4 };
    label.position.set(at.x, at.y);
    this.container.addChild(label);
    this.floaters.push({ label, startY: at.y, ageMs: 0 });
  }

  tick(deltaMs: number): void {
    for (const floater of this.floaters) {
      floater.ageMs += deltaMs;
      const t = Math.min(1, floater.ageMs / LIFETIME_MS);
      floater.label.y = floater.startY - RISE_PX * t;
      floater.label.alpha = 1 - t * t;
    }
    const expired = this.floaters.filter((f) => f.ageMs >= LIFETIME_MS);
    for (const floater of expired) floater.label.destroy();
    this.floaters = this.floaters.filter((f) => f.ageMs < LIFETIME_MS);
  }

  destroy(): void {
    this.container.destroy({ children: true });
    this.floaters = [];
  }
}
