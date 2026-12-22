import type { Container } from "pixi.js";
import { describe, expect, it, vi } from "vitest";
import type { Street } from "../backdrop/backdrop";
import { Ride } from "../backdrop/traffic";
import type { ActorSprite } from "./actor-sprite";
import { TaxiStand } from "./taxi-stand";
import { startArrival, startDeparture, type Trip } from "./trip";
import { Walker } from "./walker";

const door = { x: 0, y: 8 };

function setUp(hail: Street["hail"]) {
  vi.spyOn(Math, "random").mockReturnValue(0.9); // comes by car
  const street: Street = { layer: { addChild: () => {} } as unknown as Container, hail };
  const traveler = { sprite: { alpha: 1, container: {} } as unknown as ActorSprite, walker: new Walker({ x: -0.5, y: 8.5 }) };
  return { street, traveler };
}

/** Steps like the scene does; returns how long the trip took. */
function run(trip: Trip, walker: Walker, limitMs = 90_000): number {
  for (let ms = 0; ms < limitMs; ms += 50) {
    walker.step(50);
    if (trip.step(50)) return ms;
  }
  return Infinity;
}

describe("customer trips", () => {
  it("arrives by car, up to the doorstep, and lets the car go", () => {
    const ride = new Ride(0);
    const { street, traveler } = setUp(() => ride);
    const trip = startArrival(traveler, door, street);
    trip.step(50);
    expect(traveler.sprite.alpha).toBe(0);
    ride.arrived = true;
    expect(run(trip, traveler.walker)).toBeLessThan(5_000);
    expect(traveler.walker.pos).toEqual({ x: -0.5, y: 8.5 });
    expect(ride.released).toBe(true);
  });

  it("still arrives when the car never comes, or left during a pause", () => {
    const never = setUp(() => new Ride(0));
    expect(run(startArrival(never.traveler, door, never.street), never.traveler.walker)).toBeLessThan(45_000);

    const gone = new Ride(0);
    gone.arrived = true;
    gone.release();
    const { street, traveler } = setUp(() => gone);
    expect(run(startArrival(traveler, door, street), traveler.walker)).toBeLessThan(10_000);
  });

  it("always goes home, with or without a car", () => {
    for (const hail of [() => null, () => new Ride(0)]) {
      const { street, traveler } = setUp(hail);
      expect(run(startDeparture(traveler, door, street, new TaxiStand(hail)), traveler.walker)).toBeLessThan(45_000);
      expect(traveler.sprite.alpha).toBe(0);
    }
  });

  it("waits in line without anyone sharing a spot, and the first one takes the first car", () => {
    const rides: Ride[] = [];
    const stand = new TaxiStand(() => {
      rides.push(new Ride(0));
      return rides[rides.length - 1];
    });
    const people = Array.from({ length: 9 }, () => stand.join());
    const spots = people.map((ticket) => stand.spotOf(ticket, door));
    spots.forEach((a, i) => {
      for (const b of spots.slice(i + 1)) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.9);
    });

    rides[1].arrived = true;
    expect(stand.board(people[1])).toBeNull();
    expect(stand.board(people[0])).toBe(rides[1]);
    // Everyone moves up.
    expect(stand.spotOf(people[1], door)).toEqual(spots[0]);
  });
});
