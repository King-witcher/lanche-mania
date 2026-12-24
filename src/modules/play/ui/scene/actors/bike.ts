import { Sprite, type Container } from "pixi.js";
import { PARKED_BIKE } from "../actor-art";
import { BIKE_LANE_X } from "../backdrop/city-plan";
import { zIndexAt, tileToWorld, type Cell, type Point } from "../iso";
import { SPRITE_SCALE } from "../iso";
import { spriteTexture } from "../sprites";

/** Before the door, where neither the cars' passengers nor the taxi line walk. */
const BEFORE_DOOR = 1.6;

/** A customer's bicycle: seen on its own only while it waits for them by the door. */
export class Bike {
  private readonly parkedArt: Sprite | null = null;
  spot: Point = { x: 0, y: 0 };

  constructor(street: Container, door: Cell) {
    const texture = spriteTexture(PARKED_BIKE);
    if (texture) {
      this.parkedArt = new Sprite({ texture, anchor: { x: 0.5, y: 0.96 }, scale: SPRITE_SCALE, visible: false });
      street.addChild(this.parkedArt);
    }
    this.place(door);
  }

  /** Also called when the door moves: the bike goes along. */
  place(door: Cell): void {
    this.spot = { x: BIKE_LANE_X, y: door.y + 0.5 - BEFORE_DOOR };
    if (!this.parkedArt) return;
    this.parkedArt.position.copyFrom(tileToWorld(this.spot.x, this.spot.y));
    this.parkedArt.zIndex = zIndexAt(this.spot.x, this.spot.y);
  }

  set parked(value: boolean) {
    if (this.parkedArt) this.parkedArt.visible = value;
  }

  destroy(): void {
    this.parkedArt?.destroy();
  }
}
