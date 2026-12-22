import { describe, expect, it } from "vitest";
import { planCity } from "./city-plan";
import { cityProps, footprintOf } from "./city-props";
import { CAR_LENGTH, CAR_WIDTH, cityLanes, doorStop, positionOn } from "./lanes";
import { Traffic } from "./traffic";

/** Small seeded generator: the same traffic on every run. */
function seeded(seed: number): () => number {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

type Box = { x: number; y: number; halfX: number; halfY: number };

function carBoxes(traffic: Traffic): Box[] {
  return traffic.cars.map(({ car, lane }) => {
    const [alongHalf, acrossHalf] = [CAR_LENGTH / 2, CAR_WIDTH / 2];
    const halves = lane.axis === "x" ? { halfX: alongHalf, halfY: acrossHalf } : { halfX: acrossHalf, halfY: alongHalf };
    return { ...positionOn(lane, car.s), ...halves };
  });
}

function countOverlaps(boxes: Box[]): number {
  let count = 0;
  boxes.forEach((a, i) => {
    for (const b of boxes.slice(i + 1)) {
      if (Math.abs(a.x - b.x) < a.halfX + b.halfX - 0.01 && Math.abs(a.y - b.y) < a.halfY + b.halfY - 0.01) count++;
    }
  });
  return count;
}

const sizes = [10, 14, 20];

describe("city", () => {
  it.each(sizes)("keeps buildings off the roads and off each other (room %i)", (size) => {
    const city = planCity(size, size - 2);
    const buildings = cityProps(city).filter((p) => p.kind === "building");
    expect(buildings.length).toBeGreaterThan(50);
    const boxes = buildings.map((b) => {
      const { width, depth } = footprintOf(b);
      return { x: b.x + width / 2, y: b.y + depth / 2, halfX: width / 2, halfY: depth / 2 };
    });
    expect(countOverlaps(boxes)).toBe(0);
    for (const box of boxes) {
      const onRoad = (at: number, half: number) => city.roads.x.some((r) => at + half > r.from && at - half < r.to);
      expect(onRoad(box.x, box.halfX) || onRoad(box.y, box.halfY)).toBe(false);
    }
  });
});

describe("traffic", () => {
  it.each(sizes)("never crashes, even with customers stopping by the door (room %i)", (size) => {
    const city = planCity(size, size - 2);
    const lanes = cityLanes(city);
    const stop = doorStop(city, lanes)!;
    const traffic = new Traffic(lanes, seeded(size));
    let arrivals = 0;
    for (let frame = 0; frame < 5_000; frame++) {
      const ride = frame % 200 === 0 ? traffic.hail(stop.lane, stop.stopAt) : null;
      if (ride) arrivals++;
      traffic.step(50);
      if (frame % 4 === 0) expect(countOverlaps(carBoxes(traffic))).toBe(0);
    }
    expect(arrivals).toBeGreaterThan(15);
  });

  it("brings a car to the door, and lets it go when released", () => {
    const city = planCity(10, 8);
    const lanes = cityLanes(city);
    const { lane, stopAt } = doorStop(city, lanes)!;
    expect(positionOn(lane, stopAt)).toEqual({ x: -5, y: 8.5 });

    const traffic = new Traffic(lanes, seeded(1));
    const ride = traffic.hail(lane, stopAt, ["taxi"])!;
    const taxi = traffic.cars.find(({ car }) => car.ride === ride)!.car;
    expect(taxi.model).toBe("taxi");
    let waitedMs = 0;
    for (; !ride.arrived && waitedMs < 60_000; waitedMs += 50) traffic.step(50);
    expect(waitedMs).toBeLessThan(25_000);
    expect(taxi.s).toBeCloseTo(stopAt, 1);

    ride.release();
    for (let i = 0; i < 100; i++) traffic.step(50);
    expect(taxi.s).toBeGreaterThan(stopAt + 3);
  });

  it("leaves no lane empty for long", () => {
    const traffic = new Traffic(cityLanes(planCity(10, 8)), seeded(5));
    for (let i = 0; i < 200; i++) traffic.step(50);
    for (const { cars, quota } of traffic.lanes) expect(cars.length).toBeGreaterThanOrEqual(Math.min(1, quota));
  });

  it("keeps flowing: every car moves within two light cycles", () => {
    const city = planCity(12, 10);
    const traffic = new Traffic(cityLanes(city), seeded(3));
    const before = new Map(traffic.cars.map(({ car }) => [car, car.s]));
    for (let i = 0; i < 800; i++) traffic.step(50);
    for (const { car } of traffic.cars) {
      const start = before.get(car);
      if (start !== undefined) expect(car.s - start).toBeGreaterThan(5);
    }
  });
});
