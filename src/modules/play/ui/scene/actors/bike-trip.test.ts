import type { Container } from "pixi.js";
import { describe, expect, it } from "vitest";
import type { ActorSprite } from "./actor-sprite";
import type { Bike } from "./bike";
import { startBikeArrival, startBikeDeparture } from "./bike-trip";
import type { Trip } from "./trip";
import { Walker, WALK_SPEED } from "./walker";

const door = { x: 0, y: 5 };

function run(trip: Trip, walker: Walker): number {
  for (let ms = 0; ms < 60_000; ms += 50) {
    walker.step(50);
    if (trip.step(50)) return ms;
  }
  return Infinity;
}

describe("bike trips", () => {
  it("rides in, leaves the bike by the door, and rides it home", () => {
    const street = { addChild: () => {} } as unknown as Container;
    const bike = { spot: { x: -3, y: 4 }, parked: false } as Bike;
    const sprite = { alpha: 1, riding: false, container: {} } as unknown as ActorSprite;
    const walker = new Walker({ x: 0, y: 0 });

    const arrival = startBikeArrival({ sprite, walker }, door, street, bike);
    expect(sprite.riding).toBe(true);
    expect(run(arrival, walker)).toBeLessThan(10_000);
    expect(walker.pos).toEqual({ x: -0.5, y: 5.5 });
    expect(walker.speed).toBe(WALK_SPEED);
    expect([sprite.riding, bike.parked]).toEqual([false, true]);

    expect(run(startBikeDeparture({ sprite, walker }, door, street, bike), walker)).toBeLessThan(15_000);
    expect([sprite.riding, bike.parked, sprite.alpha]).toEqual([true, false, 0]);
  });
});
