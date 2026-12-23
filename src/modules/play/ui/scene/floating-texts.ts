import { Container } from "pixi.js";
import type { Payment } from "../state/hall-guests";
import type { Point } from "./iso";
import { rewardView } from "./reward-art";
import { sceneText } from "./text-style";

const LIFETIME_MS = 1400;
/** What a customer pays shows up on its own, away from the pointer: more time to notice it. */
const REWARD_LIFETIME_MS = 2200;
const RISE_PX = 36;

type Floater = { view: Container; startY: number; ageMs: number; lifetimeMs: number };

/** Short-lived feedback ("Fogão limpo", the coins and XP of a customer) that rises and fades. */
export class FloatingTexts {
  readonly container = new Container();
  private floaters: Floater[] = [];

  constructor() {
    this.container.eventMode = "none";
  }

  spawn(at: Point, text: string, color: number): void {
    const label = sceneText(text, 13, color);
    label.style.stroke = { color: 0xffffff, width: 4 };
    this.float(label, at, LIFETIME_MS);
  }

  spawnReward(at: Point, reward: Payment): void {
    this.float(rewardView(reward), at, REWARD_LIFETIME_MS);
  }

  private float(view: Container, at: Point, lifetimeMs: number): void {
    view.position.set(at.x, at.y);
    this.container.addChild(view);
    this.floaters.push({ view, startY: at.y, ageMs: 0, lifetimeMs });
  }

  tick(deltaMs: number): void {
    for (const floater of this.floaters) {
      floater.ageMs += deltaMs;
      const t = Math.min(1, floater.ageMs / floater.lifetimeMs);
      floater.view.y = floater.startY - RISE_PX * t;
      floater.view.alpha = 1 - t * t;
    }
    const expired = this.floaters.filter((f) => f.ageMs >= f.lifetimeMs);
    for (const floater of expired) floater.view.destroy({ children: true });
    this.floaters = this.floaters.filter((f) => f.ageMs < f.lifetimeMs);
  }

  destroy(): void {
    this.container.destroy({ children: true });
    this.floaters = [];
  }
}
