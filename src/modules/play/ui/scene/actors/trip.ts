import type { Cell, Point } from "../iso";
import { CURBSIDE_X, SIDEWALK_X } from "../backdrop/city-plan";
import type { Ride } from "../backdrop/traffic";
import type { Street } from "../backdrop/backdrop";
import type { ActorSprite } from "./actor-sprite";
import type { Boarding, TaxiStand, Ticket } from "./taxi-stand";
import type { Walker } from "./walker";

/** Someone going between the street and the café's door, always outside the room. */
export type Trip = {
  /** Returns true when it is over: at the doorstep (arrival) or gone (departure). */
  step: (deltaMs: number) => boolean;
  /** Lets go of the car when the person is removed halfway. */
  cancel: () => void;
  /** Took their place in the line for a ride, and waits there. */
  readonly isInLine?: boolean;
};

/** Where somebody showed up on the street, and the way from there to the door. */
type Way = { from: Point; path: Cell[] };

/** `way` is null while they are still in the car. */
export type Arriving = Trip & { readonly way: Way | null };

export type Traveler = { sprite: ActorSprite; walker: Walker };

export const DOORSTEP_X = -1;
/** From the sidewalk to the road. */
const TO_THE_STREET: Point = { x: -1, y: 0 };
const SIDEWALK_CELL_X = SIDEWALK_X - 0.5;
/** People get out by the front of the car: the line for the next one starts by its back. */
const GET_OUT_Y = -0.1;
/** Where people on foot show up and disappear, along the sidewalk. */
const AROUND_THE_CORNER = 7;
const ON_FOOT_SHARE = 0.25;
const GET_OUT_MS = 450;
/** Who comes along gets out of the car, or turns the corner, this long after the other. */
const A_STEP_BEHIND_MS = 350;
export const FADE_MS = 350;
/**
 * Stuck traffic never keeps a customer from the café (or from going home).
 * Longer than a red light plus the drive, so giving up is the exception.
 */
const MAX_RIDE_WAIT_MS = 30_000;

const comesOnFoot = () => Math.random() < ON_FOOT_SHARE;

export function startArrival({ sprite, walker }: Traveler, door: Cell, street: Street): Arriving {
  street.layer.addChild(sprite.container);
  sprite.alpha = 0;
  const doorstep = { x: DOORSTEP_X, y: door.y };
  let ride: Ride | null = comesOnFoot() ? null : street.hail("arrive");
  let waitedMs = 0;
  let outMs = 0;
  let way: Way | null = null;

  const setOut = (from: Point, path: Cell[]) => {
    way = { from, path };
    follow(walker, way);
  };
  const walkFromCorner = () => setOut(aroundTheCorner(door), [{ x: SIDEWALK_CELL_X, y: door.y }, doorstep]);
  if (!ride) walkFromCorner();

  return {
    get way() {
      return way;
    },
    step(deltaMs) {
      if (ride && !ride.arrived) {
        waitedMs += deltaMs;
        if (waitedMs < MAX_RIDE_WAIT_MS) return false;
        ride.release();
        ride = null;
        walkFromCorner();
      }
      // The car left while the scene was paused (edit mode): they come around the corner instead.
      if (ride?.released && outMs === 0) {
        ride = null;
        walkFromCorner();
      }
      if (ride && outMs === 0) setOut({ x: CURBSIDE_X, y: door.y + GET_OUT_Y }, [doorstep]);
      outMs += deltaMs;
      sprite.alpha = Math.min(1, outMs / FADE_MS);
      if (outMs > GET_OUT_MS) ride?.release();
      return walker.arrived;
    },
    cancel: () => ride?.release(),
  };
}

/** Out of the same car as a friend, or around the same corner, a step behind them. */
export function startArrivalWith(friend: Arriving, { sprite, walker }: Traveler, street: Street): Trip {
  street.layer.addChild(sprite.container);
  sprite.alpha = 0;
  let behindMs = 0;
  let outMs = 0;

  return {
    step(deltaMs) {
      if (!friend.way) return false;
      behindMs += deltaMs;
      if (behindMs < A_STEP_BEHIND_MS) return false;
      if (outMs === 0) follow(walker, friend.way);
      outMs += deltaMs;
      sprite.alpha = Math.min(1, outMs / FADE_MS);
      return walker.arrived;
    },
    // The car is the friend's to let go.
    cancel: () => {},
  };
}

/** Out of the door and into the line for a ride, or away on foot: also when the line is full. */
export function startDeparture({ sprite, walker }: Traveler, door: Cell, street: Street, stand: TaxiStand): Trip {
  street.layer.addChild(sprite.container);
  let ticket: Ticket | null = comesOnFoot() ? null : stand.join();
  let boarding: Boarding | null = null;
  let spot: Point | null = null;
  let waitedMs = 0;
  let fadedMs = 0;
  let hasLinedUp = false;
  if (!ticket) walker.walk(awayPath(door));

  return {
    get isInLine() {
      return ticket !== null && hasLinedUp;
    },
    step(deltaMs) {
      if (ticket) {
        const next = stand.spotOf(ticket, door);
        if (next.x !== spot?.x || next.y !== spot.y) {
          spot = next;
          walker.walk([toCell(next)]);
        }
        if (!walker.arrived) return false;
        hasLinedUp = true;
        // The line moves along the curb, which would leave them looking sideways.
        walker.heading = TO_THE_STREET;
        waitedMs += deltaMs;
        boarding = stand.board(ticket);
        if (!boarding && waitedMs < MAX_RIDE_WAIT_MS) return false;
        if (!boarding) {
          stand.leave(ticket);
          walker.walk(awayPath(door));
        }
        ticket = null;
      }
      if (!walker.arrived) return false;
      fadedMs += deltaMs;
      sprite.alpha = Math.max(0, 1 - fadedMs / FADE_MS);
      if (fadedMs < FADE_MS) return false;
      boarding?.done();
      return true;
    },
    cancel() {
      if (ticket) stand.leave(ticket);
      boarding?.done();
    },
  };
}

/** Along the sidewalk, from the door to where people on foot disappear. */
export const awayPath = (door: Cell): Cell[] => [
  { x: SIDEWALK_CELL_X, y: door.y },
  { x: SIDEWALK_CELL_X, y: door.y + AROUND_THE_CORNER },
];

/** Where people on foot come from: the end of `awayPath`. */
export function placeAroundTheCorner(walker: Walker, door: Cell): void {
  walker.pos = aroundTheCorner(door);
}

const aroundTheCorner = (door: Cell): Point => ({ x: SIDEWALK_CELL_X + 0.5, y: door.y + AROUND_THE_CORNER + 0.5 });

function follow(walker: Walker, { from, path }: Way): void {
  walker.pos = from;
  walker.walk(path);
}

/** Walkers aim at tile centers, half a tile past the cell they are given. */
export const toCell = ({ x, y }: Point): Cell => ({ x: x - 0.5, y: y - 0.5 });
