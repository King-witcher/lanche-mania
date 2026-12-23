import type { Container } from "pixi.js";
import { describe, expect, it, vi } from "vitest";
import type { Street } from "../backdrop/backdrop";
import { PICKUP_LINE, pickupCurb } from "../backdrop/city-plan";
import { Ride } from "../backdrop/traffic";
import type { ActorSprite } from "./actor-sprite";
import { TaxiStand, type Vehicle } from "./taxi-stand";
import { startArrival, startArrivalWith, startDeparture, type Trip } from "./trip";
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

  it("lets a friend out of the same car, a step behind", () => {
    const ride = new Ride(0);
    const { street, traveler } = setUp(() => ride);
    const friend = { ...setUp(() => null).traveler };
    const first = startArrival(traveler, door, street);
    const second = startArrivalWith(first, friend, street);
    const step = () => {
      for (const { walker } of [traveler, friend]) walker.step(50);
      return [first.step(50), second.step(50)];
    };
    for (let i = 0; i < 40; i++) expect(step()).toEqual([false, false]);
    expect(friend.sprite.alpha).toBe(0);
    ride.arrived = true;
    let done = step();
    for (let i = 0; i < 100 && !done[0]; i++) done = step();
    expect(done).toEqual([true, false]);
    for (let i = 0; i < 20 && !done[1]; i++) done = step();
    expect(done[1]).toBe(true);
    expect(friend.walker.pos).toEqual(traveler.walker.pos);
  });

  it("always goes home, with or without a car", () => {
    for (const hail of [() => null, () => new Ride(0)]) {
      const { street, traveler } = setUp(hail);
      expect(run(startDeparture(traveler, door, street, new TaxiStand(hail)), traveler.walker)).toBeLessThan(45_000);
      expect(traveler.sprite.alpha).toBe(0);
    }
  });

  describe("the line for a ride", () => {
    function openStand() {
      const calls: { vehicle: Vehicle; ride: Ride }[] = [];
      const stand = new TaxiStand((vehicle) => {
        const ride = new Ride(0);
        calls.push({ vehicle, ride });
        return ride;
      });
      return { stand, calls };
    }
    const join = (stand: TaxiStand, count: number) => Array.from({ length: count }, () => stand.join()!);

    it("stays on the painted curb, with nobody sharing a spot, and is never longer than it", () => {
      const { stand } = openStand();
      const people = join(stand, PICKUP_LINE.places);
      const spots = people.map((ticket) => stand.spotOf(ticket, door));
      const curb = pickupCurb(door.y);
      spots.forEach((spot, i) => {
        expect(spot.x).toBe(spots[0].x);
        expect(spot.y).toBeGreaterThan(curb.from);
        expect(spot.y).toBeLessThan(curb.to);
        if (i > 0) expect(spot.y - spots[i - 1].y).toBeGreaterThan(0.9);
      });
      expect(stand.join()).toBeNull();
    });

    it("calls a car for two, and one minibus for more", () => {
      const { stand, calls } = openStand();
      join(stand, PICKUP_LINE.places);
      expect(calls.map((c) => c.vehicle)).toEqual(["car", "minibus"]);
    });

    it("boards in order, and the minibus leaves with everyone inside", () => {
      const { stand, calls } = openStand();
      const people = join(stand, 4);
      const [car, minibus] = calls.map((c) => c.ride);
      expect(stand.board(people[0])).toBeNull();
      minibus.arrived = true;
      expect(stand.board(people[1])).toBeNull();
      const front = stand.spotOf(people[0], door);
      const seats = people.map((ticket) => {
        expect(stand.spotOf(ticket, door)).toEqual(front);
        return stand.board(ticket)!;
      });
      for (const seat of seats.slice(1)) seat.done();
      expect(minibus.released).toBe(false);
      seats[0].done();
      expect(minibus.released).toBe(true);
      // Nobody is left for the car that was on its way.
      expect(car.released).toBe(true);
    });

    it("waits for a ride looking at the street, even after moving up", () => {
      const { stand, calls } = openStand();
      const { street, traveler } = setUp(() => null);
      const [first] = join(stand, 1);
      const trip = startDeparture(traveler, door, street, stand);
      run(trip, traveler.walker, 5_000);
      expect(traveler.walker.heading).toEqual({ x: -1, y: 0 });
      stand.leave(first);
      run(trip, traveler.walker, 2_000);
      expect(traveler.walker.pos.y).toBeCloseTo(door.y + PICKUP_LINE.fromDoor);
      expect(traveler.walker.heading).toEqual({ x: -1, y: 0 });
      expect(calls[0].ride.released).toBe(false);
    });
  });
});
