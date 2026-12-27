import { Container } from "pixi.js";
import { dishView } from "./dish-art";
import type { Point } from "./iso";

const FLIGHT_MS = 420;
const DISH_WIDTH = 28;
const ARC_PX = 34;

type Flight = { view: Container; from: Point; to: Point; ageMs: number };

/** Dishes hopping from the stove to the counter that takes them. */
export class FlyingDishes {
  readonly container = new Container();
  private flights: Flight[] = [];

  constructor() {
    this.container.eventMode = "none";
  }

  spawn(recipeKey: string, from: Point, to: Point): void {
    const view = dishView(recipeKey, DISH_WIDTH);
    view.position.set(from.x, from.y);
    const holder = new Container();
    holder.addChild(view);
    this.container.addChild(holder);
    this.flights.push({ view, from, to, ageMs: 0 });
  }

  tick(deltaMs: number): void {
    for (const flight of this.flights) {
      flight.ageMs += deltaMs;
      const t = Math.min(1, flight.ageMs / FLIGHT_MS);
      const eased = t * t * (3 - 2 * t);
      const { from, to, view } = flight;
      view.position.set(from.x + (to.x - from.x) * eased, from.y + (to.y - from.y) * eased - ARC_PX * 4 * t * (1 - t));
    }
    const landed = this.flights.filter(({ ageMs }) => ageMs >= FLIGHT_MS);
    for (const { view } of landed) view.parent?.destroy({ children: true });
    this.flights = this.flights.filter(({ ageMs }) => ageMs < FLIGHT_MS);
  }

  destroy(): void {
    this.container.destroy({ children: true });
    this.flights = [];
  }
}
