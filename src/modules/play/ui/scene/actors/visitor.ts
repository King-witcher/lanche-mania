import type { Container } from "pixi.js";
import { avatarArt } from "../actor-art";
import { cellKey, type Point } from "../iso";
import type { ScenePerson } from "../types";
import { ActorSprite } from "./actor-sprite";
import { type Diner, drawSeated, EATING_MS, HAPPY_MS, MAX_WAIT_MS, putPlate } from "./diner";
import type { HallLayout, Seat } from "./hall-layout";
import type { Walker } from "./walker";

/** Waiting at a closed café they step back from the shut door, or the wall would hide their face. */
const WAITING_STEP: Point = { x: -0.4, y: 0 };
const WAITING_STEP_MS = 250;

type Meal = { dishKey: string; phase: "ordered" | "eating" | "happy"; timerMs: number };

/** One player in the café, its owner or a visitor: their body, the chair they are in and the dish they ordered. `Visitors` decides where they go. */
export class Visitor implements Diner {
  readonly sprite: ActorSprite;
  /** No longer at the café: on the way out, then fading. */
  leaving = false;
  alpha = 0;
  seat: Seat | null = null;
  private meal: Meal | null = null;
  private plate: Container | null = null;
  /** The presence repeats an order for a while: it is served once. */
  private lastOrderedAt = 0;
  /** The same goes for what they said. */
  private lastSaidAt = 0;
  /** How much of `WAITING_STEP` they took, 0 to 1. */
  private stepBack = 0;

  constructor(
    public person: ScenePerson,
    readonly walker: Walker,
  ) {
    this.sprite = new ActorSprite({ art: avatarArt(person.avatarKey), bodyColor: 0x6c8ebf });
    this.sprite.alpha = 0;
  }

  get dishKey(): string | null {
    return this.meal?.dishKey ?? null;
  }

  get isWaiting(): boolean {
    return this.meal?.phase === "ordered" && this.seat !== null;
  }

  /** From the order to the last bite. */
  get isDining(): boolean {
    return this.meal !== null && this.meal.phase !== "happy" && this.seat !== null;
  }

  /** What they just said, once. */
  takeWords(): string | null {
    const { words } = this.person;
    if (!words || words.saidAt <= this.lastSaidAt) return null;
    this.lastSaidAt = words.saidAt;
    return words.text;
  }

  order({ recipeKey, orderedAt }: NonNullable<ScenePerson["meal"]>): void {
    if (orderedAt <= this.lastOrderedAt) return;
    this.dropMeal();
    this.lastOrderedAt = orderedAt;
    this.meal = { dishKey: recipeKey, phase: "ordered", timerMs: 0 };
  }

  serve(room: Container): void {
    if (!this.meal || !this.seat) return;
    this.meal = { ...this.meal, phase: "eating", timerMs: 0 };
    this.sprite.setBubble(null);
    this.plate = putPlate(room, this.seat, this.meal.dishKey);
    this.plate.visible = this.sprite.container.visible;
  }

  /** Off to somewhere else, or done. */
  dropMeal(): void {
    this.meal = null;
    this.sprite.setBubble(null);
    this.plate?.destroy();
    this.plate = null;
  }

  /** Sits when they stopped on a chair; a chair moved away takes the dish with it. */
  updateSeat({ seats }: HallLayout): void {
    const { walker } = this;
    const tile = cellKey(walker.cell);
    const seat = walker.arrived && !this.leaving ? (seats.find(({ chair }) => cellKey(chair) === tile) ?? null) : null;
    if (this.seat && !seat) this.dropMeal();
    this.seat = seat;
  }

  eat(room: Container, deltaMs: number): void {
    const { meal } = this;
    if (!meal || !this.seat) return;
    meal.timerMs += deltaMs;
    if (meal.phase === "ordered") {
      this.sprite.setBubble({ kind: "order", recipeKey: meal.dishKey });
      if (meal.timerMs > MAX_WAIT_MS) this.serve(room);
    } else if (meal.phase === "eating" && meal.timerMs > EATING_MS) {
      this.meal = { ...meal, phase: "happy", timerMs: 0 };
      this.sprite.setBubble({ kind: "happy" });
    } else if (meal.phase === "happy" && meal.timerMs > HAPPY_MS) this.dropMeal();
  }

  /** `atDoor`: waiting for the café to open, looking in. */
  draw(deltaMs: number, { outdoors, atDoor }: { outdoors: boolean; atDoor: boolean }): void {
    const { walker, sprite } = this;
    if (atDoor) walker.heading = { x: 1, y: 0 };
    this.stepBack = Math.min(1, Math.max(0, this.stepBack + (atDoor ? deltaMs : -deltaMs) / WAITING_STEP_MS));
    if (this.seat) return drawSeated(sprite, walker.pos, this.seat, deltaMs);
    const { x, y } = walker.pos;
    sprite.place({ x: x + WAITING_STEP.x * this.stepBack, y: y + WAITING_STEP.y * this.stepBack }, { outdoors });
    sprite.animate(walker.heading, walker.arrived ? "idle" : "walk", deltaMs);
  }

  set visible(value: boolean) {
    this.sprite.container.visible = value;
    if (this.plate) this.plate.visible = value;
  }

  destroy(): void {
    this.dropMeal();
    this.sprite.destroy();
  }
}
