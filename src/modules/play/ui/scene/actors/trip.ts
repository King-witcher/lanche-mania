import type { Cell, Point } from "../iso";
import { CURBSIDE_X, SIDEWALK_X } from "../backdrop/city-plan";
import type { Ride } from "../backdrop/traffic";
import type { Street } from "../backdrop/backdrop";
import type { ActorSprite } from "./actor-sprite";
import type { TaxiStand, Ticket } from "./taxi-stand";
import type { Walker } from "./walker";

/** Someone going between the street and the café's door, always outside the room. */
export type Trip = {
  /** Returns true when it is over: at the doorstep (arrival) or gone (departure). */
  step: (deltaMs: number) => boolean;
  /** Lets go of the car when the person is removed halfway. */
  cancel: () => void;
};

export type Traveler = { sprite: ActorSprite; walker: Walker };

export const DOORSTEP_X = -1;
const SIDEWALK_CELL_X = SIDEWALK_X - 0.5;
/** People get out by the front of the car: the line for the next one starts by its back. */
const GET_OUT_Y = -0.1;
/** Where people on foot show up and disappear, along the sidewalk. */
const AROUND_THE_CORNER = 7;
const ON_FOOT_SHARE = 0.25;
const GET_OUT_MS = 450;
export const FADE_MS = 350;
/**
 * Stuck traffic never keeps a customer from the café (or from going home).
 * Longer than a red light plus the drive, so giving up is the exception.
 */
const MAX_RIDE_WAIT_MS = 30_000;

const comesOnFoot = () => Math.random() < ON_FOOT_SHARE;

export function startArrival({ sprite, walker }: Traveler, door: Cell, street: Street): Trip {
  street.layer.addChild(sprite.container);
  sprite.alpha = 0;
  const doorstep = { x: DOORSTEP_X, y: door.y };
  let ride: Ride | null = comesOnFoot() ? null : street.hail("arrive");
  let waitedMs = 0;
  let outMs = 0;

  const walkFromCorner = () => {
    placeAroundTheCorner(walker, door);
    walker.walk([{ x: SIDEWALK_CELL_X, y: door.y }, doorstep]);
  };
  if (!ride) walkFromCorner();

  return {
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
      if (ride && outMs === 0) {
        walker.pos = { x: CURBSIDE_X, y: door.y + GET_OUT_Y };
        walker.walk([doorstep]);
      }
      outMs += deltaMs;
      sprite.alpha = Math.min(1, outMs / FADE_MS);
      if (outMs > GET_OUT_MS) ride?.release();
      return walker.arrived;
    },
    cancel: () => ride?.release(),
  };
}

/** Out of the door and into the taxi line, or away on foot. */
export function startDeparture({ sprite, walker }: Traveler, door: Cell, street: Street, stand: TaxiStand): Trip {
  street.layer.addChild(sprite.container);
  let ticket: Ticket | null = comesOnFoot() ? null : stand.join();
  let ride: Ride | null = null;
  let spot: Point | null = null;
  let waitedMs = 0;
  let fadedMs = 0;
  if (!ticket) walker.walk(awayPath(door));

  return {
    step(deltaMs) {
      if (ticket) {
        const next = stand.spotOf(ticket, door);
        if (next.x !== spot?.x || next.y !== spot.y) {
          spot = next;
          walker.walk([toCell(next)]);
        }
        if (!walker.arrived) return false;
        waitedMs += deltaMs;
        ride = stand.board(ticket);
        if (!ride && waitedMs < MAX_RIDE_WAIT_MS) return false;
        if (!ride) {
          stand.leave(ticket);
          walker.walk(awayPath(door));
        }
        ticket = null;
      }
      if (!walker.arrived) return false;
      fadedMs += deltaMs;
      sprite.alpha = Math.max(0, 1 - fadedMs / FADE_MS);
      if (fadedMs < FADE_MS) return false;
      ride?.release();
      return true;
    },
    cancel() {
      if (ticket) stand.leave(ticket);
      ride?.release();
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
  walker.pos = { x: SIDEWALK_CELL_X + 0.5, y: door.y + AROUND_THE_CORNER + 0.5 };
}

/** Walkers aim at tile centers, half a tile past the cell they are given. */
export const toCell = ({ x, y }: Point): Cell => ({ x: x - 0.5, y: y - 0.5 });
