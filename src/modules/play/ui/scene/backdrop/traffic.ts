import type { CarModel } from "./backdrop-art";
import { CAR_LENGTH, insideCrossing, type Lane } from "./lanes";

/**
 * COSMETIC traffic. Cars go straight along their lane and start over at the
 * other end. Each one keeps its distance, obeys the lights (all of them share
 * one clock) and never enters an intersection it cannot leave.
 */
export type Car = {
  model: CarModel;
  /** Distance travelled along the lane by the car's center, in tiles. */
  s: number;
  speed: number;
  ride: Ride | null;
};

type LaneState = { lane: Lane; /** From the one in front to the last. */ cars: Car[]; quota: number };

const MAX_SPEED = 3.6;
const ACCELERATION = 3;
const BRAKING = 5;
const GAP = 0.8;
const TILES_PER_CAR = 42;
const GREEN_MS = 6_000;
/** Everyone waits while the last car leaves the intersection. */
const CLEARING_MS = 3_800;
/** Right after the green, a car too close to stop goes on through. */
const YELLOW_MS = 500;
const CYCLE_MS = 2 * (GREEN_MS + CLEARING_MS);
/** A called car farther than this is replaced by a new one, closer. */
const MAX_PICKUP_DISTANCE = 30;
const NEW_CAR_DISTANCE = 17;
/** A forgotten car does not block the street forever. */
const MAX_STOP_MS = 9_000;
const ANY_MODEL: readonly CarModel[] = ["coral", "van", "taxi", "coral", "app"];

/** A car called to a point of a lane: poll `arrived`, then `release` it. */
export class Ride {
  arrived = false;
  released = false;
  stoppedMs = 0;
  constructor(readonly stopAt: number) {}
  release(): void {
    this.released = true;
  }
}

export class Traffic {
  readonly lanes: LaneState[];
  private clockMs = 0;

  constructor(
    lanes: readonly Lane[],
    private readonly random: () => number = Math.random,
  ) {
    this.lanes = lanes.map((lane) => this.fillLane(lane));
  }

  get cars(): { car: Car; lane: Lane }[] {
    return this.lanes.flatMap(({ lane, cars }) => cars.map((car) => ({ car, lane })));
  }

  step(deltaMs: number): void {
    this.clockMs += deltaMs;
    for (const state of this.lanes) this.stepLane(state, deltaMs / 1000);
  }

  /** Sends a car to stop at `stopAt`: the closest free one on its way, or a new one. */
  hail(lane: Lane, stopAt: number, models: readonly CarModel[] = ANY_MODEL): Ride | null {
    const state = this.lanes.find((s) => s.lane === lane);
    if (!state) return null;
    const ride = new Ride(stopAt);
    const canStop = (car: Car) => stopAt - car.s > 3 && stopAt - car.s < MAX_PICKUP_DISTANCE;
    const nearest = state.cars.find((car) => !car.ride && canStop(car) && models.includes(car.model));
    const car = nearest ?? this.addCar(state, stopAt - NEW_CAR_DISTANCE, models);
    if (!car) return null;
    car.ride = ride;
    return ride;
  }

  private fillLane(lane: Lane): LaneState {
    const quota = Math.max(1, Math.round(lane.length / TILES_PER_CAR));
    const slot = lane.length / quota;
    const cars: Car[] = [];
    for (let i = quota - 1; i >= 0; i--) {
      const s = (i + 0.2 + this.random() * 0.6) * slot;
      if (!insideCrossing(lane, s)) cars.push(this.newCar(s, ANY_MODEL));
    }
    return { lane, cars, quota };
  }

  private newCar(s: number, models: readonly CarModel[]): Car {
    return { model: models[Math.floor(this.random() * models.length)], s, speed: MAX_SPEED, ride: null };
  }

  /** Looks for room at `s` or a bit farther back. */
  private addCar(state: LaneState, s: number, models: readonly CarModel[]): Car | null {
    for (let at = s; at > s - 12; at -= 1) {
      const isFree = state.cars.every((car) => Math.abs(car.s - at) > CAR_LENGTH + GAP) && !insideCrossing(state.lane, at);
      if (!isFree) continue;
      const car = this.newCar(at, models);
      state.cars.push(car);
      state.cars.sort((a, b) => b.s - a.s);
      return car;
    }
    return null;
  }

  private stepLane(state: LaneState, seconds: number): void {
    const { lane, cars } = state;
    cars.forEach((car, i) => {
      const room = this.limitFor(lane, car, cars[i - 1]) - car.s;
      const canBrake = Math.sqrt(2 * BRAKING * Math.max(0, room));
      car.speed = Math.min(MAX_SPEED, car.speed + ACCELERATION * seconds, canBrake);
      car.s += Math.max(0, Math.min(room, car.speed * seconds));
      this.updateRide(car, seconds);
    });
    if (cars.length > 0 && cars[0].s > lane.length + CAR_LENGTH) cars.shift();
    // Cars added for customers go over the quota, and are not replaced.
    const hasRoomToEnter = (cars.at(-1)?.s ?? Infinity) > CAR_LENGTH;
    if (cars.length < state.quota && hasRoomToEnter) cars.push(this.newCar(-CAR_LENGTH, ANY_MODEL));
  }

  /** How far the car may go right now. */
  private limitFor(lane: Lane, car: Car, ahead: Car | undefined): number {
    let limit = ahead ? ahead.s - CAR_LENGTH - GAP : Infinity;
    if (car.ride) limit = Math.min(limit, car.ride.stopAt);
    for (const crossing of lane.crossings) {
      if (car.s > crossing.stopAt) continue;
      const sinceGreen = this.msSinceGreen(lane.axis, crossing.phase);
      const tooLateToStop = crossing.stopAt - car.s < car.speed ** 2 / (2 * BRAKING);
      const hasGreen = sinceGreen === 0 || (sinceGreen < YELLOW_MS && tooLateToStop);
      // `limit` already counts the car ahead: is there a whole car's room past the intersection?
      const canLeave = limit >= crossing.clearAt;
      if (!hasGreen || !canLeave) limit = Math.min(limit, crossing.stopAt);
      break;
    }
    return limit;
  }

  /** 0 while the light is green. Each axis has half of the cycle. */
  private msSinceGreen(axis: Lane["axis"], phase: number): number {
    const halves = phase + (axis === "x" ? 0 : 1);
    return Math.max(0, ((this.clockMs + halves * (CYCLE_MS / 2)) % CYCLE_MS) - GREEN_MS);
  }

  private updateRide(car: Car, seconds: number): void {
    const { ride } = car;
    if (!ride) return;
    if (!ride.arrived && ride.stopAt - car.s < 0.05) ride.arrived = true;
    if (ride.arrived) ride.stoppedMs += seconds * 1000;
    if (ride.stoppedMs > MAX_STOP_MS) ride.release();
    if (ride.released) car.ride = null;
  }
}

