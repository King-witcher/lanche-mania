import type { Container } from "pixi.js";
import { dishView } from "../dish-art";
import type { Point } from "../iso";
import type { ActorSprite } from "./actor-sprite";
import { facesViewer, plateSpot, type Seat } from "./hall-layout";

const SEATED_LIFT = 6;
/** Small enough for four on a table. */
const PLATE_WIDTH = 16;

export const EATING_MS = 10_000;
export const HAPPY_MS = 2_000;
/** If no waiter can reach the table, the dish "arrives" anyway: the server already served it. */
export const MAX_WAIT_MS = 25_000;

/** Somebody whose dish the waiters bring: a customer, or a player on a visit. */
export interface Diner {
  readonly sprite: ActorSprite;
  readonly seat: Seat | null;
  readonly dishKey: string | null;
  /** At the table, without the dish yet. */
  readonly isWaiting: boolean;
  /** The dish is on the table, and they start eating. */
  serve(room: Container): void;
}

export function drawSeated(sprite: ActorSprite, pos: Point, seat: Seat, deltaMs: number): void {
  sprite.place(pos, { lift: SEATED_LIFT, behind: !facesViewer(seat) });
  sprite.animate({ x: seat.table.x - seat.chair.x, y: seat.table.y - seat.chair.y }, "sit", deltaMs);
}

/** The dish on their side of the table. */
export function putPlate(room: Container, seat: Seat, dishKey: string | null): Container {
  const spot = plateSpot(seat);
  const plate = dishView(dishKey, PLATE_WIDTH);
  plate.position.set(spot.x, spot.y);
  plate.zIndex = spot.zIndex;
  plate.eventMode = "none";
  room.addChild(plate);
  return plate;
}
