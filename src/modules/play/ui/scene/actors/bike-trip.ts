import type { Container } from "pixi.js";
import { BIKE_LANE_X, CORNER_Y, SIDEWALK_X } from "../backdrop/city-plan";
import type { Cell } from "../iso";
import type { Bike } from "./bike";
import { DOORSTEP_X, FADE_MS, toCell, type Traveler, type Trip } from "./trip";
import { WALK_SPEED } from "./walker";

const RIDE_SPEED = 4;
/** Where they get off: on the café's side of the bike. */
const BESIDE_BIKE = 0.5;
/** How far past the door they ride before disappearing. */
const RIDE_AWAY = 9;

/** From the corner to the door, always toward +y: the bike never has to turn around. */
export function startBikeArrival({ sprite, walker }: Traveler, door: Cell, street: Container, bike: Bike): Trip {
  street.addChild(sprite.container);
  sprite.alpha = 0;
  sprite.riding = true;
  walker.speed = RIDE_SPEED;
  walker.pos = { x: BIKE_LANE_X, y: CORNER_Y };
  walker.walk([toCell(bike.spot)]);
  let riddenMs = 0;

  return {
    step(deltaMs) {
      riddenMs += deltaMs;
      sprite.alpha = Math.min(1, riddenMs / FADE_MS);
      if (!walker.arrived) return false;
      if (!sprite.riding) return true;
      sprite.riding = false;
      bike.parked = true;
      walker.speed = WALK_SPEED;
      walker.pos = { x: bike.spot.x + BESIDE_BIKE, y: bike.spot.y };
      walker.walk([{ x: DOORSTEP_X, y: door.y }]);
      return false;
    },
    cancel: () => {},
  };
}

export function startBikeDeparture({ sprite, walker }: Traveler, door: Cell, street: Container, bike: Bike): Trip {
  street.addChild(sprite.container);
  walker.walk([toCell({ x: bike.spot.x + BESIDE_BIKE, y: bike.spot.y })]);
  let fadedMs = 0;

  return {
    step(deltaMs) {
      if (!walker.arrived) return false;
      if (!sprite.riding) {
        sprite.riding = true;
        bike.parked = false;
        walker.speed = RIDE_SPEED;
        walker.pos = bike.spot;
        // Around the taxi line, which stands by the curb.
        const clearX = (BIKE_LANE_X + SIDEWALK_X) / 2;
        walker.walk([{ x: clearX, y: door.y + 1 }, { x: clearX, y: door.y + RIDE_AWAY }].map(toCell));
        return false;
      }
      fadedMs += deltaMs;
      sprite.alpha = Math.max(0, 1 - fadedMs / FADE_MS);
      return fadedMs >= FADE_MS;
    },
    cancel: () => {},
  };
}
